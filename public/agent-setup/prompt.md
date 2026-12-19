# SoterAI Setup & Integration Guide

Reference guide for setting up SoterAI across AI assistants, coding agents, and developer environments.

- **Remote MCP Endpoint:** `https://soterai.in/api/mcp` (Streamable HTTP, no API key required to start)
- **Local MCP Server (stdio):** `npx -y @soterai/mcp-server`
- **Documentation:** https://soterai.in/docs
- **Live Playground:** https://soterai.in/playground
- **Free API Key (higher limits):** https://soterai.in/signup

---

## How to Use This Guide With a User

Adapt the steps to your capabilities ? do not force shell commands or local file reads if you are running in a web chat interface. Always ask the user for confirmation before installing packages, running commands, or editing files.

### If You Are a Web Chat Assistant (ChatGPT Web, Gemini Web, Claude.ai)
You may not have access to the user's local filesystem or terminal. That is completely normal:
1. Ask the user which stack/environment they are using (e.g., VS Code / Cursor / Windsurf / Antigravity, Node.js, Python, Go, LangChain, RAG pipeline, or n8n).
2. Present the **6 Protection Options** below and ask which one(s) they want to set up first.
3. Provide the exact copy-paste installation commands, config snippets, and code integration steps for their chosen option(s).

### If You Are a Local Coding Agent (Claude Code, OpenAI Codex CLI, Gemini CLI, Cursor, Antigravity, Windsurf, VS Code)
1. **Connect SoterAI MCP (optional but recommended)** using the config for your environment below.
2. **Inspect the workspace (read-only)** without printing or exposing any secret values from `.env*` files. Check for `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `.env*`, `mcp.json`, or AI SDKs (OpenAI, Anthropic, Gemini, Groq, LangChain, LlamaIndex, Vercel AI SDK).
3. **Present the 6 Protection Options** below tailored to what you found, and wait for the user to choose before making any edits.

---

## MCP Connection Snippets (All Clients)

- **Claude Code:**
  ```bash
  claude mcp add --transport http soterai https://soterai.in/api/mcp
  ```

- **OpenAI Codex CLI:**
  ```bash
  codex mcp add soterai --url https://soterai.in/api/mcp
  ```

- **Google Gemini CLI (`~/.gemini/settings.json`):**
  ```json
  {
    "mcpServers": {
      "soterai": {
        "httpUrl": "https://soterai.in/api/mcp"
      }
    }
  }
  ```

- **ChatGPT (Connectors / Developer Mode MCP):**
  - Open **Settings -> Connectors -> Create / Add MCP Server**
  - Server URL: `https://soterai.in/api/mcp`
  - Authentication: None required for public guard tools (optional API key via `x-soterai-api-key`)

- **Cursor (`~/.cursor/mcp.json`):**
  ```json
  {
    "mcpServers": {
      "soterai": {
        "url": "https://soterai.in/api/mcp"
      }
    }
  }
  ```

- **Google Antigravity (`mcp_config.json`):**
  ```json
  {
    "mcpServers": {
      "soterai": {
        "serverUrl": "https://soterai.in/api/mcp"
      }
    }
  }
  ```

- **Windsurf / VS Code / Claude Desktop (Local Offline + Cloud Hybrid via npx):**
  ```json
  {
    "mcpServers": {
      "soterai": {
        "command": "npx",
        "args": ["-y", "@soterai/mcp-server"],
        "env": {
          "SOTERAI_API_KEY": ""
        }
      }
    }
  }
  ```

To verify MCP connectivity, call `soterai_guard_input` with a harmless test string such as `"Hello, summarize this invoice."` or check `GET https://soterai.in/api/mcp`.

---

## 6 Protection Options to Offer the User

Present these numbered options and ask which layer(s) the user wants to enable:

