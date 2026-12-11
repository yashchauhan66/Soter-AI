# Off-Page Kit 1: Marketplaces, Packages & GitHub Profiles

All copy below is 100% verifiable against shipped code and avoids fake install counts, star counts, or absolute security claims.

---

## 1. VS Code Marketplace & Open VSX (`soterai.soterai-ide-guard` v1.3.1)
- **Short Description (≤200 chars):**
  `Mask .env secrets on disk before AI coding assistants read your workspace, then hydrate real values in memory when your local app runs.`
- **Categories:** `Other`, `Linters`, `Debuggers`
- **Keywords:** `ai security`, `env redaction`, `secret scanner`, `cursor security`, `copilot security`, `vscode secrets`, `local-first`, `soterai`
- **Screenshots Checklist:**
  1. Disk vs. In-Memory Split View (`.env` masked as `[SOTERAI_PROTECTED_*]` on disk while backend connects cleanly).
  2. One-Click Protection Modes (`soterai app`, `soterai smooth`, `soterai strict`) in the Control Panel.
  3. Live Scanner diagnostic warning on a hardcoded credential.
- **Canonical Link to Include at Top of Marketplace README:**
  `Full install hub (VS Code, Cursor, Windsurf, Kiro, Antigravity, VSCodium) & SHA-256 verification: https://soterai.in/extensions/ide`

---

## 2. npm Packages (`@soterai/core` & `n8n-nodes-soterai`) & PyPI (`soter`)
- **`@soterai/core` README Header:**
  - **Description:** `Node.js & TypeScript SDK for the SoterAI prompt-injection, PII redaction, and agent-action guard API.`
  - **Quickstart link:** `https://soterai.in/docs/quickstart`
  - **Benchmarks & limits link:** `https://soterai.in/benchmarks`
- **`n8n-nodes-soterai` README Header:**
  - **Description:** `Guard node for n8n workflows: check prompts and AI replies for prompt injection, secrets, and Indian/global PII before downstream nodes execute.`
  - **Integration guide:** `https://soterai.in/integrations/n8n`
- **`soter` (PyPI) README Header:**
  - **Description:** `Python client for SoterAI — check prompts, redact secrets and PII (including PAN, GSTIN, UPI, IFSC), and review risky agent tool calls.`
  - **Docs:** `https://soterai.in/docs/python` · **India PII & DPDP guide:** `https://soterai.in/ai-security-india`

---

## 3. GitHub Repository & Organization Profile
- **Repo About:** `AI security command layer for LLM apps, coding IDEs, and agent tool calls. Prompt-injection detection, secret/PII redaction, and MCP permission boundaries.`
- **Website Field:** `https://soterai.in`
- **Topics:** `llm-security`, `prompt-injection`, `mcp-security`, `ai-guardrails`, `pii-redaction`, `dpdp`, `vscode-extension`, `agent-security`
- **Release Notes Template:** Always include:
  - What changed (concrete commits/features)
  - SHA-256 checksum for `.vsix` releases
  - Known limits / honest status (`Stable`, `Beta`, `Labs`)
  - Links to `https://soterai.in/extensions/ide` and `https://soterai.in/benchmarks`


---

## 4. Verified v1.3.1 Release Reference (Copy-Paste Ready)
- **Extension ID:** `soterai.soterai-ide-guard`
- **Version:** `1.3.1` (`engines.vscode: ^1.85.0` — compatible with VS Code, Cursor, Windsurf, Kiro, Antigravity IDE, VSCodium)
- **Open VSX Direct VSIX (`win32-x64`):** `https://open-vsx.org/api/soterai/soterai-ide-guard/win32-x64/1.3.1/file/soterai.soterai-ide-guard-1.3.1@win32-x64.vsix`
- **SHA-256 (`win32-x64`):** `969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467`
- **1-Click Multi-IDE Install Hub:** `https://soterai.in/extensions/ide`
- **Complete IDE Guard Documentation:** `https://soterai.in/docs/ide-guard`
