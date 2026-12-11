# SoterAI Rebrand & Domain Migration Plan (Phase -1 Naming Gate)

**Date:** 2026-12-09
**Reason:** "SoterAI" collides in SERPs with Soter Analytics Ltd (`soter.com`, UK, founded 2017, pending US trademark application for `SOTERAI`). Current 90-day GSC shows `soterai` at pos `4.59` (116 impr, 2 clicks) and `soter ai` at pos `5.0` (19 impr, 1 click). All technical SEO, content, and UX upgrades preserve equity via 1:1 301 redirects if/when a new brand name is confirmed.

---

## 1. Configuration Centralization
- Brand constants live in `lib/brand.ts` (`BRAND.name`, `BRAND.domain`, `BRAND.siteUrl`, `BRAND.apiHost`, `BRAND.supportEmail`, `BRAND.packages`, `BRAND.sameAs`).
- Before switching brands: update `lib/brand.ts`, `lib/seo/schema.ts`, `NEXT_PUBLIC_APP_URL`, and `NEXTAUTH_URL` in one atomic PR.

## 2. Full URL & 301 Redirect Map (12-Month Minimum Retention)
- Keep `soterai.in` DNS, TLS certificate, and edge redirect rules active for **at least 12 months** (preferably 24 months).
- 1:1 path-preserving 301 rule on `https://soterai.in/:path*` and `https://www.soterai.in/:path*`:
  - `https://soterai.in/:path*` → `301` → `https://<new-domain>/:path*`
  - Preserve query strings (`?preset=...`, `?utm_...`) on every redirect.
  - Known legacy redirects consolidated in a single hop (no chains):
    - `https://soterai.in/benchmark` → `301` → `https://<new-domain>/benchmarks` (1 hop, NOT 2 hops).
- Verify all 123 indexed/sitemap URLs from `docs/seo/inventory.csv` resolve with a single `301` → `200` using `scripts/seo-verify.mjs`.

## 3. API Hostname Aliasing (Zero Breaking Changes for Customers)
- Keep `api.soterai.in` active as a permanent TLS alias pointing to the same API gateway alongside `api.<new-domain>`.
- Continue serving `X-Robots-Tag: noindex, nofollow` on `api.soterai.in` and `api.<new-domain>` for all non-API/HTML paths.
- Update SDK defaults (`@soterai/core`, `soter`, `n8n-nodes-soterai`) in a minor release with backward-compatible fallback.

## 4. Package, Extension & Marketplace Migration
| Channel | Current Identifier | Migration Strategy |
|---|---|---|
| VS Code Marketplace | `soterai.soterai-ide-guard` | Publish under new publisher/extension ID; update old listing README + deprecation notice pointing to new ID; keep old extension functional for existing users. |
| Open VSX Registry | `soterai/soterai-ide-guard` | Publish under new namespace; cross-link from old listing. |
| npm JS SDK | `@soterai/core` | Publish `@<new-org>/core`; release final `@soterai/core` wrapper or `npm deprecate` pointing to new package. |
| npm n8n Node | `n8n-nodes-soterai` | Publish `n8n-nodes-<new-brand>`; update n8n community listing & deprecate old package with migration guide. |
| PyPI Python SDK | `soter` | Publish `<new-package>`; document migration in PyPI README. |
| GitHub | Existing repo/org | Rename repo/org (GitHub auto-redirects git & web URLs until old name is reclaimed; reserve old org name if possible). |

## 5. Google Search Console & Bing Migration Checklist
1. Verify `<new-domain>` as a Domain Property in Google Search Console (DNS TXT).
2. Confirm 1:1 301 redirects from `soterai.in` → `<new-domain>` are live and `scripts/seo-verify.mjs` passes with 0 chains.
3. Submit `<new-domain>/sitemap.xml` in GSC and Bing Webmaster Tools.
4. In GSC under `soterai.in` → **Settings → Change of Address**, select `<new-domain>` and validate.
5. Update `sameAs` in `lib/brand.ts` / `lib/seo/schema.ts` and all external profiles (LinkedIn, GitHub, npm, PyPI, Open VSX, VS Code Marketplace) on the same day.
6. Monitor both old and new GSC properties weekly for 90 days; never drop the old domain redirects before 12 months.
