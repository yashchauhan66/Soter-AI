# SoterAI Claims & Accuracy Audit

**Audit Date:** 2026-12-09
**Principle:** Every number, capability, compliance claim, and version on soterai.in must match verified code or documented test runs.

| Surface | Claim / State Found | Verification Against Codebase | Status / Action |
|---|---|---|---|
| `/extensions/ide` | Previously listed v`0.6.3` & legacy "scan text only" copy | Verified v`1.3.0` Open VSX package (`7d361dfb...`) with Zero-Secret Disk Vaulting, 3 modes, `soterai` CLI, Polyglot Watch | **FIXED** ? updated to `v1.3.0` + honest scoped VS Code coverage notice |
| `SiteFooter.tsx` | Previously displayed "Built and run by Yash Chauhan, a solo founder in India." | User requested enterprise positioning; kept honest limitations & benchmark disclosures | **FIXED** in Footer ? FAQ (`app/page.tsx:67`) & `/about` flagged for review |
| `/benchmark` vs `/benchmarks` | Two competing benchmark URLs (`/benchmark` synthetic 3,200 cases vs `/benchmarks` honest held-out 16/26) | Both indexed in GSC; `/benchmark` (pos 37.5, 62 impr) cannibalizes `/benchmarks` (pos 11.5, 33 impr) | **PHASE 1 FIX** ? 301 `/benchmark` -> `/benchmarks`, remove `/benchmark` from sitemap |
| Aadhaar PII validation | Homepage & docs note Aadhaar checksum gap vs Verhoeff validation | Codebase scan for Verhoeff: **NOT implemented yet in runtime code** | Keep disclosure 100% honest until Verhoeff validation is implemented & tested |
| `/case-studies` | Ranked pos 8.7 (47 impr, 0 clicks) ? contains illustrative scenarios, no named customers | Confirmed by `tests/website-integration-claims.test.ts` (no real customer logos/testimonials) | **PHASE 1/3** ? sharpen title/meta honestly as "AI Security Walkthroughs & Attack Scenarios" |
| `api.soterai.in` | Indexed duplicate marketing pages in Search Console | Confirmed in `next.config.mjs` (only `/integrations/:path*` redirected) | **PHASE 1 FIX** ? global `X-Robots-Tag: noindex` on `api.soterai.in` + 301 non-API paths to apex |
| `Organization` schema | `alternateName` only had `"soterai.in"`, missing `"Soter AI"` | Confirmed in `lib/seo/schema.ts:27`; GSC shows brand queries `"soterai"` (pos 4.59) and `"soter ai"` (pos 5.0) | **PHASE 1 FIX** ? include `["Soter AI", "soterai.in"]` in `Organization` & `WebSite` schema |