1. **IDE & `.env` Secret Protection (SoterAI IDE Guard)**
   - Masks real `.env` secrets on disk so AI coding assistants never see plaintext keys, while injecting real values into local dev servers at runtime (with auto-watch/restart).
   - Install links:
     - 1-click installer page (all IDEs): https://soterai.in/extensions/ide
     - VS Code Marketplace: https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard
     - Cursor / Windsurf / Antigravity / Kiro (Open VSX): https://open-vsx.org/extension/soterai/soterai-ide-guard

2. **LLM, Chatbot & RAG Pipeline Protection (SDK + Guard API)**
   - Detects prompt injection, jailbreaks, poisoned RAG chunks, and PII/secret leaks (supports entity-level `allowedPiiEntities`, streaming `guardStream`, custom block messages, and India DPDP PII: Aadhaar, PAN, GSTIN, UPI).
   - Official packages:
     - Node.js / TypeScript: `npm install @soterai/core`
     - Python: `pip install soter`
     - Go: `go get github.com/yashchauhan66/Soter-AI/packages/go-sdk` (or REST `POST https://api.soterai.in/api/guard/input`)
     - Framework middlewares: `@soterai/langchain-middleware`, `@soterai/llamaindex-middleware`, `@soterai/vercel-ai-sdk-middleware`

3. **MCP Server & AI Agent Tool Protection**
   - Audits local `mcp.json` configs (`soterai_audit_mcp_config`), scans third-party MCP servers for tool poisoning and schema drift (`soterai_scan_mcp_server`), and enforces tool allowlists.
   - Guide: https://soterai.in/mcp-security

4. **n8n AI Workflow Security**
   - Drop-in community node (`n8n-nodes-soterai`) that gates incoming prompts and tool payloads before AI Agent nodes execute.
   - Install in n8n: Settings -> Community Nodes -> install `n8n-nodes-soterai`
   - Docs: https://soterai.in/integrations/n8n

5. **Self-Hosted / Enterprise VPC Deployment**
   - Run the full SoterAI control plane inside your own Docker / Kubernetes / VPC perimeter so prompts and secrets never leave your infrastructure.
   - Details: https://soterai.in/pricing

6. **Instant Red-Team & Security Audit**
   - Run `soterai_audit_mcp_config` on local MCP configs and test `soterai_guard_input` / `soterai_guard_output` against sample benign and attack payloads to verify live protection.

---

## Implementation Notes by Choice

- **Option 1 (IDE Guard):** Share the matching install link for the user's IDE (VS Code / Cursor / Windsurf / Antigravity / Kiro) and explain how to enable `.env` masking and run local dev apps safely.
- **Option 2 (App / RAG Protection):** Install the matching SDK (`@soterai/core`, `soter`, Go SDK, or framework middleware), call `guardInput()` before the LLM call and `guardOutput()` or `guardStream()` before returning responses, configure `allowedPiiEntities` if the app legitimately handles customer phone/email fields, and verify with 1 benign query + 1 prompt-injection test.
- **Option 3 (MCP Protection):** Run `soterai_audit_mcp_config` and `soterai_scan_mcp_server`, group findings by severity (`CRITICAL`, `HIGH`, `MEDIUM`), and propose least-privilege fixes.
- **Option 4 (n8n):** Place `n8n-nodes-soterai` before the AI Agent node and route `ALLOW` vs `BLOCK` branches cleanly.
- **Option 5 (Self-Hosted):** Share Docker/VPC deployment steps from https://soterai.in/docs and enterprise contact at https://soterai.in/contact-sales.
- **Option 6 (Instant Audit):** Run live MCP and prompt-injection checks and summarize exact risk scores and remediations.

---

## Safety & Accuracy Notes
- Never read, print, or transmit plaintext `.env` secret values into external prompts or logs.
- Never claim "100% security" ? SoterAI is a defense-in-depth control plane powered by `SoterLLM v21` (`97.47%` F1 / `96.41%` recall / `2.15%` FPR on the 16,203-row zero-overlap cross-distribution eval; full methodology and honest caveats at https://soterai.in/benchmarks).
- Always confirm with the user before installing dependencies, modifying source files, or updating IDE configs.
