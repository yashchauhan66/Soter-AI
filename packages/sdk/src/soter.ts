import { GuardClient } from "./client";
import type {
  ClientOptions,
  GuardFinding,
  GuardStreamEvent,
  GuardStreamOptions,
  MetadataValue,
  SoterConfig,
  SoterProtectRequest,
  SoterProtectResult,
  SoterRiskLevel,
} from "./types";

type Environment = Record<string, string | undefined>;

function environment(): Environment {
  return (globalThis as { process?: { env?: Environment } }).process?.env ?? {};
}

function firstValue(...values: Array<string | undefined>): string | undefined {
  return values.find((value) => Boolean(value?.trim()));
}

/** Resolve Soter variables first while preserving the existing environment contract. */
export function resolveSoterConfig(config: SoterConfig = {}): ClientOptions {
  const env = environment();
  return {
    ...config,
    apiKey: firstValue(
      config.apiKey,
      env.SOTER_API_KEY,
      env.SOTERAI_API_KEY,
      env.CYBERGUARD_API_KEY,
      env.CYBERRAKSHAK_API_KEY,
      env.CYBERSECURITYGUARD_API_KEY,
    ) ?? "",
    projectId: firstValue(
      config.projectId,
      env.SOTER_PROJECT_ID,
      env.SOTERAI_PROJECT_ID,
      env.CYBERGUARD_PROJECT_ID,
      env.CYBERRAKSHAK_PROJECT_ID,
      env.CYBERSECURITYGUARD_PROJECT_ID,
    ),
    baseUrl: firstValue(
      config.baseUrl,
      env.SOTER_BASE_URL,
      env.SOTERAI_BASE_URL,
      env.CYBERGUARD_BASE_URL,
      env.CYBERRAKSHAK_BASE_URL,
      env.CYBERSECURITYGUARD_BASE_URL,
    ),
    blockedMessage: firstValue(config.blockedMessage, env.SOTER_BLOCKED_MESSAGE, env.SOTERAI_BLOCKED_MESSAGE),
    outputBlockedMessage: firstValue(config.outputBlockedMessage, env.SOTER_OUTPUT_BLOCKED_MESSAGE, env.SOTERAI_OUTPUT_BLOCKED_MESSAGE),
    allowedPiiEntities: config.allowedPiiEntities ?? (firstValue(env.SOTER_ALLOWED_PII_ENTITIES, env.SOTERAI_ALLOWED_PII_ENTITIES)?.split(',').map((v) => v.trim().toUpperCase()).filter(Boolean) as ClientOptions['allowedPiiEntities']),
  };
}

function riskLevel(findings: GuardFinding[], score: number): SoterRiskLevel {
  const levels: SoterRiskLevel[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
  const findingLevel = findings.reduce<SoterRiskLevel | undefined>((highest, finding) => {
    if (!highest || levels.indexOf(finding.severity) > levels.indexOf(highest)) return finding.severity;
    return highest;
  }, undefined);
  if (findingLevel) return findingLevel;
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 30) return "MEDIUM";
  return "LOW";
}

/**
 * Primary Soter client. Existing GuardClient methods remain available for
 * integrations that need lower-level input, output, RAG, or agent controls.
 */
export class Soter extends GuardClient {
  constructor(config: SoterConfig = {}) {
    super(resolveSoterConfig(config));
  }

  async protect(request: SoterProtectRequest): Promise<SoterProtectResult> {
    const policyMetadata: Record<string, MetadataValue> = {};
    if (request.policy?.id) policyMetadata.soterPolicyId = request.policy.id;
    if (request.policy?.mode) policyMetadata.soterPolicyMode = request.policy.mode;

    const result = await this.guardInput({
      message: request.input,
      userId: request.context?.userId,
      sessionId: request.context?.sessionId,
      metadata: { ...request.context?.metadata, ...policyMetadata },
    });
    const safeText = result.safeText ?? result.redactedText;

    return {
      ...result,
      riskLevel: riskLevel(result.findings, result.riskScore),
      detections: result.findings.map((finding) => ({
        type: finding.type,
        label: finding.label,
        riskLevel: finding.severity,
        score: finding.score,
        message: finding.message,
      })),
      ...(safeText
        ? {
            redaction: {
              redacted: safeText !== request.input,
              text: safeText,
              categories: result.riskTypes,
            },
          }
        : {}),
    };
  }

  /**
   * Stream LLM output tokens through SoterAI Output Guard with low Time-To-First-Token.
   * Buffers tokens into sentence/chunk windows with a rolling overlap tail so secrets,
   * PII, or exfiltration beacons split across chunk boundaries are caught mid-stream.
   */
  async *guardStream(
    tokens: AsyncIterable<string> | Iterable<string>,
    options: GuardStreamOptions = {},
  ): AsyncGenerator<GuardStreamEvent, void, unknown> {
    const chunkSize = Math.max(40, options.chunkSize ?? 180);
    const overlapChars = Math.max(0, options.overlapChars ?? 80);
    let pending = "";
    let overlapTail = "";
    let fullText = "";
    let chunksChecked = 0;

    const inspectChunk = async (segment: string) => {
      chunksChecked += 1;
      const windowText = overlapTail ? `${overlapTail}${segment}` : segment;
      const verdict = await this.guardOutput({
        aiResponse: windowText,
        userId: options.userId,
        sessionId: options.sessionId,
        metadata: { ...options.metadata, streamChunkIndex: chunksChecked },
        ...(options.allowedPiiEntities ? { allowedPiiEntities: options.allowedPiiEntities } : {}),
      });
      if (this.shouldBlock(verdict)) {
        const blockedEvent: GuardStreamEvent = {
          type: "blocked",
          text: this.getUserMessage(verdict, "OUTPUT"),
          verdict,
        };
        options.onBlock?.(blockedEvent);
        return { blocked: true as const, event: blockedEvent };
      }
      const redacted = verdict.action === "ALLOW_WITH_REDACTION" || verdict.action === "REWRITE";
      let outText = segment;
      if (redacted) {
        const replacement = verdict.safeText ?? verdict.redactedText ?? windowText;
        outText = overlapTail && replacement.startsWith(overlapTail)
          ? replacement.slice(overlapTail.length)
          : replacement;
      }
      overlapTail = overlapChars > 0 ? windowText.slice(-overlapChars) : "";
      fullText += outText;
      return {
        blocked: false as const,
        event: { type: "chunk" as const, text: outText, redacted, verdict },
      };
    };

    for await (const token of tokens) {
      if (!token) continue;
      pending += token;
      const boundary = pending.length >= chunkSize && /[\n.!?]\s*$/.test(pending);
      const hardFlush = pending.length >= chunkSize * 2;
      if (boundary || hardFlush) {
        const segment = pending;
        pending = "";
        const checked = await inspectChunk(segment);
        yield checked.event;
        if (checked.blocked) {
          yield { type: "done", fullText, blocked: true, chunksChecked };
          return;
        }
      }
    }

    if (pending.length > 0) {
      const checked = await inspectChunk(pending);
      yield checked.event;
      if (checked.blocked) {
        yield { type: "done", fullText, blocked: true, chunksChecked };
        return;
      }
    }

    yield { type: "done", fullText, blocked: false, chunksChecked };
  }
}