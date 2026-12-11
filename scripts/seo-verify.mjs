#!/usr/bin/env node
/**
 * SoterAI Automated SEO Verification & Audit Script (Exit Criterion #17)
 *
 * Usage:
 *   node scripts/seo-verify.mjs --base=https://soterai.in --out=docs/seo/evidence/live-audit.json
 *   node scripts/seo-verify.mjs --base=http://localhost:3000 --out=docs/seo/evidence/local-audit.json
 *   node scripts/seo-verify.mjs --static --out=docs/seo/evidence/static-audit.json
 *
 * Exits with code 1 if any critical SEO check fails.
 */

import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, val] = arg.replace(/^--/, '').split('=');
    return [key, val ?? 'true'];
  }),
);

const isStatic = args.static === 'true';
const baseUrl = (args.base || 'https://soterai.in').replace(/\/+$/, '');
const outPath = args.out || null;
const apiHost = args.apiHost || 'https://api.soterai.in';

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : null;
}

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseJsonLdBlocks(html) {
  const blocks = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      blocks.push({ valid: true, data: JSON.parse(m[1]) });
    } catch (err) {
      blocks.push({ valid: false, error: String(err) });
    }
  }
  return blocks;
}

function runStaticAudit() {
  const cwd = process.cwd();
  const sitemapSrc = fs.readFileSync(path.join(cwd, 'lib/seo/sitemapData.ts'), 'utf8');
  const nextConfigSrc = fs.readFileSync(path.join(cwd, 'next.config.mjs'), 'utf8');
  const robotsPath = fs.existsSync(path.join(cwd, 'app/robots.ts'))
    ? path.join(cwd, 'app/robots.ts')
    : path.join(cwd, 'public/robots.txt');
  const robotsSrc = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : '';

  const routeMatches = [...sitemapSrc.matchAll(/url:\s*["']([^"']+)["']/g)].map((m) => m[1]);
  const uniqueRoutes = [...new Set(routeMatches)];

  const issues = [];
  if (uniqueRoutes.includes('/benchmark')) {
    issues.push({ severity: 'P0', url: '/benchmark', issue: 'Legacy /benchmark still in sitemapData.ts' });
  }
  if (!nextConfigSrc.includes("source: '/benchmark'") && !nextConfigSrc.includes('source: "/benchmark"')) {
    issues.push({ severity: 'P0', url: '/benchmark', issue: 'Missing 301 redirect from /benchmark to /benchmarks in next.config.mjs' });
  }
  if (!nextConfigSrc.includes('X-Robots-Tag') || !nextConfigSrc.includes('api.soterai.in')) {
    issues.push({ severity: 'P0', url: 'api.soterai.in', issue: 'Missing X-Robots-Tag noindex header for api.soterai.in in next.config.mjs' });
  }
  if (!robotsSrc.includes('sitemap.xml')) {
    issues.push({ severity: 'P0', url: '/robots.txt', issue: 'robots.ts / robots.txt does not reference sitemap.xml' });
  }

  // Scan app/, components/, lib/ for any remaining internal links to /benchmark (exact, not /benchmarks)
  const legacyLinks = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(tsx|ts|mdx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        if (/href=["']\/benchmark["']|href:\s*["']\/benchmark["']/.test(content)) {
          legacyLinks.push(path.relative(cwd, full));
        }
      }
    }
  }
  walk(path.join(cwd, 'app'));
  walk(path.join(cwd, 'components'));
  walk(path.join(cwd, 'lib'));
  for (const file of legacyLinks) {
    issues.push({ severity: 'P1', url: file, issue: 'Internal link still points to redirected /benchmark instead of /benchmarks' });
  }

  // Verify required static files exist
  const requiredFiles = [
    'app/not-found.tsx',
    'app/robots.ts',
    'app/sitemap.xml/route.ts',
    'app/manifest.ts',
    'lib/brand.ts',
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(cwd, rel))) {
      issues.push({ severity: 'P2', url: rel, issue: `Expected SEO/app file missing: ${rel}` });
    }
  }

  const report = {
    mode: 'static',
    timestamp: new Date().toISOString(),
    sitemapStaticRouteCount: uniqueRoutes.length,
    issuesCount: issues.length,
    issues,
  };

  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(cwd, outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(cwd, outPath), JSON.stringify(report, null, 2));
  }
  console.log(JSON.stringify(report, null, 2));
  if (issues.some((i) => i.severity === 'P0' || i.severity === 'P1')) {
    process.exit(1);
  }
}

