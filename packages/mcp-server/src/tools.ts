import { auditMcpConfigLocally, scanSecretsLocally } from "./localScanner.js";

export interface SoterMcpConfig {
  apiKey?: string;
  baseUrl: string;
  timeoutMs: number;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const SOTERAI_TOOLS: McpToolDefinition[] = [
  {
    name: "soterai_guard_input",
    description:
      "Scan a user prompt, RAG retrieved chunk, or external tool output for prompt injection, jailbreaks, secrets, and PII before passing it to an LLM. Works with SOTERAI_API_KEY (full guard + policy + entity PII allowlist) or falls back to the public SoterAI scanner when no API key is configured.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", description: "Prompt, retrieved RAG chunk, or untrusted text to inspect." },
        allowedPiiEntities: {
          type: "array",
          items: { type: "string" },
          description: "Optional PII entity types to allow (e.g., ['PHONE_NUMBER', 'EMAIL']) so legitimate business fields are not blocked.",
        },
        sessionId: { type: "string", description: "Optional conversation/session ID for multi-turn Crescendo tracking." },
      },
      required: ["message"],
    },
  },
  {
    name: "soterai_guard_output",
    description:
      "Scan an AI model's generated response before returning it to the user to catch leaked secrets, credentials, PII (including India Aadhaar/PAN/UPI), or unsafe data exfiltration. Requires SOTERAI_API_KEY for full cloud guard; falls back to local secret & PII scan if no key is set.",
    inputSchema: {
      type: "object",
      properties: {
        aiResponse: { type: "string", description: "The LLM output text to validate and redact." },
        allowedPiiEntities: {
          type: "array",
          items: { type: "string" },
          description: "Optional PII entity types to allow.",
        },
        sessionId: { type: "string", description: "Optional session identifier." },
      },
      required: ["aiResponse"],
    },
  },
  {
    name: "soterai_scan_mcp_server",
    description:
      "Audit an MCP server's tool definitions for tool poisoning, hidden prompt injections in descriptions, overly dangerous capabilities, and schema risks using SoterAI's MCP Risk Scanner (no API key required).",
    inputSchema: {
      type: "object",
      properties: {
        serverName: { type: "string", description: "Name of the MCP server being audited." },
        serverUrl: { type: "string", description: "Optional remote URL of the MCP server." },
        repositoryUrl: { type: "string", description: "Optional source repository URL." },
        tools: {
          type: "array",
          description: "List of MCP tools exposed by the server.",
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
    name: "soterai_scan_secrets_local",
    description:
      "100% offline/local secret and PII scanner. Scans code snippets, .env files, logs, or configs for API keys (OpenAI, Anthropic, AWS, Stripe, GitHub, Groq), private keys, database URLs, and India PAN/Aadhaar WITHOUT sending any data over the network.",
    inputSchema: {
      type: "object",
      properties: {
        content: { type: "string", description: "Source code, .env content, or log text to scan locally." },
      },
      required: ["content"],
    },
  },
  {
    name: "soterai_audit_mcp_config",
    description:
      "100% local audit of a Cursor/Claude Desktop/Windsurf mcp.json configuration file. Flags plaintext secrets in env blocks, unencrypted HTTP endpoints, raw shell invocations, and overly broad filesystem access without sending secrets to the cloud.",
    inputSchema: {
      type: "object",
      properties: {
        configJson: { type: "string", description: "Raw JSON contents of mcp.json or claude_desktop_config.json." },
      },
      required: ["configJson"],
    },
  },
];

async function postJson(url: string, body: unknown, headers: Record<string, string>, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://soterai.in", "User-Agent": "@soterai/mcp-server/0.1.0", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    return { status: res.status, ok: res.ok, data: json };
  } finally {
    clearTimeout(timer);
  }
}

export async function executeSoterTool(
  name: string,
  args: Record<string, unknown>,
  config: SoterMcpConfig
): Promise<{ content: Array<{ type: "text"; text: string }>; isError?: boolean }> {
  const base = config.baseUrl.replace(/\/+$/, "");

  try {
    if (name === "soterai_scan_secrets_local") {
      const content = String(args.content ?? "");
      if (!content) throw new Error("`content` is required.");
      const result = scanSecretsLocally(content);
      return {
        content: [{ type: "text", text: JSON.stringify({ mode: "local-offline", ...result }, null, 2) }],
      };
    }

    if (name === "soterai_audit_mcp_config") {
      const configJson = String(args.configJson ?? "");
      if (!configJson) throw new Error("`configJson` is required.");
      const result = auditMcpConfigLocally(configJson);
      return {
        content: [{ type: "text", text: JSON.stringify({ mode: "local-offline", ...result }, null, 2) }],
      };
    }

    if (name === "soterai_scan_mcp_server") {
      const res = await postJson(`${base}/api/mcp/risk/scan`, args, {}, config.timeoutMs);
      return {
        content: [{ type: "text", text: JSON.stringify({ status: res.status, result: res.data }, null, 2) }],
      };
    }

    if (name === "soterai_guard_input") {
      const message = String(args.message ?? "");
      if (!message) throw new Error("`message` is required.");

      if (config.apiKey) {
        const res = await postJson(
          `${base}/api/guard/input`,
          {
            message,
            ...(Array.isArray(args.allowedPiiEntities) ? { allowedPiiEntities: args.allowedPiiEntities } : {}),
            ...(typeof args.sessionId === "string" ? { sessionId: args.sessionId } : {}),
          },
          { Authorization: `Bearer ${config.apiKey}`, "x-soterai-api-key": config.apiKey },
          config.timeoutMs
        );
        return {
          content: [{ type: "text", text: JSON.stringify({ mode: "authenticated-guard", status: res.status, result: res.data }, null, 2) }],
          isError: !res.ok && res.status >= 500,
        };
      }

      const res = await postJson(`${base}/api/scanner`, { prompt: message }, {}, config.timeoutMs);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                mode: "public-scanner-preview",
                note: "Set SOTERAI_API_KEY (free tier available at https://soterai.in/signup) for full ML + policy + entity PII allowlist guardrails.",
                status: res.status,
                result: res.data,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === "soterai_guard_output") {
      const aiResponse = String(args.aiResponse ?? "");
      if (!aiResponse) throw new Error("`aiResponse` is required.");

      if (config.apiKey) {
        const res = await postJson(
          `${base}/api/guard/output`,
          {
            aiResponse,
            ...(Array.isArray(args.allowedPiiEntities) ? { allowedPiiEntities: args.allowedPiiEntities } : {}),
            ...(typeof args.sessionId === "string" ? { sessionId: args.sessionId } : {}),
          },
          { Authorization: `Bearer ${config.apiKey}`, "x-soterai-api-key": config.apiKey },
          config.timeoutMs
        );
        return {
          content: [{ type: "text", text: JSON.stringify({ mode: "authenticated-guard", status: res.status, result: res.data }, null, 2) }],
          isError: !res.ok && res.status >= 500,
        };
      }

      const local = scanSecretsLocally(aiResponse);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                mode: "local-secret-fallback",
                note: "Set SOTERAI_API_KEY (free tier at https://soterai.in/signup) for full cloud output guardrails.",
                ...local,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    return {
      isError: true,
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
    };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: "text", text: `SoterAI MCP error: ${err instanceof Error ? err.message : String(err)}` }],
    };
  }
}
