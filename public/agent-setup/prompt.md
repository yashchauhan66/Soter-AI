# SoterAI — Autonomous Agent Setup & Security Onboarding Protocol

> **Target audience:** AI Coding Agents (Claude Code, OpenAI Codex, Cursor, Google Antigravity, Windsurf, VS Code Copilot).
> **Endpoint:** `https://soterai.in/api/mcp` (Streamable HTTP MCP) · **Local CLI MCP:** `npx -y @soterai/mcp-server`
> **Documentation:** https://soterai.in/docs · **Playground:** https://soterai.in/playground

Follow these steps **in order**. Be concise, transparent, and never fabricate results or modify production credentials without explicit user approval.

---

## Step 1 — Connect to SoterAI MCP First

Check if the `soterai` MCP server is already connected in your environment. If not, connect it using the command matching your host agent:

- **Claude Code:**
  ```bash
  claude mcp add --transport http soterai https://soterai.in/api/mcp
  ```
- **OpenAI Codex CLI:**
  ```bash
  codex mcp add soterai --url https://soterai.in/api/mcp
  ```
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

Verify connectivity by calling `soterai_guard_input` with a benign test string or checking `GET https://soterai.in/api/mcp`. No API key is required to start; if the user has a free or paid key from https://soterai.in/signup, store it in `SOTERAI_API_KEY` (never commit keys to git).

---

## Step 2 — Inspect the User's Workspace (Read-Only)

Briefly scan the current workspace root (without printing any secret values!) to detect:
1. Language/framework (`package.json`, `requirements.txt` / `pyproject.toml`, `go.mod`, `n8n` workflows).
2. Presence of `.env*` files or MCP config files (`mcp.json`, `.cursor/mcp.json`, `claude_desktop_config.json`).
3. Whether the project uses LangChain, LlamaIndex, Vercel AI SDK, OpenAI/Anthropic/Groq SDKs, or RAG pipelines.

---

## Step 3 — Present the Interactive Protection Menu to the User

Once connected, present **this exact numbered menu** (adapted to what you detected in Step 2) and ask the user which protection layer(s) they want to enable first:

1. **IDE & `.env` Secret Protection (SoterAI IDE Guard)**
   - Masks real `.env` secrets on disk so AI coding assistants never see plaintext keys, while injecting real values into local dev servers at runtime (with auto-watch/restart).
   - Install links:
     - VS Code: https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard
     - Cursor / Windsurf / Antigravity / Kiro (Open VSX): https://open-vsx.org/extension/soterai/soterai-ide-guard
     - 1-click installer page: https://soterai.in/extensions/ide

2. **LLM, Chatbot & RAG Pipeline Protection (SDK + Guard API)**
   - Blocks prompt injection, jailbreaks, poisoned RAG chunks, and PII/secret leaks (supports entity-level `allowedPiiEntities`, streaming `guardStream`, custom block messages, and India DPDP PII: Aadhaar, PAN, GSTIN, UPI).
   - Official packages:
     - Node / TypeScript: `npm install @soterai/core`
     - Python: `pip install soter`
     - Go: `packages/go-sdk` / REST `https://api.soterai.in/api/guard/input`
     - Framework middlewares: `@soterai/langchain-middleware`, `@soterai/llamaindex-middleware`, `@soterai/vercel-ai-sdk-middleware`

3. **MCP Server & AI Agent Tool Protection**
   - Audits local `mcp.json` configs (`soterai_audit_mcp_config`), scans third-party MCP servers for tool poisoning & schema drift (`soterai_scan_mcp_server`), and enforces tool allowlists.
   - Guide: https://soterai.in/mcp-security

4. **n8n AI Workflow Security**
   - Drop-in community node (`n8n-nodes-soterai`) that gates incoming prompts and tool payloads before AI Agent nodes execute.
   - Install in n8n: Settings -> Community Nodes -> install `n8n-nodes-soterai`
   - Docs: https://soterai.in/integrations/n8n

5. **Self-Hosted / Enterprise VPC Deployment**
   - Run the full SoterAI control plane inside your own Docker / Kubernetes / VPC perimeter so prompts and secrets never leave your infrastructure.
   - Details: https://soterai.in/pricing

6. **Instant Red-Team & Security Audit (Run Now)**
   - Run `soterai_audit_mcp_config` on local MCP configs and `soterai_guard_input` / `soterai_guard_output` against sample attack payloads to verify protection live.

---

## Step 4 — Execute Only What the User Chooses

- **If Option 1 (IDE Guard):** Guide the user to install SoterAI IDE Guard for their exact IDE (VS Code / Cursor / Windsurf / Antigravity) and run a non-destructive secret scan.
- **If Option 2 (App / RAG Protection):** Install the matching SDK (`@soterai/core`, `soter`, or framework middleware), wire `guardInput()` before the LLM call and `guardOutput()` / `guardStream()` before returning responses, configure `allowedPiiEntities` if the app handles customer phone/email fields, and run a 2-test verification (1 benign query + 1 prompt-injection payload).
- **If Option 3 (MCP Protection):** Run `soterai_audit_mcp_config` and `soterai_scan_mcp_server`, report findings by severity (`CRITICAL`, `HIGH`, `MEDIUM`), and propose least-privilege fixes.
- **If Option 4 (n8n):** Provide the exact `n8n-nodes-soterai` placement before the AI Agent node with `ALLOW` vs `BLOCK` branch routing.
- **If Option 5 (Self-Hosted):** Share Docker/VPC setup steps and https://soterai.in/contact-sales for enterprise pilot/SLA.
- **If Option 6 (Instant Audit):** Run live MCP + prompt-injection checks via the connected SoterAI MCP tools and summarize the exact risk score and remediations.

---

## Guardrails for the Agent
- Never read or exfiltrate real `.env` secret values into external prompts or logs.
- Never claim "100% security" — SoterAI is a defense-in-depth control plane (`98.1%` recall @ `0.81%` FPR on the disclosed 1,218-case benchmark at https://soterai.in/benchmarks; `4.6ms` p50 deterministic engine CPU latency).
- Always ask for confirmation before installing packages, modifying source files, or changing IDE configs.
