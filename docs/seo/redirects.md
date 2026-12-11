# SoterAI Redirect & Host Canonicalization Map

**Updated:** 2026-12-09

| Source | Condition | Destination | HTTP Status | Purpose |
|---|---|---|---|---|
| `/api/:path*` | `host: www.soterai.in` | `https://soterai.in/api/:path*` | 308 (permanent) | Preserve method/body on API traffic |
| `/:path*` | `host: www.soterai.in` | `https://soterai.in/:path*` | 301 | Canonical apex host |
| `/((?!api|_next|favicon\\.ico).*)` | `host: api.soterai.in` | `https://soterai.in/$1` | 301 | Prevent duplicate web page indexing on `api.` subdomain without breaking `/api/*` |
| `/:path*` (Header) | `host: api.soterai.in` | `X-Robots-Tag: noindex, nofollow` | Header | Ensure API responses & subdomain never enter web search index |
| `/benchmark` | Any host | `/benchmarks` | 301 | Eliminate keyword cannibalization (62 impr pos 37.5 -> consolidate into pos 11.5 hub) |
| `/windsurf-ai-security` | Any host | `/ai-platform-security` | 308 (existing) | Legacy route consolidation |
| `/extensions` | Any host | `/integrations` | 301 (existing) | Legacy route consolidation |
| `/partners` | Any host | `/partners/agency` | 301 (existing) | Legacy route consolidation |
