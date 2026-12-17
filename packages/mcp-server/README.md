# @soterai/mcp-server

[![SoterAI MCP server rated A on Glama](https://glama.ai/mcp/servers/yashchauhan66/Soter-AI/badges/score.svg)](https://glama.ai/mcp/servers/yashchauhan66/Soter-AI) [![npm version](https://img.shields.io/npm/v/@soterai/mcp-server?style=flat-square)](https://www.npmjs.com/package/@soterai/mcp-server) [![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.yashchauhan66%2Fsoterai-1f6feb?style=flat-square)](https://soterai.in/mcp-security#official-connectors)

Official **Model Context Protocol (MCP)** server for [SoterAI](https://soterai.in) — connect **Cursor, Claude Desktop, Claude Code, Windsurf, Codex, or VS Code** to SoterAI in 30 seconds so your AI assistant can automatically:

- **Block prompt injections & jailbreaks** (`soterai_guard_input`)
- **Validate LLM outputs & redact PII/secrets** (`soterai_guard_output`)
- **Audit MCP server tool definitions for tool poisoning & schema risks** (`soterai_scan_mcp_server`)
- **Scan code & `.env` files locally (100% offline)** (`soterai_scan_secrets_local`)
- **Audit `mcp.json` configs locally (100% offline)** (`soterai_audit_mcp_config`)

Works immediately **with zero API key** (local offline scanners + public SoterAI scanner), and unlocks full ML + policy + entity-level PII allowlists when you set `SOTERAI_API_KEY` (Free tier forever at [soterai.in/signup](https://soterai.in/signup)).

---

## Quick Connect (1-Minute Setup)

### Cursor / Windsurf / VS Code (`mcp.json`)
```json
{
  "mcpServers": {
    "soterai": {
      "command": "npx",
      "args": ["-y", "@soterai/mcp-server"],
      "env": {
        "SOTERAI_API_KEY": "your_soterai_api_key_optional"
      }
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "soterai": {
      "command": "npx",
      "args": ["-y", "@soterai/mcp-server"],
      "env": {
        "SOTERAI_API_KEY": "your_soterai_api_key_optional"
      }
    }
  }
}
```

### OpenAI Codex CLI
```bash
codex mcp add soterai -- npx -y @soterai/mcp-server
```

### Claude Code
```bash
claude mcp add soterai -- npx -y @soterai/mcp-server
```

---

## Included Tools

| Tool | Network | What It Does |
| :--- | :--- | :--- |
| `soterai_guard_input` | Cloud (`api.soterai.in`) | Scans prompts, RAG chunks & tool outputs for prompt injection, jailbreaks, and PII |
| `soterai_guard_output` | Cloud / Local fallback | Scans AI responses for leaked secrets, credentials & PII before returning to users |
| `soterai_scan_mcp_server` | Cloud (no key needed) | Audits any MCP server's tool list for tool poisoning & dangerous permissions |
| `soterai_scan_secrets_local` | **100% Offline** | Detects OpenAI/Anthropic/AWS/Stripe/GitHub keys, DB URLs, private keys, PAN & Aadhaar locally |
| `soterai_audit_mcp_config` | **100% Offline** | Audits `mcp.json` for plaintext secrets, unencrypted HTTP URLs, raw shells & root filesystem exposure |

## Environment Variables

- `SOTERAI_API_KEY` *(optional)* — Unlocks authenticated Guard API with custom policies, multi-turn Crescendo tracking, and `allowedPiiEntities`.
- `SOTERAI_BASE_URL` *(optional)* — Defaults to `https://api.soterai.in` (point to your self-hosted/VPC URL if self-hosting).
- `SOTERAI_TIMEOUT_MS` *(optional)* — Defaults to `15000`.

## Links
- Website: https://soterai.in
- MCP Security: https://soterai.in/mcp-security
- Live Playground: https://soterai.in/playground
- Benchmarks: https://soterai.in/benchmarks
- IDE Guard (VS Code & Open VSX): https://soterai.in/extensions/ide
