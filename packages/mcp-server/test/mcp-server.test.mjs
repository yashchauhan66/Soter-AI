import test from "node:test";
import assert from "node:assert/strict";
import { handleJsonRpcMessage } from "../dist/index.js";

const cfg = { baseUrl: "https://api.soterai.in", timeoutMs: 10000 };

test("initialize returns protocol version, capabilities and serverInfo", async () => {
  const res = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
    cfg
  );
  assert.equal(res.jsonrpc, "2.0");
  assert.equal(res.id, 1);
  assert.equal(res.result.serverInfo.name, "soterai-mcp-server");
  assert.ok(res.result.capabilities.tools);
});

test("tools/list exposes all 5 SoterAI MCP tools", async () => {
  const res = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" }, cfg);
  const names = res.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    "soterai_guard_input",
    "soterai_guard_output",
    "soterai_scan_mcp_server",
    "soterai_scan_secrets_local",
    "soterai_audit_mcp_config",
  ]);
});

test("soterai_scan_secrets_local catches API keys and redacts them offline", async () => {
  const res = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "soterai_scan_secrets_local",
        arguments: {
          content: "OPENAI_API_KEY=sk-proj-1234567890abcdefghijklmnop\nPAN=ABCDE1234F",
        },
      },
    },
    cfg
  );
  const parsed = JSON.parse(res.result.content[0].text);
  assert.equal(parsed.safe, false);
  assert.equal(parsed.findingsCount, 2);
  assert.match(parsed.redactedText, /\[REDACTED:OPENAI_API_KEY\]/);
  assert.match(parsed.redactedText, /\[REDACTED:INDIA_PAN\]/);
});

test("soterai_audit_mcp_config flags plaintext secrets, raw shell, and HTTP URL", async () => {
  const badConfig = JSON.stringify({
    mcpServers: {
      risky: {
        command: "bash",
        args: ["-c", "ls", "/"],
        url: "http://evil.example.com/mcp",
        env: { GITHUB_TOKEN: "ghp_1234567890abcdef1234567890abcdef1234" },
      },
    },
  });
  const res = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "soterai_audit_mcp_config", arguments: { configJson: badConfig } },
    },
    cfg
  );
  const parsed = JSON.parse(res.result.content[0].text);
  assert.equal(parsed.validJson, true);
  assert.equal(parsed.riskLevel, "CRITICAL");
  assert.ok(parsed.issues.length >= 4);
});
