import { apiError, jsonResponse, readJson, requireJsonContentType } from "@/lib/apiResponse";
import { authenticateApiKeyRequest } from "@/lib/apiKeyMiddleware";
import { runInputGuard } from "@/lib/guard/inputGuard";
import { augmentWithMl } from "@/lib/guard/mlAugment";
import { augmentWithLlmJudge } from "@/lib/guard/llmJudge";
import { applyCrescendoAssessment, trackCrescendo } from "@/lib/guard/crescendo";
import {
  applyAttackerReputation,
  attackerFingerprint,
  recordAndAssessAttacker,
} from "@/lib/guard/attackerReputation";
import { trustedClientIp } from "@/lib/publicRateLimit";
import { applyPolicy, loadProjectPolicy, mergePolicyAllowedPii } from "@/lib/guard/policy";
import { persistGuardResult } from "@/lib/guard/persistence";
import type { RiskType } from "@/lib/guard/types";
import { toPublicGuardResult } from "@/lib/guard/publicResult";
import { createRateLimitResult } from "@/lib/guard/rateLimitResult";
import { scheduleGuardResultPersistence } from "@/lib/guard/scheduledPersistence";
import { checkRedisRateLimit, peekMonthlyUsage, planLimit, planRpm } from "@/lib/rateLimit";
import { inputGuardSchema } from "@/lib/validations";
import { recordRequestMetric } from "@/lib/ops/monitoring";
import { recordTrustEventDeferred, trustTraceContextFromHeaders } from "@/lib/trust-events";
import { evaluateGovernance, logAiUsageEvent } from "@/lib/usage-governance";
import { dispatchGovernanceEnforcement } from "@/lib/usage-governance/notifications";

