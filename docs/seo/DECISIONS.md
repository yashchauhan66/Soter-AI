# SoterAI SEO & Redesign Decision Log

## 2026-12-09
1. **Worktree Isolation:** Executed edits in clean `main` worktree (`.tmp/openvsx-1.3.0-release`) to protect dirty root workspace on `soterai-lite-f22h-resume-20261023`.
2. **Data Source Transparency:** Rampify MCP and Windsor.ai MCP are not connected in this Codex session; used the owner's fresh 90-day Google Search Console export (`soterai.in-Performance-on-Search-2026-12-09.zip`) directly for exact baseline numbers (wider window than Windsor's 30-day trial).
3. **Consolidate `/benchmark` -> `/benchmarks` (301):** GSC shows `/benchmarks` ranking at pos 11.55 vs `/benchmark` at pos 37.48 (splitting 95 combined impressions). Redirecting `/benchmark` -> `/benchmarks` consolidates authority into the stronger, methodology-first hub. (`/benchmark/methodology`, `/benchmark/results.json`, `/benchmark/results.csv` remain live so direct artifact downloads never break.)
4. **Stop `api.soterai.in` Indexing Without Breaking APIs:** Applied `X-Robots-Tag: noindex, nofollow` on `host: api.soterai.in` and 301-redirected non-`/api/*` paths to `https://soterai.in`. All `/api/*` endpoints continue operating identically.
5. **Brand Entity Disambiguation:** Added `"Soter AI"` alongside `"soterai.in"` in `Organization` and `WebSite` `alternateName` arrays to strengthen brand SERP for `"soterai"` (pos 4.59) and `"soter ai"` (pos 5.0).
6. **Optional Analytics Footer Removal:** Hid the bottom white consent strip (`showBanner={false}`) in `app/layout.tsx` while preserving fail-closed consent gating (zero trackers load without explicit grant).
7. **Header / Footer / IDE Guard Enterprise Redesign:** Established the cohesive warm-cream (`#F8F5EE`) + dark-obsidian (`#14110F`) + terracotta (`#C84B17` / `#F29A6F`) design language across Header, Footer, borderless Back navigation, and `/extensions/ide` (`v1.3.0`).
