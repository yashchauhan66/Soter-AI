# Post-Deploy Verification & Google Search Console Checklist (`docs/seo/post-deploy.md`)

Run these exact steps immediately after merging `seo-redesign` and deploying to production (`https://soterai.in`).

---

## Step 1: Run Automated Live Verification (Exit Criterion #17)
```bash
node scripts/seo-verify.mjs --base=https://soterai.in --out=docs/seo/evidence/live-audit.json
```
Confirm exit code `0` (`failuresCount: 0`):
- `https://soterai.in/benchmark` returns single `301` → `https://soterai.in/benchmarks`
- `https://api.soterai.in/` returns `301` or `X-Robots-Tag: noindex, nofollow`
- `https://soterai.in/robots.txt` and `https://soterai.in/sitemap.xml` return `200`
- Zero duplicate titles, zero duplicate meta descriptions, exactly 1 `<h1>` per sitemap URL

## Step 2: Run Lighthouse (Mobile + Desktop)
Run Lighthouse against `https://soterai.in/`, `/mcp-security`, `/ai-security-india`, and `/extensions/ide` and save JSON/HTML reports to `docs/seo/evidence/`. Target: Mobile LCP ≤ 2.5s, CLS ≤ 0.1, SEO ≥ 95, Accessibility ≥ 90, Best Practices ≥ 90.

## Step 3: Google Search Console Manual Actions
1. Open **Google Search Console** → Property `sc-domain:soterai.in`.
2. Go to **Indexing → Sitemaps** → resubmit `https://soterai.in/sitemap.xml` and verify status = `Success`.
3. Use **URL Inspection → Test Live URL → Request Indexing** on these Top-18 priority URLs (ordered by impression/revenue leverage):
   1. `https://soterai.in/`
   2. `https://soterai.in/mcp-security`
   3. `https://soterai.in/extensions/ide`
   4. `https://soterai.in/ai-security-india`
   5. `https://soterai.in/blog/pii-detection-indian-businesses-aadhaar-pan-gstin-compliance`
   6. `https://soterai.in/comparison`
   7. `https://soterai.in/comparison/bedrock-guardrails`
   8. `https://soterai.in/benchmarks`
   9. `https://soterai.in/benchmark/methodology`
   10. `https://soterai.in/case-studies`
   11. `https://soterai.in/trust`
   12. `https://soterai.in/ai-safe-mode`
   13. `https://soterai.in/docs/services/intent-guard`
   14. `https://soterai.in/ai-agent-security`
   15. `https://soterai.in/ai-user-security`
   16. `https://soterai.in/prompt-injection-protection`
   17. `https://soterai.in/playground`
   18. `https://soterai.in/pricing`
4. Inspect `https://soterai.in/benchmark` and confirm Google sees the `301` redirect to `/benchmarks`.
5. Check **Removals** if any `api.soterai.in` HTML pages remain cached; once `X-Robots-Tag: noindex, nofollow` is live, Google will drop them on recrawl.

## Step 4: Weekly Measurement Loop
Every 7 days, export Search Console data (Queries, Pages, Countries, Devices) and append the delta to `docs/seo/measurement-log.md`. Track:
- `/mcp-security` clicks & position (baseline: `0` clicks / `1,085` impr / pos `46.38`)
- Page-1 CTR lift on `/blog/pii-detection-indian-businesses-aadhaar-pan-gstin-compliance`, `/case-studies`, `/ai-safe-mode`, `/docs/services/intent-guard`
- `/comparison` & `/comparison/bedrock-guardrails` movement into Top 10
- Brand queries (`soterai`, `soter ai`) + Phase -1 naming decision
