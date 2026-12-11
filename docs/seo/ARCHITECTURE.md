# SoterAI (soterai.in) ? Technical & SEO Architecture Audit

**Audit Date:** 2026-12-09 (Asia/Calcutta)
**Source Branch:** `main` (worktree `.tmp/openvsx-1.3.0-release`)

## 1. Framework & Runtime
- **Framework:** Next.js `15.5.25` (App Router), React 19, TypeScript.
- **Deployment Target:** `output: "standalone"` (`next.config.mjs`), security headers + CSP + HSTS configured in `next.config.mjs`.
- **Rendering Mode:** Public marketing, docs, blog, comparison, and extension pages are Server Components (SSG/SSR). Interactive islands (`HeroDemo`, `Playground`, `DesktopNav`, `FooterNavGroup`, `CopyInstallCommand`, `OpenIdeButton`) are minimal Client Components; all navigation links and core copy are present in initial server HTML.
- **Route Surface:** 233 App Router `page.tsx` routes (includes marketing, docs, services, blog, comparisons, auth, dashboard, admin).

## 2. Styling & Design System
- **Primary Marketing Design System:** `components/sa/tokens.css` + `components/sa/sa.css` (warm editorial cream `#F8F5EE`, ivory surface `#FFFDF9`, warm obsidian ink `#14110F`, terracotta brand `#C84B17` / `#F29A6F`, dark theme tokens defined in `[data-sa-theme='dark']`).
- **Tailwind Configuration:** `tailwind.config.ts` uses an inverted `slate` color mirror for legacy console components; new enterprise UI uses explicit warm/obsidian hex tokens (`#14110F`, `#F8F5EE`, `#FFFDF9`, `#C84B17`, `#F29A6F`, `#E5DDD0`, `#2A2520`) to guarantee WCAG AA/AAA contrast without ramp inversion surprises.
- **Global Chrome:** `app/layout.tsx` -> `components/layout/SiteChrome.tsx` (frosted sticky header, borderless enterprise Back pill + JSON-LD `Breadcrumbs`, server-rendered dark obsidian `SiteFooter`).

## 3. SEO & Crawl Infrastructure
- **Canonical Host:** `https://soterai.in` (`www.soterai.in` 301-redirects to `soterai.in` in `next.config.mjs`).
- **`api.soterai.in` Gap (Fixed in Phase 1):** Previously only `/integrations/:path*` redirected off `api.soterai.in`, leaving public HTML routes indexable on the `api.` subdomain. Phase 1 adds global `X-Robots-Tag: noindex, nofollow` for `host: api.soterai.in` and 301-redirects non-`/api/*` paths to `https://soterai.in`.
- **`robots.txt`:** Generated via `app/robots.ts`. Disallows `/api/`, `/admin/`, `/dashboard/`; explicitly allows all major AI answer-engine crawlers (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, etc.) on public pages.
- **Sitemaps:** Served via `app/sitemap.xml` + `app/sitemaps` backed by `lib/seo/sitemapData.ts`.
- **Structured Data:** Centralized in `lib/seo/schema.ts` (`Organization`, `WebSite`, `SoftwareApplication`, `BreadcrumbList`, `FAQPage`, `Article`).
- **Auth & Middleware:** `middleware.ts` runs NextAuth + CSRF origin enforcement strictly on `/dashboard/:path*`, `/admin/:path*`, `/api/:path*` ? zero overhead on public SEO pages.
