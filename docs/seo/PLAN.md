# SoterAI Enterprise Redesign + SEO/GEO/AEO Execution Plan

**Baseline (90-day GSC to 2026-12-09):** 24 clicks ? 2.95k impressions ? 0.8% CTR ? Avg Pos 27.4

## Phase 0 ? Audit (DONE)
- Mapped Next.js 15.5.25 App Router architecture (`docs/seo/ARCHITECTURE.md`).
- Built combined sitemap + GSC inventory (`docs/seo/inventory.csv`).
- Completed codebase-backed claims audit (`docs/seo/claims-audit.md`) & baseline log (`docs/seo/measurement-log.md`).

## Phase 1 ? Technical Foundation (P0 ? Executing Now)
1. **301 Redirect `/benchmark` -> `/benchmarks`** in `next.config.mjs`, remove `/benchmark` from `lib/seo/sitemapData.ts`, and update internal links so authority consolidates cleanly.
2. **De-index `api.soterai.in` duplicate pages:** Add `X-Robots-Tag: noindex, nofollow` header on `host: api.soterai.in` and 301-redirect non-`/api/*` paths to `https://soterai.in` without touching `/api/*` endpoints.
3. **Brand Entity Strengthening (`lib/seo/schema.ts`):** Add `"Soter AI"` + `"soterai.in"` to `Organization` & `WebSite` `alternateName` to lift `"soterai"` / `"soter ai"` toward #1.
4. **Top-12 Zero-Click CTR Title & Meta Sprint (Immediate Click Lift):** Optimize title (50?60 chars) and meta description (140?155 chars) on the highest-impression Page 1 / top-15 zero-click pages:
   - `/blog/pii-detection-indian-businesses-aadhaar-pan-gstin-compliance` (175 impr, pos 5.85, 0 clicks)
   - `/comparison` (148 impr, pos 13.06, 0 clicks)
   - `/ai-safe-mode` (67 impr, pos 7.99, 1 click)
   - `/comparison/bedrock-guardrails` (53 impr, pos 15.40, 0 clicks)
   - `/case-studies` (47 impr, pos 8.70, 0 clicks)
   - `/trust` (24 impr, pos 10.50, 0 clicks)
   - `/benchmarks` (33 impr, pos 11.55, 0 clicks)

## Phase 2 ? Enterprise Design System (In Progress ? Header, Footer, Back Nav, IDE Guard Shipped)
- Cohesive warm-cream (`#F8F5EE`) + dark-obsidian (`#14110F`) + terracotta (`#C84B17` / `#F29A6F`) system across chrome & key landing pages.
- Next: Apply the same polish to Homepage hero/sections, `/mcp-security`, and `/ai-security-india`.

## Phase 3 ? High-Impact Page Redesigns & Content Depth (Impact Order)
1. **`/mcp-security` Pillar (1,085 impr ? 36.8% of site!):** Answer-first lead covering *"What permissions does an MCP server get on my machine?"* (pos 5.93!), MCP access control, tool allowlist JSON policy, working code, and internal links to MCP docs/playground.
2. **India PII & DPDP Cluster (`/ai-security-india` + Aadhaar/PAN/GSTIN blog):** Answer-first identifier table, DPDP compliance mapping, measured test results, and FAQ from real queries.
3. **Homepage (`/`):** Enterprise visual polish, verified proof strip, IDE Guard v1.3.0 callout, India DPDP differentiator, clean company framing.
4. **Product Pillars (`/rag-security`, `/llm-firewall`, `/prompt-injection-protection`, `/ai-data-leakage-prevention`, `/model-supply-chain-security`)** + honest `/comparison` matrix.

## Phase 4 ? Authority, GEO & Earned Distribution
- Methodology-first benchmark evidence, OWASP LLM Top 10 mapping, and drafted technical write-ups for dev.to / Hashnode / npm / Open VSX READMEs with descriptive backlinks.

## Phase 5 & 6 ? Verification, Launch & Weekly GSC Loop
- Full `typecheck`, `build`, SEO/branding/usability tests, Lighthouse mobile+desktop audits, sitemap resubmission & indexing request for top 20 URLs.
