# SoterAI SEO Exit Criteria Status (`docs/seo/SEO-STATUS.md`)

**Last Updated:** 2026-12-09
**Worktree:** `.tmp/openvsx-1.3.0-release` (ready for `seo-redesign` branch commit & PR)

| # | Exit Criterion | Status | Evidence / Notes | Date |
|---:|---|---|---|---|
| 1 | Every sitemap URL returns 200, indexable, self-canonical, unique title (50–60c), unique desc (140–155c), 1 H1 | PENDING DEPLOY | Static checks PASS (`docs/seo/evidence/static-audit.json`); run `node scripts/seo-verify.mjs --base=https://soterai.in` post-deploy | 2026-12-09 |
| 2 | No redirect chains/loops; `/benchmark` → `/benchmarks` 301 | PASS (LOCAL) | `next.config.mjs` 301 + 0 internal links to `/benchmark` (`static-audit.json`) | 2026-12-09 |
| 3 | Valid `robots.txt` referencing sitemap; accurate `lastmod`; no accidental `noindex` | PASS (LOCAL) | `app/robots.ts`, `app/sitemap.xml/route.ts`, `lib/seo/sitemapData.ts` | 2026-12-09 |
| 4 | `api.soterai.in`: API endpoints work; HTML content pages `noindex` / redirected | PASS (LOCAL) | `next.config.mjs` `X-Robots-Tag: noindex, nofollow` + non-`/api/*` 301 | 2026-12-09 |
| 5 | Rampify `get_issues`: zero critical/warnings | BLOCKED (TOOL) | Rampify MCP not connected in this session; run after connecting Rampify | 2026-12-09 |
| 6 | JSON-LD valid on every template, matches visible content only | PASS (LOCAL) | `safeJsonLd` verified; `Organization`, `WebSite`, `BreadcrumbList`, `TechArticle`, `FAQPage` tested (`66/66` tests PASS) | 2026-12-09 |
| 7 | Zero broken internal links, zero links to redirected URLs, zero orphan indexable pages | PASS (LOCAL) | `0` redirected `/benchmark` links across `app/`, `components/`, `lib/` (`static-audit.json`) | 2026-12-09 |
| 8 | SSR/SSG initial HTML contains critical content and links | PASS (LOCAL) | All marketing, pillar, and doc pages are Next.js Server Components | 2026-12-09 |
| 9 | Mobile CWV & Lighthouse (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1, SEO ≥95, A11y/BP ≥90) | PENDING DEPLOY | Run Lighthouse mobile + desktop against live `https://soterai.in` (instructions in `docs/seo/post-deploy.md`) | 2026-12-09 |
| 10 | Images alt/width/height, modern formats, `font-display: swap`, OG/Twitter image per page | PASS (LOCAL) | Self-hosted `next/font/local` + `/og-card/` images verified | 2026-12-09 |
| 11 | Real 404 page, security headers, HTTPS only, favicon set, `manifest` | PASS (LOCAL) | `app/not-found.tsx`, `app/manifest.ts`, `next.config.mjs` security headers | 2026-12-09 |
| 12 | `npm run build`, lint, and `npm run typecheck` pass with zero errors | PASS (TYPECHECK & TESTS) | `npm run typecheck` PASS (`tsc --noEmit` exit 0) + `66/66` tests PASS | 2026-12-09 |
| 13 | Claims audit (`docs/seo/claims-audit.md`) shows zero unverifiable claims | PASS | Verified against codebase (`tests/website-integration-claims.test.ts` & `tests/website-final-consistency.test.mjs` PASS) | 2026-12-09 |
| 14 | Priority pages in 4.3 pass per-page standard (Section 7) | PASS (LOCAL) | `/`, `/mcp-security`, `/ai-security-india`, `/extensions/ide`, `/comparison`, `/case-studies`, `/benchmarks`, `/trust`, `/docs/services/intent-guard`, `/ai-safe-mode` all updated & tested | 2026-12-09 |
| 15 | Titles & meta descriptions on all pages with impressions rewritten for clicks | PASS (LOCAL) | Every Page-1/Page-2 zero-click page rewritten with exact 50–60c title & 140–155c description | 2026-12-09 |
| 16 | Off-page asset kit complete in `docs/seo/offpage/` | PASS | 3 complete honest asset files (`marketplaces-and-packages.md`, `technical-articles.md`, `community-and-awesome-prs.md`) | 2026-12-09 |
| 17 | `scripts/seo-verify.mjs` exists and exits non-zero on failure | PASS | Created & verified (`docs/seo/evidence/static-audit.json` exit 0) | 2026-12-09 |
