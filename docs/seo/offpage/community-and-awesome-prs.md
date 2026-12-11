# Off-Page Kit 3: Community Posts, Awesome-List PRs, Profile Consistency & Bing/IndexNow

---

## 1. Show HN Draft (Authentic, Builder-to-Builder, Zero Hype)
**Title:** `Show HN: Local-first VS Code/Cursor extension that masks .env secrets from AI assistants`
**Body:**
> I built an extension (`soterai.soterai-ide-guard` v1.3.1) because I kept worrying about `.env` files sitting in plaintext while using AI coding assistants.
>
> How it works: it masks secret values on disk with deterministic placeholders so coding assistants and workspace indexers only see redacted tokens, then hydrates the real values into memory when you run your local dev server (`soterai app` / `soterai smooth` / `soterai strict`).
>
> Honest limitations: it focuses on `.env*` files and local process hydration; it is not a kernel-level sandbox, and if you manually copy-paste a secret into a chat window from outside the workspace, it won't stop that.
>
> Install page (with SHA-256 for the VSIX): https://soterai.in/extensions/ide
> Live prompt/PII playground (use sample data): https://soterai.in/playground
>
> Happy to answer questions on the trade-offs or where this model breaks down.

---

## 2. Subreddit Drafts (Follow Each Community's Rules)
- **`r/LocalLLaMA` / `r/netsec` / `r/cursor`:** Focus strictly on the technical mechanism (disk vs. memory hydration for `.env` files, or MCP stdio permission boundaries + `mcp-policy.allowlist.json`). Never post pure promotional copy; lead with the concrete problem, architecture trade-offs, and honest gaps.

---

## 3. Curated "Awesome" List PR Template
Target legitimate, actively maintained repos (e.g., `awesome-llm-security`, `awesome-mcp-security`, `awesome-ai-security`):
- **PR Entry (1 line, factual):**
  `- [SoterAI](https://soterai.in) — Prompt-injection and PII/secret guardrail API (with Indian PAN/GSTIN/UPI/IFSC patterns), local-first IDE `.env` redaction extension, and experimental MCP tool-call review.`
- **PR Description:** State what it does, link to `/benchmarks` and `/limitations` so maintainers see transparent testing rather than marketing fluff.

---

## 4. `sameAs` & Profile Consistency Checklist
Ensure identical brand name (`SoterAI`), short description, logo, and link (`https://soterai.in`) across every active profile:
- [ ] Open VSX (`https://open-vsx.org/extension/soterai/soterai-ide-guard`)
- [ ] VS Code Marketplace (`https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard`)
- [ ] npm (`https://www.npmjs.com/package/@soterai/core`, `https://www.npmjs.com/package/n8n-nodes-soterai`)
- [ ] PyPI (`https://pypi.org/project/soter/`)
- [ ] GitHub Organization / Repo (add to `lib/seo/schema.ts` `ORG_SAME_AS` only once repo visibility & license are finalized)
- [ ] LinkedIn Company Page (create & verify before adding to `sameAs`)
- [ ] X / Twitter (do NOT add to `sameAs` until handle exists and returns HTTP 200)

---

## 5. Bing Webmaster Tools & IndexNow Setup
1. Sign in to [Bing Webmaster Tools](https://www.bing.com/webmasters) and import your verified `soterai.in` property directly from Google Search Console (1 click).
2. Submit `https://soterai.in/sitemap.xml` in Bing Webmaster Tools.
3. Optional IndexNow: generate a static hex key file at `public/<key>.txt` and ping `https://api.indexnow.org/indexnow` after major content releases so Bing, Yandex, and ChatGPT Search pick up updated URLs within hours.

