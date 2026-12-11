import { BLOG_POSTS } from "@/lib/blog/posts";
import { SITE_NAME, SITE_URL } from "@/lib/seo/schema";

export const dynamic = "force-static";

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface FeedItem {
  title: string;
  link: string;
  guid: string;
  pubDate: string;
  description: string;
  categories: string[];
}

const RELEASE_ITEMS: FeedItem[] = [
  {
    title: "SoterAI IDE Guard v1.3.1: Polyglot Secret Hydration & Open VSX Release",
    link: `${SITE_URL}/extensions/ide`,
    guid: `${SITE_URL}/changelog#ide-guard-1.3.1`,
    pubDate: new Date("2026-12-10T00:00:00Z").toUTCString(),
    description:
      "Polyglot config hydration (.env*, Spring application.properties, .NET appsettings.json), Watch/Auto-Restart, and one-click install for VS Code, Cursor, Windsurf, Kiro, and Antigravity.",
    categories: ["IDE Security", "Release", "Secret Masking"],
  },
  {
    title: "OWASP LLM Top 10 (2025) Control Alignment & Proof Hub",
    link: `${SITE_URL}/compliance/owasp-llm-top-10`,
    guid: `${SITE_URL}/compliance/owasp-llm-top-10#2026-12-10`,
    pubDate: new Date("2026-12-10T00:00:00Z").toUTCString(),
    description:
      "Control-by-control runtime alignment across OWASP LLM01–LLM10 alongside honest benchmark limits, 4-stage attack walkthroughs, and Trust Center disclosures.",
    categories: ["OWASP LLM Top 10", "AI Security", "Compliance"],
  },
];

export function GET() {
  const blogItems: FeedItem[] = BLOG_POSTS.map((post) => ({
    title: post.title,
    link: `${SITE_URL}/blog/${post.slug}`,
    guid: `${SITE_URL}/blog/${post.slug}`,
    pubDate: new Date(`${post.datePublished}T00:00:00Z`).toUTCString(),
    description: post.description,
    categories: post.tags,
  }));

  const items = [...RELEASE_ITEMS, ...blogItems].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime(),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(SITE_NAME)} — AI Security, LLM Guardrails &amp; Release Updates</title>
    <link>${escXml(SITE_URL)}</link>
    <atom:link href="${escXml(SITE_URL)}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Technical research, prompt injection defense guides, OWASP LLM Top 10 controls, and release notes from SoterAI (soterai.in).</description>
    <language>en</language>
    <lastBuildDate>${new Date("2026-12-10T00:00:00Z").toUTCString()}</lastBuildDate>
${items
  .map(
    (item) => `    <item>
      <title>${escXml(item.title)}</title>
      <link>${escXml(item.link)}</link>
      <guid isPermaLink="true">${escXml(item.guid)}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <description>${escXml(item.description)}</description>
${item.categories.map((cat) => `      <category>${escXml(cat)}</category>`).join("\n")}
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