export async function POST(request: Request) {
  const ctError = requireJsonContentType(request);
  if (ctError) return ctError;
  const startedAt = Date.now();
  let failed = false;
  try {
    const authenticated = await authenticateApiKeyRequest(request);
    if (!authenticated.ok) return authenticated.response;
    const { apiKey, project } = authenticated.auth;

    const orgId = project.organizationId;
    // Plan-aware: a flat 60 RPM made ENTERPRISE's 5M/month quota physically
    // unreachable and broke batch clients (n8n/Make/Zapier iterate items).
    const rpmLimit = planRpm(project.plan);
    const [rpm, usage] = await Promise.all([
      checkRedisRateLimit(`key:${apiKey.id}`, rpmLimit),
      orgId
        ? peekMonthlyUsage(orgId, project.plan, project.organization?.quotaOverride)
        : Promise.resolve({ allowed: true, exceeded: false, remaining: planLimit(project.plan), limit: planLimit(project.plan), used: 0, ratio: 0, warning: false }),
    ]);

    if (!rpm.allowed || usage.exceeded) {
      const result = createRateLimitResult(
        usage.exceeded
          ? "Monthly usage limit exceeded. Upgrade your plan to continue."
          : "Per-minute API key rate limit was exceeded.",
      );
      await persistGuardResult({
        projectId: project.id,
        apiKeyId: apiKey.id,
        apiKeyPrefix: apiKey.prefix,
        direction: "INPUT",
        result,
        requestMetadata: { limitType: usage.exceeded ? "monthly" : "rpm" },
        projectContext: project,
      });
      const nextMonth = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, 1));
      const retryAfter = usage.exceeded
        ? Math.max(1, Math.ceil((nextMonth.getTime() - Date.now()) / 1000))
        : Math.max(1, Math.ceil((rpm.resetAt - Date.now()) / 1000));
      return jsonResponse(toPublicGuardResult(result), {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "X-RateLimit-Limit": String(rpmLimit),
          "X-RateLimit-Remaining": String(rpm.remaining),
        },
      });
    }

    const [body, policy] = await Promise.all([
      readJson(request).then((json) => inputGuardSchema.parse(json)),
      loadProjectPolicy(project.id),
    ]);

    // ── Provider governance enforcement ──
    // If the client specifies which AI provider/model they are calling,
    // evaluate governance policy before running content analysis.
    // This catches blocked providers early without wasting compute on
    // the message analysis.
    if (body.providerName && orgId) {
      const decision = await evaluateGovernance(
        orgId,
        body.providerName,
        body.modelName,
        body.userId ?? undefined,
        undefined,
      );

      void logAiUsageEvent(
        orgId,
        body.userId ?? null,
        body.providerName,
        body.modelName ?? null,
        decision.allowed ? "ALLOWED" : "BLOCKED",
        `Input guard governance: ${decision.reason}`,
        `Provider: ${body.providerName}, Model: ${body.modelName ?? "any"}`,
      );

      if (decision.action === "BLOCK") {
        // Fire notification (fire-and-forget, non-blocking)
        void dispatchGovernanceEnforcement({
          organizationId: orgId,
          projectId: project.id,
          providerName: body.providerName,
          modelName: body.modelName,
          enforcementAction: "BLOCK",
          reason: decision.reason,
          userId: body.userId,
        });

        const governanceResult = {
          allowed: false,
          action: "BLOCK" as const,
          riskScore: 0,
          riskTypes: [] as RiskType[],
          reason: `Blocked by governance policy: ${decision.reason}`,
          findings: [],
          metadata: {
            governanceBlocked: true,
            governanceAction: decision.action,
            governanceReason: decision.reason,
            providerName: body.providerName,
          },
        };
        scheduleGuardResultPersistence({
          projectId: project.id,
          apiKeyId: apiKey.id,
          apiKeyPrefix: apiKey.prefix,
          direction: "INPUT",
          result: governanceResult,
          requestMetadata: { ...body.metadata, userId: body.userId ?? null, sessionId: body.sessionId ?? null },
          projectContext: project,
        });
        return jsonResponse(toPublicGuardResult(governanceResult), {
          status: 403,
          headers: {
            "X-RateLimit-Limit": String(rpmLimit),
            "X-RateLimit-Remaining": String(rpm.remaining),
            "X-Governance-Action": "BLOCK",
            "X-Governance-Reason": encodeURIComponent(decision.reason.slice(0, 200)),
          },
        });
      }

      if (decision.action === "REQUIRE_APPROVAL") {
        // Fire notification (fire-and-forget, non-blocking)
        void dispatchGovernanceEnforcement({
          organizationId: orgId,
          projectId: project.id,
          providerName: body.providerName,
          modelName: body.modelName,
          enforcementAction: "REQUIRE_APPROVAL",
          reason: decision.reason,
          userId: body.userId,
        });

        const governanceResult = {
          allowed: false,
          action: "HUMAN_REVIEW" as const,
          riskScore: 0,
          riskTypes: [] as RiskType[],
          reason: `Requires governance approval: ${decision.reason}. Submit an approval request via the AI Usage Governance dashboard.`,
          findings: [],
          metadata: {
            governanceBlocked: true,
            governanceAction: decision.action,
            governanceReason: decision.reason,
            providerName: body.providerName,
          },
        };
        scheduleGuardResultPersistence({
          projectId: project.id,
          apiKeyId: apiKey.id,
          apiKeyPrefix: apiKey.prefix,
          direction: "INPUT",
          result: governanceResult,
          requestMetadata: { ...body.metadata, userId: body.userId ?? null, sessionId: body.sessionId ?? null },
          projectContext: project,
        });
        return jsonResponse(toPublicGuardResult(governanceResult), {
          status: 403,
          headers: {
            "X-RateLimit-Limit": String(rpmLimit),
            "X-RateLimit-Remaining": String(rpm.remaining),
            "X-Governance-Action": "REQUIRE_APPROVAL",
            "X-Governance-Reason": encodeURIComponent(decision.reason.slice(0, 200)),
          },
        });
      }
    }

    // `body.source` is the caller's claim about where this text came from. It only
    // ever raises the outcome (instruction-bearing signals in non-USER content are
    // held rather than rewritten), so an integration that omits it keeps exactly the
    // behaviour it has today.
    const decisionContext = {
      ...(body.source ? { provenance: body.source } : {}),
      ...(body.allowedTopics ? { allowedTopics: body.allowedTopics } : {}),
      ...(body.systemPromptContext ? { systemPromptContext: body.systemPromptContext } : {}),
      ...(typeof body.minTopicRelevance === "number" ? { minTopicRelevance: body.minTopicRelevance } : {}),
    };
    const guardStartedAt = Date.now();
    const baseline = await augmentWithLlmJudge(
      await augmentWithMl(runInputGuard(body.message, decisionContext), body.message, "INPUT"),
      body.message,
      "INPUT",
    );
    const effectivePolicy = mergePolicyAllowedPii(policy, body.allowedPiiEntities ?? body.metadata?.allowedPiiEntities);
    let result = applyPolicy(body.message, baseline, effectivePolicy, "INPUT", decisionContext);
    // Crescendo detection: when the caller provides a sessionId, evaluate the
    // session's rolling escalation pressure and hard-block turns that belong
    // to a gradual multi-turn attack, even if this turn looks benign alone.
    // Fails open so session-state issues never impact guard availability.
    if (body.sessionId) {
      try {
        const crescendo = await trackCrescendo({
          projectId: project.id,
          sessionId: body.sessionId,
          message: body.message,
          result,
        });
        result = applyCrescendoAssessment(result, crescendo);
      } catch (crescendoError) {
        console.error("[SoterAI] Crescendo tracking failed (failing open)", crescendoError);
      }
    }

    // Attacker fingerprinting: record this turn against a per-API-key/IP abuse
    // memory and adaptively escalate. A caller who keeps probing the guard is
    // treated more strictly on their next borderline request; a fully benign
    // request from the same fingerprint still passes. Fails open so reputation
    // storage never impacts guard availability.
    try {
      const crescendoEscalated =
        (result.metadata as { crescendo?: { level?: string } } | undefined)?.crescendo?.level ===
        "ESCALATED";
      const contentAction = result.action;
      const contentAllowed = result.allowed;
      const contentRiskScore = result.riskScore;
      const contentRiskTypes = [...result.riskTypes];
      const reputation = await recordAndAssessAttacker({
        projectId: project.id,
        fingerprint: attackerFingerprint({ apiKeyId: apiKey.id, clientIp: trustedClientIp(request), sessionId: body.sessionId }),
        observation: {
          action: result.action,
          riskScore: result.riskScore,
          riskTypes: result.riskTypes,
          crescendoEscalated,
        },
      });
      result = applyAttackerReputation(result, reputation);
      result.metadata = {
        ...result.metadata,
        contentVerdict: { action: contentAction, allowed: contentAllowed, riskScore: contentRiskScore, riskTypes: contentRiskTypes },
        reputationVerdict: { level: reputation.level, score: reputation.score, enforced: result.action !== contentAction },
      };
    } catch (reputationError) {
      console.error("[SoterAI] Attacker reputation failed (failing open)", reputationError);
    }

    scheduleGuardResultPersistence({
      projectId: project.id,
      apiKeyId: apiKey.id,
      apiKeyPrefix: apiKey.prefix,
      direction: "INPUT",
      result,
      requestMetadata: { ...body.metadata, userId: body.userId ?? null, sessionId: body.sessionId ?? null },
      projectContext: project,
    });
    // Trust-event persistence is deferred off the response path: the envelope
    // (and its trace/span ids for the correlation headers) is built synchronously
    // while the durable write completes in the background. This keeps guard
    // latency free of the securityEvent + SIEM database round trips.
    const trust = orgId ? recordTrustEventDeferred({
      organizationId: orgId,
      projectId: project.id,
      ...trustTraceContextFromHeaders(request),
      sessionId: body.sessionId ?? trustTraceContextFromHeaders(request).sessionId,
      eventType: "GUARD_INPUT_DECISION",
      source: "guard.input",
      action: "inspect_input",
      severity: guardSeverity(result.riskScore),
      decision: result.action === "BLOCK" ? "BLOCK" : result.action === "HUMAN_REVIEW" ? "ASK_APPROVAL" : "ALLOW",
      riskTypes: result.riskTypes,
      controlIds: ["AI-CTRL-01"],
      resource: { type: "AI_INPUT", classification: result.riskTypes.some((risk) => risk.includes("PII") || risk === "SECRET_DETECTED") ? "SENSITIVE" : "UNCLASSIFIED" },
      metadata: { riskScore: result.riskScore, guardAction: result.action, findingCount: result.findings.length, apiKeyId: apiKey.id },
    }) : null;
    // Computed once so the header and the body cannot disagree, and exposed in
    // the body as well because the integration platforms (n8n, Make, Zapier) map
    // response *fields* into a workflow — a header is not reachable from a Make
    // module's Interface block at all.
    const guardMs = Date.now() - guardStartedAt;
    const latencyMs = Date.now() - startedAt;
    return jsonResponse({ ...toPublicGuardResult(result), latencyMs }, {
      headers: {
        "X-RateLimit-Limit": String(rpmLimit),
        "X-RateLimit-Remaining": String(rpm.remaining),
        // Server-side handling time only. It excludes network transit and TLS, so
        // a caller's wall-clock will always be larger; the two are reported apart
        // deliberately, because conflating them is how a fast engine gets
        // advertised with a slow number (see docs/LATENCY-SLA.md).
        "X-Soter-Latency-Ms": String(latencyMs),
        "Server-Timing": `guard;dur=${guardMs}, total;dur=${latencyMs}`,
        ...(trust ? { "X-Soter-Trace-Id": trust.event.traceId, "X-Soter-Span-Id": trust.event.spanId } : {}),
      },
    });
  } catch (error) {
    failed = true;
    return apiError(error, "The input guard could not process this request.");
  } finally {
    void recordRequestMetric("guard_api_latency_ms", Date.now() - startedAt, failed);
  }
}

function guardSeverity(score: number): "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" {
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 30) return "MEDIUM";
  return "LOW";
}
