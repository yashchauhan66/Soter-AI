#!/usr/bin/env node
/**
 * Pings IndexNow (Bing -> ChatGPT Search & Microsoft Copilot, Yandex, Seznam)
 * with SoterAI's priority public URLs right after a production deploy.
 *
 * Usage: npm run seo:indexnow
 */
const HOST = "soterai.in";
const KEY = "7f4c9e2b1a8d4f60b3e5c2a9d8f1476e";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const PRIORITY_PATHS = [
  "/",
  "/playground",
  "/extensions/ide",
  "/extensions/browser",
  "/docs",
  "/docs/ide-guard",
  "/docs/quickstart",
  "/pricing",
  "/security",
  "/enterprise",
  "/benchmarks",
  "/benchmark/methodology",
  "/comparison",
  "/case-studies",
  "/trust",
  "/compliance",
  "/compliance/owasp-llm-top-10",
  "/limitations",
  "/changelog",
  "/ai-agent-security",
  "/mcp-security",
  "/ai-user-security",
  "/ai-security-india",
  "/prompt-injection-protection",
  "/ai-data-leakage-prevention",
  "/vscode-ai-security",
  "/cursor-ai-security",
  "/scanner",
  "/blog",
  "/llms.txt",
  "/feed.xml",
];

async function main() {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: PRIORITY_PATHS.map((p) => `https://${HOST}${p}`),
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  console.log(`IndexNow status: ${res.status} (${payload.urlList.length} URLs submitted)`);
  if (!res.ok) {
    console.error(await res.text());
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("IndexNow ping failed:", err);
  process.exit(1);
});
