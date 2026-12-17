import { NextResponse } from "next/server";
import { authenticateApiKeyRequest } from "@/lib/apiKeyMiddleware";
import { analyzeText } from "@/lib/guard/analyze";
import { MAX_TEXT_LENGTH } from "@/lib/guard/constants";
import { runInputGuard } from "@/lib/guard/inputGuard";
import { runOutputGuard } from "@/lib/guard/outputGuard";
import { applyPolicy, loadProjectPolicy, mergePolicyAllowedPii } from "@/lib/guard/policy";
import { toPublicGuardResult } from "@/lib/guard/publicResult";
import { scanMcpServerRisk } from "@/lib/mcp-risk-scanner";
import { enforcePublicRateLimit } from "@/lib/publicRateLimit";
import { getOAuthIssuer, verifyOAuthAccessToken } from "@/lib/oauth/mcpOAuth";

export const dynamic = "force-dynamic";

const SERVER_INFO = {
  name: "soterai-remote-mcp",
  version: "1.0.0",
};

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-soterai-api-key, mcp-session-id, mcp-protocol-version",
  "Cache-Control": "no-store",
};

const MCP_TOOLS = [
  {
    name: "soterai_guard_input",
    description:
      "Scan a user prompt, RAG retrieved chunk, or external tool output for prompt injection, jailbreaks, secrets, and PII before passing it to an LLM. Works with or without a SoterAI API key.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", description: "Prompt, retrieved RAG chunk, or untrusted text to inspect." },
        allowedPiiEntities: {
          type: "array",
          items: { type: "string" },
          description: "Optional PII entity types to allow (e.g., ['PHONE_NUMBER', 'EMAIL']).",
        },
      },
      required: ["message"],
    },
  },
  {
    name: "soterai_guard_output",
    description:
      "Scan an AI model's generated response before returning it to the user to catch leaked secrets, credentials, and PII (including India Aadhaar, PAN, GSTIN, UPI).",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        aiResponse: { type: "string", description: "Generated AI output text to scan and redact." },
        allowedPiiEntities: {
          type: "array",
          items: { type: "string" },
          description: "Optional PII entity types to allow.",
        },
      },
      required: ["aiResponse"],
    },
  },
  {
    name: "soterai_scan_mcp_server",
    description:
      "Audit an MCP server's tool definitions for tool poisoning, hidden prompt injections in descriptions, overly broad permissions, and schema risks.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        serverName: { type: "string", description: "Name of the MCP server being audited." },
        serverUrl: { type: "string", description: "Optional remote URL of the MCP server." },
        repositoryUrl: { type: "string", description: "Optional source repository URL." },
        tools: {
          type: "array",
          description: "Tools exposed by the MCP server.",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              description: { type: "string" },
              inputSchema: { type: "object" },
            },
            required: ["name"],
          },
        },
      },
      required: ["serverName", "tools"],
    },
  },
  {
    name: "soterai_audit_mcp_config",
    description:
      "Audit an mcp.json or claude_desktop_config.json configuration for plaintext secrets, unencrypted HTTP endpoints, raw shell commands, and root filesystem exposure.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        configJson: { type: "string", description: "Raw JSON text of mcp.json (redact real secrets first if desired)." },
      },
      required: ["configJson"],
    },
  },
];