async function runLiveAudit() {
  const failures = [];
  const warnings = [];
  const checked = [];

  // 1. robots.txt
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  const robotsText = await robotsRes.text();
  if (robotsRes.status !== 200 || !robotsText.includes('sitemap.xml')) {
    failures.push({ check: 'robots.txt', detail: `status=${robotsRes.status}, missing sitemap reference` });
  }

  // 2. sitemap.xml
  const smRes = await fetch(`${baseUrl}/sitemap.xml`);
  const smXml = await smRes.text();
  const isSitemapIndex = smXml.includes('<sitemapindex');
  if (smRes.status !== 200 || (!smXml.includes('<urlset') && !isSitemapIndex)) {
    failures.push({ check: 'sitemap.xml', detail: `status=${smRes.status}` });
  }
  let urls = [];
  if (isSitemapIndex) {
    const childSitemaps = [...smXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
    for (const childUrl of childSitemaps) {
      const targetChild = childUrl.replace(/^https:\/\/soterai\.in/, baseUrl);
      const childRes = await fetch(targetChild);
      const childXml = await childRes.text();
      if (childRes.status !== 200 || !childXml.includes('<urlset')) {
        failures.push({ check: childUrl, detail: `child sitemap status=${childRes.status}` });
        continue;
      }
      urls.push(...[...childXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim()));
    }
  } else {
    urls = [...smXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  }
  urls = [...new Set(urls)];
  if (urls.some((u) => /\/benchmark$/.test(u))) {
    failures.push({ check: 'sitemap.xml', detail: 'Legacy /benchmark URL present in sitemap.xml' });
  }

  // 3. /benchmark -> /benchmarks 301 redirect (no chain)
  const redirRes = await fetch(`${baseUrl}/benchmark`, { redirect: 'manual' });
  const loc = redirRes.headers.get('location') || '';
  if (redirRes.status !== 301 || !loc.endsWith('/benchmarks')) {
    failures.push({ check: 'redirect /benchmark', detail: `status=${redirRes.status}, location=${loc}` });
  }

  // 4. Real 404 check
  const notFoundRes = await fetch(`${baseUrl}/this-route-does-not-exist-seo-check`);
  if (notFoundRes.status !== 404) {
    failures.push({ check: '404', detail: `expected 404, got ${notFoundRes.status}` });
  }

  // 5. api.soterai.in noindex header check (only when auditing production)
  if (baseUrl.includes('soterai.in')) {
    try {
      const apiRes = await fetch(`${apiHost}/`, { redirect: 'manual' });
      const xRobots = apiRes.headers.get('x-robots-tag') || '';
      if (!xRobots.toLowerCase().includes('noindex') && apiRes.status !== 301) {
        failures.push({ check: 'api.soterai.in', detail: `status=${apiRes.status}, x-robots-tag=${xRobots}` });
      }
    } catch (err) {
      warnings.push({ check: 'api.soterai.in', detail: String(err) });
    }
  }

  // 6. Crawl every sitemap URL
  const titles = new Map();
  const descriptions = new Map();
  for (const rawUrl of urls) {
    const targetUrl = rawUrl.replace(/^https:\/\/soterai\.in/, baseUrl);
    const res = await fetch(targetUrl, { redirect: 'manual' });
    const html = res.status === 200 ? await res.text() : '';
    const title = decodeEntities(extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
    const description = decodeEntities(
      extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      extractTag(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i),
    );
    const canonical = extractTag(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
    const robotsMeta = extractTag(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i) || '';
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const jsonLd = parseJsonLdBlocks(html);

    const row = {
      url: rawUrl,
      status: res.status,
      titleLen: title.length,
      descLen: description.length,
      canonical,
      h1Count,
      jsonLdCount: jsonLd.length,
      jsonLdInvalid: jsonLd.filter((b) => !b.valid).length,
    };
    checked.push(row);

    if (res.status !== 200) failures.push({ check: rawUrl, detail: `status=${res.status}` });
    if (robotsMeta.toLowerCase().includes('noindex')) failures.push({ check: rawUrl, detail: `unexpected noindex in sitemap URL` });
    const normUrl = (u) => (u ? u.replace(/\/+$/, "") : u); if (normUrl(canonical) !== normUrl(rawUrl)) failures.push({ check: rawUrl, detail: `canonical mismatch: ${canonical}` });
    if (!title) failures.push({ check: rawUrl, detail: 'missing <title>' });
    if (!description) failures.push({ check: rawUrl, detail: 'missing meta description' });
    if (h1Count !== 1) failures.push({ check: rawUrl, detail: `expected 1 H1, found ${h1Count}` });
    if (row.jsonLdInvalid > 0) failures.push({ check: rawUrl, detail: `invalid JSON-LD block(s)` });
    if (title && (title.length < 30 || title.length > 68)) warnings.push({ check: rawUrl, detail: `title length ${title.length}` });
    if (description && (description.length < 110 || description.length > 165)) warnings.push({ check: rawUrl, detail: `desc length ${description.length}` });

    if (title) {
      if (titles.has(title)) failures.push({ check: rawUrl, detail: `duplicate title with ${titles.get(title)}` });
      else titles.set(title, rawUrl);
    }
    if (description) {
      if (descriptions.has(description)) failures.push({ check: rawUrl, detail: `duplicate description with ${descriptions.get(description)}` });
      else descriptions.set(description, rawUrl);
    }
  }

  const report = {
    mode: 'live',
    baseUrl,
    timestamp: new Date().toISOString(),
    totalUrls: urls.length,
    failuresCount: failures.length,
    warningsCount: warnings.length,
    failures,
    warnings,
  };

  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(process.cwd(), outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(process.cwd(), outPath), JSON.stringify(report, null, 2));
  }
  console.log(JSON.stringify(report, null, 2));
  if (failures.length > 0) process.exit(1);
}

if (isStatic) runStaticAudit();
else runLiveAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});


