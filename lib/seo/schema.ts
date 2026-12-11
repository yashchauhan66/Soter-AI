/**
 * Centralized SEO / structured-data helpers.
 *
 * The Organization and WebSite nodes are the canonical entity definitions for
 * the whole site. They are injected once, site-wide, from the root layout so
 * every public page carries entity coverage (previously only the homepage did).
 * Page-specific graphs (SoftwareApplication, FAQPage, BreadcrumbList, and more) can
 * reference these via their stable @id values.
 */

export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://soterai.in";
/**
 * Public display name. Canonical URLs and entity IDs continue to use soterai.in.
 * The existing package and extension identifiers
 * (soterai.soterai-ide-guard, n8n-nodes-soterai, @soterai/core, PyPI "soter")
 * are unchanged.
 */
export const SITE_NAME = "SoterAI";
/** Keep the website address as an alternate name for earlier domain-name mentions. */
export const SITE_ALTERNATE_NAME = "soterai.in";

export const ORGANIZATION_ID = `${SITE_URL}#organization`;
export const WEBSITE_ID = `${SITE_URL}#website`;

/**
 * `sameAs` profiles for the Organization node.
 *
 * These are the off-site URLs search engines and AI answer engines use to
 * reconcile "SoterAI" into a single entity. Every URL here MUST resolve — a
 * 404 in `sameAs` weakens entity consolidation instead of strengthening it, so
 * only list distribution channels that are actually published.
 *
 * Kept in sync with `packages/sdk/package.json#name` ("@soterai/core") and
 * `packages/python-sdk/pyproject.toml#name` ("soter"). The source repository is
 * deliberately absent; see the NOTE below.
 */
const ORG_SAME_AS = [
  // Open VSX — the IDE Guard extension is published here (see README SDK table)
  "https://open-vsx.org/extension/soterai/soterai-ide-guard",
  // VS Code Marketplace — entity-confirms the IDE Guard product
  "https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard",
  // npm — the published JS SDK is @soterai/core (NOT @soterai/sdk)
  "https://www.npmjs.com/package/@soterai/core",
  // PyPI — the published Python SDK
  "https://pypi.org/project/soter/",
  // n8n community node — automation-ecosystem entity signal
  "https://www.npmjs.com/package/n8n-nodes-soterai",
  // Public GitHub repository - verified live on Google
  "https://github.com/yashchauhan66/Soter-AI",
  // Microsoft Edge Add-ons - verified live browser guard listing
  "https://microsoftedge.microsoft.com/addons/detail/lhjiakjcedoeihgddlleibhcoodkjdjn",
  // n8n official workflow template - verified live automation entity signal
  "https://n8n.io/workflows/19702-route-secure-saas-helpdesk-chats-with-soterai-groq-pinecone-and-cohere/",
  // NOTE: the GitHub repository is intentionally NOT listed. An earlier version
  // of this comment said it went private on 2026-09-04; as of 2026-11-09 the
  // URL still resolves for anonymous visitors. Do not add it until the owner has
  // settled the repository's visibility and licence.
  //
  // NOTE: twitter.com/soterai is also absent — verified 404 on 2026-09-08 (both
  // twitter.com and x.com; a known-good handle returned 200 in the same run, so
  // this is a missing account, not bot-blocking). Re-add once the handle exists.
];

export const FOUNDER_ID = `${SITE_URL}#founder`;

/** Canonical Person node for Yash Chauhan, Founder & CEO. */
export const founderNode = {
  "@type": "Person",
  "@id": FOUNDER_ID,
  name: "Yash Chauhan",
  givenName: "Yash",
  familyName: "Chauhan",
  jobTitle: "Founder & CEO",
  url: `${SITE_URL}/about`,
  worksFor: { "@id": ORGANIZATION_ID },
  nationality: {
    "@type": "Country",
    name: "India",
  },
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  knowsAbout: [
    "AI Security",
    "Prompt Injection Defense",
    "LLM Guardrails",
    "Autonomous AI Agent Security",
    "Data Loss Prevention (DLP)",
    "Cybersecurity",
  ],
} as const;

/** Canonical Organization node. Referenced by other graphs via ORGANIZATION_ID. */
export const organizationNode = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/icon-512.png`,
    width: 512,
    height: 512,
  },
  image: `${SITE_URL}/og-card/default.png`,
  description:
    "SoterAI is an AI security command layer for chatbots, RAG apps and AI agents. For each prompt, reply and agent action it decides whether to allow, redact, rewrite, block or hold for review, and keeps a record of the decision.",
  disambiguatingDescription:
    "Runtime AI security command layer, LLM guardrail, MCP firewall, and IDE secret-masking platform at soterai.in; distinct from workplace-safety company soter.com.",
  slogan: "The AI security command layer for prompts, outputs, IDEs, and autonomous agents.",
  knowsAbout: [
    "Prompt Injection Defense",
    "LLM Guardrails",
    "AI Agent Security",
    "Model Context Protocol (MCP) Firewall",
    "IDE Secret Masking",
    "Indian DPDP PII Redaction",
    "OWASP LLM Top 10",
    "RAG Security",
  ],
  foundingDate: "2024",
  founder: founderNode,
  foundingLocation: {
    "@type": "Place",
    name: "India",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
  },
  email: "support@soterai.in",
  sameAs: ORG_SAME_AS,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: "support@soterai.in",
  },
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
} as const;

/** Canonical WebSite node. */
export const websiteNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: `${SITE_NAME} - AI Security Command Layer`,
  alternateName: ["Soter AI", SITE_ALTERNATE_NAME],
  description:
    "Check prompts and AI replies, redact secrets and personal data, flag prompt injection, and hold risky agent actions.",
  publisher: { "@id": ORGANIZATION_ID },
  inLanguage: "en",
} as const;

/**
 * The site-wide structured-data graph injected from the root layout.
 * Kept intentionally small; page graphs add the page-specific entities.
 */
export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [organizationNode, websiteNode],
} as const;

/**
 * Build a BreadcrumbList node from an ordered list of crumbs.
 * Use on inner pages to earn breadcrumb rich results.
 */
export function breadcrumbList(
  crumbs: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}
