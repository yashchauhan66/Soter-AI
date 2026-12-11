/**
 * Brand colours as literals, for contexts that cannot read CSS, plus centralized
 * Phase -1 Naming Gate identity constants (`BRAND_IDENTITY`).
 *
 * Keep colour tokens in sync with `:root` in app/globals.css.
 */

/** Sampled from `public/logo_circle_whiter.png`. Graphic use only — 3.06:1 on white. */
export const BRAND_MARK = "#f96403";

/**
 * The accessible brand step: 5.96:1 on white, and white-on-it is also 5.96:1.
 */
export const BRAND = "#b23b0b";
export const BRAND_DARK = "#9a3412";

/** Neutral ramp, matching the mirrored `slate` scale in tailwind.config.ts. */
export const INK = {
  /** Headings. */
  heading: "#0f172a",
  /** Body copy. */
  body: "#334155",
  /** Secondary copy. */
  muted: "#475569",
  /** Least prominent legible text. */
  faint: "#64748b",
  hairline: "#e2e8f0",
  surface: "#f8fafc",
  page: "#ffffff",
} as const;

/**
 * Severity ramp for reports and scan results.
 */
export const SEVERITY = {
  critical: "#be123c",
  high: "#b23b0b",
  medium: "#b45309",
  low: "#4d7c0f",
  safe: "#15803d",
} as const;

/**
 * Centralized Phase -1 Naming Gate configuration.
 * Update here + `lib/seo/schema.ts` + 301 redirect map if a rebrand is confirmed.
 */
export const BRAND_IDENTITY = {
  name: "SoterAI",
  alternateNames: ["Soter AI", "soterai.in"] as const,
  domain: "soterai.in",
  siteUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://soterai.in",
  apiHost: "api.soterai.in",
  supportEmail: "support@soterai.in",
  securityEmail: "security@soterai.in",
  tagline: "AI Security Command Layer for LLMs and Agents",
  logoPath: "/logo.svg",
  defaultOgImage: "/og-card/default.png",
  packages: {
    jsSdk: "@soterai/core",
    pythonSdk: "soter",
    n8nNode: "n8n-nodes-soterai",
    ideExtensionId: "soterai.soterai-ide-guard",
    ideExtensionVersion: "1.3.1",
  },
  sameAs: [
    "https://open-vsx.org/extension/soterai/soterai-ide-guard",
    "https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard",
    "https://www.npmjs.com/package/@soterai/core",
    "https://pypi.org/project/soter/",
    "https://www.npmjs.com/package/n8n-nodes-soterai",
  ] as const,
} as const;