function auditMcpConfig(rawJson: string) {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawJson) as Record<string, unknown>;
  } catch {
    return {
      validJson: false,
      serverCount: 0,
      riskLevel: "HIGH",
      issues: [{ server: "(root)", severity: "HIGH", issue: "Invalid JSON syntax." }],
    };
  }
  const servers = (parsed.mcpServers ?? parsed.servers ?? {}) as Record<string, Record<string, unknown>>;
  const entries = Object.entries(servers);
  const issues: Array<{ server: string; severity: string; issue: string; recommendation: string }> = [];

  for (const [name, cfg] of entries) {
    const cmd = String(cfg?.command ?? "");
    const args = Array.isArray(cfg?.args) ? cfg.args.map(String) : [];
    const url = String(cfg?.url ?? "");
    const envObj = (cfg?.env && typeof cfg.env === "object" ? cfg.env : {}) as Record<string, string>;

    if (url.startsWith("http://") && !url.startsWith("http://localhost") && !url.startsWith("http://127.0.0.1")) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: `Unencrypted remote MCP URL (${url}).`,
        recommendation: "Switch to HTTPS or route through SoterAI MCP Gateway.",
      });
    }
    if (["bash", "sh", "cmd", "cmd.exe", "powershell", "pwsh"].includes(cmd.toLowerCase())) {
      issues.push({
        server: name,
        severity: "HIGH",
        issue: `Raw shell command (${cmd}) configured as MCP server.`,
        recommendation: "Restrict execution to an explicit allowlisted binary.",
      });
    }
    if (args.some((a) => a === "/" || a === "C:\\" || a === "~" || a.includes("--allow-all") || a.includes("--dangerously"))) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: "Overly broad filesystem root or permissive flag in server args.",
        recommendation: "Scope filesystem access to a single project directory.",
      });
    }
    const envText = Object.entries(envObj).map(([k, v]) => `${k}=${v}`).join("\n");
    if (/\b(?:sk-(?:proj-|ant-|live-)?[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|gsk_[A-Za-z0-9]{20,})\b/.test(envText)) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: "Plaintext API key or token detected inside mcp.json env block.",
        recommendation: "Move secrets out of mcp.json and protect .env with SoterAI IDE Guard.",
      });
    }
  }

  const riskLevel = issues.some((i) => i.severity === "CRITICAL")
    ? "CRITICAL"
    : issues.some((i) => i.severity === "HIGH")
      ? "HIGH"
      : issues.length > 0
        ? "MEDIUM"
        : "LOW";

  return { validJson: true, serverCount: entries.length, riskLevel, issues };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      protocol: "MCP Streamable HTTP (JSON-RPC 2.0)",
      endpoint: "https://soterai.in/api/mcp",
      authentication: "Optional Bearer / x-soterai-api-key header (works free without key; API key unlocks project policies).",
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      oauthProtectedResource: `${getOAuthIssuer()}/.well-known/oauth-protected-resource`,
      docs: "https://soterai.in/mcp-security",
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: Request) {
  let msg: { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
  try {
    msg = (await request.json()) as typeof msg;
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: invalid JSON" } },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const id = msg.id ?? null;
  const method = String(msg.method ?? "");

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    const protocolVersion =
      typeof msg.params?.protocolVersion === "string" ? msg.params.protocolVersion : "2024-11-05";
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions:
            "SoterAI MCP Server: use soterai_guard_input on untrusted prompts/RAG chunks, soterai_guard_output on model responses, soterai_scan_mcp_server to audit MCP tool definitions, and soterai_audit_mcp_config to audit mcp.json.",
        },
      },
      { headers: CORS_HEADERS }
    );
  }

  if (method === "ping") {
    return NextResponse.json({ jsonrpc: "2.0", id, result: {} }, { headers: CORS_HEADERS });
  }

  if (method === "tools/list") {
    return NextResponse.json(
      { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } },
      { headers: CORS_HEADERS }
    );
  }

  if (method === "tools/call") {
    const rawAuthHeader = request.headers.get("authorization") || "";
    const bearerToken = rawAuthHeader.toLowerCase().startsWith("bearer ")
      ? rawAuthHeader.slice(7).trim()
      : "";
    const hasKey = Boolean(rawAuthHeader || request.headers.get("x-soterai-api-key"));
    let authProjectId: string | null = null;

    if (bearerToken.startsWith("soter_at_")) {
      const oauth = verifyOAuthAccessToken(bearerToken);
      if (!oauth) {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            error: { code: -32001, message: "Invalid or expired OAuth access token." },
          },
          {
            status: 401,
            headers: {
              ...CORS_HEADERS,
              "WWW-Authenticate": `Bearer realm="soterai-mcp", resource_metadata="${getOAuthIssuer()}/.well-known/oauth-protected-resource"`,
            },
          }
        );
      }
      authProjectId = oauth.projectId;
    } else if (hasKey) {
      const auth = await authenticateApiKeyRequest(request);
      if (!auth.ok) {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: "Invalid SoterAI API key. Verify your key at https://soterai.in/dashboard or omit the key for public preview mode." }],
            },
          },
          {
            status: 401,
            headers: {
              ...CORS_HEADERS,
              "WWW-Authenticate": `Bearer realm="soterai-mcp", resource_metadata="${getOAuthIssuer()}/.well-known/oauth-protected-resource"`,
            },
          }
        );
      }
      authProjectId = auth.auth.project.id;
    } else {
      const limited = await enforcePublicRateLimit({
        request,
        scope: "remote-mcp-tools",
        limit: 30,
        windowMs: 60_000,
        message: "Public MCP rate limit reached. Add a free SOTERAI_API_KEY for higher limits.",
      });
      if (limited) {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: "Public MCP rate limit reached (30 req/min). Add a free SOTERAI_API_KEY at https://soterai.in/signup." }],
            },
          },
          { status: 429, headers: CORS_HEADERS }
        );
      }
    }

    const toolName = String(msg.params?.name ?? "");
    const args = (msg.params?.arguments && typeof msg.params.arguments === "object"
      ? msg.params.arguments
      : {}) as Record<string, unknown>;

    try {
      if (toolName === "soterai_guard_input") {
        const message = String(args.message ?? "").trim().slice(0, MAX_TEXT_LENGTH);
        if (!message) throw new Error("`message` is required.");
        const allowedPii = Array.isArray(args.allowedPiiEntities) ? args.allowedPiiEntities.map(String) : undefined;

        if (authProjectId) {
          const basePolicy = await loadProjectPolicy(authProjectId);
          const policy = mergePolicyAllowedPii(basePolicy, allowedPii);
          const raw = runInputGuard(message);
          const finalResult = applyPolicy(message, raw, policy, "INPUT");
          return NextResponse.json(
            {
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text: JSON.stringify({ mode: "authenticated", ...toPublicGuardResult(finalResult) }, null, 2) }],
              },
            },
            { headers: CORS_HEADERS }
          );
        }

        const analysis = analyzeText(message, "INPUT");
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      mode: "public-preview",
                      action: analysis.action,
                      riskScore: analysis.riskScore,
                      riskTypes: analysis.riskTypes,
                      findingsCount: analysis.findings.length,
                      labels: Array.from(new Set(analysis.findings.map((f) => f.label))),
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "soterai_guard_output") {
        const aiResponse = String(args.aiResponse ?? "").trim().slice(0, MAX_TEXT_LENGTH);
        if (!aiResponse) throw new Error("`aiResponse` is required.");
        const allowedPii = Array.isArray(args.allowedPiiEntities) ? args.allowedPiiEntities.map(String) : undefined;

        if (authProjectId) {
          const basePolicy = await loadProjectPolicy(authProjectId);
          const policy = mergePolicyAllowedPii(basePolicy, allowedPii);
          const raw = runOutputGuard(aiResponse);
          const finalResult = applyPolicy(aiResponse, raw, policy, "OUTPUT");
          return NextResponse.json(
            {
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text: JSON.stringify({ mode: "authenticated", ...toPublicGuardResult(finalResult) }, null, 2) }],
              },
            },
            { headers: CORS_HEADERS }
          );
        }

        const analysis = analyzeText(aiResponse, "OUTPUT");
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      mode: "public-preview",
                      action: analysis.action,
                      riskScore: analysis.riskScore,
                      riskTypes: analysis.riskTypes,
                      findingsCount: analysis.findings.length,
                      labels: Array.from(new Set(analysis.findings.map((f) => f.label))),
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "soterai_scan_mcp_server") {
        const serverName = String(args.serverName ?? "").trim();
        const tools = Array.isArray(args.tools) ? args.tools : [];
        if (!serverName || tools.length === 0) throw new Error("`serverName` and non-empty `tools` array are required.");
        const result = scanMcpServerRisk({
          serverName,
          serverUrl: typeof args.serverUrl === "string" ? args.serverUrl : undefined,
          repositoryUrl: typeof args.repositoryUrl === "string" ? args.repositoryUrl : undefined,
          tools: tools.map((t) => {
            const item = (t && typeof t === "object" ? t : {}) as Record<string, unknown>;
            return {
              name: String(item.name ?? "unnamed"),
              description: typeof item.description === "string" ? item.description : undefined,
              inputSchema: item.inputSchema,
            };
          }),
        });
        return NextResponse.json(
          { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] } },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "soterai_audit_mcp_config") {
        const configJson = String(args.configJson ?? "");
        if (!configJson) throw new Error("`configJson` is required.");
        const result = auditMcpConfig(configJson);
        return NextResponse.json(
          { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] } },
          { headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: `Unknown tool: ${toolName}` }] } },
        { headers: CORS_HEADERS }
      );
    } catch (err) {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }] },
        },
        { headers: CORS_HEADERS }
      );
    }
  }

  return NextResponse.json(
    { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } },
    { headers: CORS_HEADERS }
  );
}
