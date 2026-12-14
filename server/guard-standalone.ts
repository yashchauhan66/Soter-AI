import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
import { runInputGuard } from "../lib/guard/inputGuard";
import { runOutputGuard } from "../lib/guard/outputGuard";
import { applyPolicy, DEFAULT_POLICY, mergePolicyAllowedPii, type ResolvedPolicy } from "../lib/guard/policy";
import { toPublicGuardResult } from "../lib/guard/publicResult";
import { PII_INDUSTRY_PRESETS, type PiiEntityType } from "../lib/guard/piiEntities";
import type { GuardDirection } from "../lib/guard/types";

export interface StandaloneGuardConfig {
  port?: number;
  host?: string;
  apiKeys?: string[];
  policy?: Partial<ResolvedPolicy>;
  policyFile?: string;
}

interface StandaloneMetrics {
  requestsTotal: number;
  blocksTotal: number;
  inputRequests: number;
  outputRequests: number;
  totalLatencyMs: number;
}

function loadPolicyFromEnvOrFile(config: StandaloneGuardConfig): ResolvedPolicy {
  let filePolicy: Record<string, unknown> = {};
  const policyPath = config.policyFile || process.env.SOTER_POLICY_FILE;
  if (policyPath && existsSync(policyPath)) {
    filePolicy = JSON.parse(readFileSync(policyPath, "utf8")) as Record<string, unknown>;
  }

  const presetName = String(filePolicy.piiPreset ?? process.env.SOTER_PII_PRESET ?? "").toUpperCase();
  const presetEntities =
    presetName && presetName in PII_INDUSTRY_PRESETS
      ? [...PII_INDUSTRY_PRESETS[presetName as keyof typeof PII_INDUSTRY_PRESETS].entities]
      : [];

  const envAllowed = (process.env.SOTER_ALLOWED_PII_ENTITIES ?? "")
    .split(",")
    .map((v) => v.trim().toUpperCase())
    .filter(Boolean) as PiiEntityType[];

  const fileAllowed = Array.isArray(filePolicy.allowedPiiEntities)
    ? (filePolicy.allowedPiiEntities as PiiEntityType[])
    : [];

  const mergedAllowed = Array.from(
    new Set<PiiEntityType>([
      ...presetEntities,
      ...fileAllowed,
      ...envAllowed,
      ...(config.policy?.allowedPiiEntities ?? []),
    ]),
  );

  const customFallbackMessage =
    config.policy?.customFallbackMessage ??
    (typeof filePolicy.customFallbackMessage === "string" ? filePolicy.customFallbackMessage : null) ??
    (process.env.SOTER_BLOCKED_MESSAGE?.trim() || null);

  return {
    ...DEFAULT_POLICY,
    ...(typeof filePolicy.blockThreshold === "number" ? { blockThreshold: filePolicy.blockThreshold } : {}),
    ...(typeof filePolicy.reviewThreshold === "number" ? { reviewThreshold: filePolicy.reviewThreshold } : {}),
    ...(typeof filePolicy.redactThreshold === "number" ? { redactThreshold: filePolicy.redactThreshold } : {}),
    ...(typeof filePolicy.allowPiiOnOutput === "boolean" ? { allowPiiOnOutput: filePolicy.allowPiiOnOutput } : {}),
    ...config.policy,
    allowedPiiEntities: mergedAllowed,
    customFallbackMessage,
  };
}

function timingSafeKeyMatch(supplied: string, expectedKeys: string[]): boolean {
  const suppliedBuf = Buffer.from(supplied, "utf8");
  return expectedKeys.some((key) => {
    const keyBuf = Buffer.from(key, "utf8");
    return suppliedBuf.length === keyBuf.length && timingSafeEqual(suppliedBuf, keyBuf);
  });
}

function readJsonBody(req: IncomingMessage, maxBytes = 512 * 1024): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          reject(new Error("Request body must be a JSON object"));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown, extraHeaders: Record<string, string> = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": String(Buffer.byteLength(body)),
    "X-Soter-Mode": "self-hosted-vpc",
    ...extraHeaders,
  });
  res.end(body);
}

