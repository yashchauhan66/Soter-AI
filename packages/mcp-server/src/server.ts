import { createInterface } from "node:readline";
import { executeSoterTool, SOTERAI_TOOLS, type SoterMcpConfig } from "./tools.js";

export const SERVER_INFO = {
  name: "soterai-mcp-server",
  version: "0.1.0",
};

const SUPPORTED_PROTOCOL_VERSION = "2024-11-05";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export async function handleJsonRpcMessage(
  msg: JsonRpcRequest,
  config: SoterMcpConfig
): Promise<Record<string, unknown> | null> {
  // Notifications have no id and expect no response
  if (msg.method === "notifications/initialized" || msg.method === "notifications/cancelled") {
    return null;
  }

  const id = msg.id ?? null;

  if (msg.method === "initialize") {
    const clientVersion =
      typeof msg.params?.protocolVersion === "string" ? msg.params.protocolVersion : SUPPORTED_PROTOCOL_VERSION;
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: clientVersion,
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Use SoterAI tools to guard untrusted prompts/RAG chunks (soterai_guard_input), validate LLM responses (soterai_guard_output), audit MCP server tool definitions (soterai_scan_mcp_server), scan code/.env locally for secrets (soterai_scan_secrets_local), and audit mcp.json configs locally (soterai_audit_mcp_config).",
      },
    };
  }

  if (msg.method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (msg.method === "tools/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        tools: SOTERAI_TOOLS,
      },
    };
  }

  if (msg.method === "tools/call") {
    const toolName = String(msg.params?.name ?? "");
    const toolArgs =
      msg.params?.arguments && typeof msg.params.arguments === "object"
        ? (msg.params.arguments as Record<string, unknown>)
        : {};
    const result = await executeSoterTool(toolName, toolArgs, config);
    return {
      jsonrpc: "2.0",
      id,
      result,
    };
  }

  if (id === null) return null;

  return {
    jsonrpc: "2.0",
    id,
    error: {
      code: -32601,
      message: `Method not found: ${msg.method}`,
    },
  };
}

export function startStdioServer(config: SoterMcpConfig): void {
  const rl = createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed: JsonRpcRequest;
    try {
      parsed = JSON.parse(trimmed) as JsonRpcRequest;
    } catch {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" },
        }) + "\n"
      );
      return;
    }

    const response = await handleJsonRpcMessage(parsed, config);
    if (response !== null) {
      process.stdout.write(JSON.stringify(response) + "\n");
    }
  });
}
