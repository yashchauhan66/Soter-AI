# Off-Page Kit 2: Three Original Technical Write-Ups (dev.to / Hashnode)

Publish with canonical URL pointing to your own site ONLY if republishing an existing post verbatim; for original companion guides below, publish natively on dev.to / Hashnode with natural contextual links back to `soterai.in`.

---

## Draft 1: What Permissions Does an MCP Server Actually Get on Your Machine?
- **Target Platforms:** dev.to, Hashnode
- **Tags:** `#mcp`, `#security`, `#ai`, `#devtools`
- **Core Angle:** Practical breakdown of local stdio MCP servers inheriting your full OS user privileges (`.env`, `~/.ssh`, git repos, shell execution), followed by a working `mcp-policy.allowlist.json` restricting tools, workspace paths, and network egress.
- **Contextual Links:**
  - `https://soterai.in/mcp-security` (full permission matrix & Labs boundaries)
  - `https://soterai.in/extensions/ide` (local `.env` masking before AI assistants read disk)
- **Honesty Note:** Explicitly note that MCP guard controls are `Labs` (experimental) and do not replace OS-level sandboxing/containers.

---

## Draft 2: Redacting Indian PII (PAN, GSTIN, UPI, IFSC, Aadhaar-like) Before Prompts Hit External LLMs
- **Target Platforms:** dev.to, Hashnode, Medium
- **Tags:** `#dpdp`, `#india`, `#llm`, `#privacy`
- **Core Angle:** Most US-centric guardrail libraries focus on SSNs and miss Indian identifiers. Walk through exact structural patterns for PAN, GSTIN, UPI handles, IFSC codes, and Indian mobile numbers, plus a working `POST /api/v1/guard` example.
- **Honesty Note (Mandatory):** State plainly that the Aadhaar-like rule currently matches 12-digit patterns and **does not validate the Verhoeff checksum yet**, which means it can false-positive on some card or IBAN digits. Link to `https://soterai.in/ai-security-india` and `https://soterai.in/limitations`.

---

## Draft 3: Why We Publish Our Weakest Prompt-Injection Benchmark Results First
- **Target Platforms:** dev.to, Hashnode
- **Tags:** `#llmsecurity`, `#benchmarks`, `#engineering`, `#opensource`
- **Core Angle:** Explain the difference between synthetic in-distribution recall and blind held-out recall (`16 of 26` blind cases caught), why false-positive rate on benign prompts matters as much as recall, and how to measure server latency honestly instead of quoting marketing numbers.
- **Contextual Links:**
  - `https://soterai.in/benchmarks` (full tables & limits)
  - `https://soterai.in/benchmark/methodology` (dataset methodology)
  - `https://soterai.in/playground` (test with sample data, no signup)