export function createStandaloneGuardServer(config: StandaloneGuardConfig = {}) {
  const basePolicy = loadPolicyFromEnvOrFile(config);
  const apiKeys = (
    config.apiKeys ??
    (process.env.SOTER_API_KEYS || process.env.SOTER_API_KEY || "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
  );

  const metrics: StandaloneMetrics = {
    requestsTotal: 0,
    blocksTotal: 0,
    inputRequests: 0,
    outputRequests: 0,
    totalLatencyMs: 0,
  };

  const server = http.createServer(async (req, res) => {
    const startedAt = Date.now();
    const url = new URL(req.url || "/", "http://127.0.0.1");

    if (req.method === "GET" && (url.pathname === "/health" || url.pathname === "/ready")) {
      return sendJson(res, 200, {
        status: "ok",
        mode: "self-hosted-vpc",
        egress: "disabled",
        allowedPiiEntities: basePolicy.allowedPiiEntities,
      });
    }

    if (req.method === "GET" && url.pathname === "/metrics") {
      const avgMs = metrics.requestsTotal > 0 ? (metrics.totalLatencyMs / metrics.requestsTotal).toFixed(2) : "0.00";
      const prom = [
        "# HELP soterai_guard_requests_total Total guard evaluations",
        "# TYPE soterai_guard_requests_total counter",
        `soterai_guard_requests_total ${metrics.requestsTotal}`,
        `soterai_guard_requests_direction_total{direction="INPUT"} ${metrics.inputRequests}`,
        `soterai_guard_requests_direction_total{direction="OUTPUT"} ${metrics.outputRequests}`,
        "# HELP soterai_guard_blocks_total Total blocked or held evaluations",
        "# TYPE soterai_guard_blocks_total counter",
        `soterai_guard_blocks_total ${metrics.blocksTotal}`,
        "# HELP soterai_guard_latency_ms_avg Average in-VPC guard latency in ms",
        "# TYPE soterai_guard_latency_ms_avg gauge",
        `soterai_guard_latency_ms_avg ${avgMs}`,
        "",
      ].join("\n");
      res.writeHead(200, { "Content-Type": "text/plain; version=0.0.4; charset=utf-8" });
      res.end(prom);
      return;
    }

    if (req.method !== "POST") {
      return sendJson(res, 405, { error: true, message: "Method not allowed." });
    }

    if (apiKeys.length > 0) {
      const provided = String(req.headers["x-api-key"] || "").trim();
      if (!provided || !timingSafeKeyMatch(provided, apiKeys)) {
        return sendJson(res, 401, { error: true, message: "Invalid or missing x-api-key header." });
      }
    }

    try {
      const body = await readJsonBody(req);

      if (url.pathname === "/api/guard/input" || url.pathname === "/api/guard/output") {
        const direction: GuardDirection = url.pathname === "/api/guard/output" ? "OUTPUT" : "INPUT";
        const text = direction === "OUTPUT"
          ? String(body.aiResponse ?? body.output ?? "")
          : String(body.message ?? body.input ?? "");
        if (!text.trim()) {
          return sendJson(res, 400, { error: true, message: direction === "OUTPUT" ? "aiResponse is required." : "message is required." });
        }

        const guardStarted = Date.now();
        const baseline = direction === "OUTPUT" ? runOutputGuard(text) : runInputGuard(text);
        const explicitPii = body.allowedPiiEntities ?? (body.metadata as Record<string, unknown> | undefined)?.allowedPiiEntities;
        const effectivePolicy = explicitPii
          ? {
              ...mergePolicyAllowedPii(basePolicy, explicitPii),
              ...(direction === "OUTPUT" ? { allowPiiOnOutput: true } : {}),
            }
          : basePolicy;
        const result = applyPolicy(text, baseline, effectivePolicy, direction);
        const guardMs = Date.now() - guardStarted;
        const latencyMs = Date.now() - startedAt;

        metrics.requestsTotal += 1;
        metrics.totalLatencyMs += latencyMs;
        if (direction === "OUTPUT") metrics.outputRequests += 1;
        else metrics.inputRequests += 1;
        if (!result.allowed || result.action === "BLOCK" || result.action === "HUMAN_REVIEW") {
          metrics.blocksTotal += 1;
        }

        return sendJson(
          res,
          200,
          { ...toPublicGuardResult(result), latencyMs },
          {
            "X-Soter-Latency-Ms": String(latencyMs),
            "Server-Timing": `guard;dur=${guardMs}, total;dur=${latencyMs}`,
          },
        );
      }

      if (url.pathname === "/api/guard/streaming") {
        const content = String(body.content ?? "");
        const direction: GuardDirection = body.direction === "OUTPUT" ? "OUTPUT" : "INPUT";
        if (!content.trim()) {
          return sendJson(res, 400, { error: true, message: "content is required." });
        }
        const baseline = direction === "OUTPUT" ? runOutputGuard(content) : runInputGuard(content);
        const result = applyPolicy(content, baseline, basePolicy, direction);
        const latencyMs = Date.now() - startedAt;
        metrics.requestsTotal += 1;
        metrics.totalLatencyMs += latencyMs;
        return sendJson(
          res,
          200,
          { ...toPublicGuardResult(result), latencyMs },
          { "X-Soter-Latency-Ms": String(latencyMs) },
        );
      }

      return sendJson(res, 404, { error: true, message: "Unknown guard endpoint." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Guard evaluation failed.";
      return sendJson(res, 400, { error: true, message });
    }
  });

  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || "0.0.0.0";
  const server = createStandaloneGuardServer();
  server.listen(port, host, () => {
    console.log(`[SoterAI Self-Hosted Guard] Listening on http://${host}:${port} (zero-egress VPC mode)`);
  });
}
