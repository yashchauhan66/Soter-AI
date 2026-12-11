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
  "/docs/rag",
  "/docs/services/intent-guard",
  "/pricing",
  "/security",
  "/enterprise",
  "/benchmarks",
  "/benchmark/methodology",
  "/comparison",
  "/comparison/lakera",
  "/comparison/llm-guard",
  "/comparison/bedrock-guardrails",
  "/comparison/guardrails-ai",
  "/comparison/nemo-guardrails",
  "/comparison/llama-guard",
  "/comparison/prompt-armor",
  "/comparison/prompt-security",
  "/comparison/hiddenlayer",
  "/case-studies",
  "/trust",
  "/compliance",
  "/compliance/owasp-llm-top-10",
  "/compliance/soc2-readiness",
  "/compliance/iso27001-readiness",
  "/limitations",
  "/changelog",
  "/ai-agent-security",
  "/mcp-security",
  "/ai-user-security",
  "/ai-security-india",
  "/ai-safe-mode",
  "/llm-security",
  "/llm-firewall",
  "/jailbreak-detection",
  "/prompt-injection-protection",
  "/ai-data-leakage-prevention",
  "/vscode-ai-security",
  "/cursor-ai-security",
  "/scanner",
  "/blog",
  "/blog/how-ai-coding-tools-leak-secrets",
  "/blog/what-is-ai-context-firewall",
  "/blog/mcp-security-for-developers",
  "/blog/ai-security-best-practices-indian-enterprises-2026",
  "/blog/what-is-prompt-injection-types-examples-prevention",
  "/blog/llm-guardrails-explained-developer-guide",
  "/blog/ai-agent-security-risks-threats-protection",
  "/blog/pii-detection-indian-businesses-aadhaar-pan-gstin-compliance",
  "/llms.txt",
  "/llms-full.txt",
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
