import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ReadinessPage } from "@/lib/compliance/publicContent";
import { breadcrumbList } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "Security Architecture & Platform Controls",
  description:
    "SoterAI security controls: tenant isolation, RBAC, encrypted API tokens, redacted logs, webhook signing, KMS-backed secrets, SAML SSO and SCIM v2.",
  alternates: { canonical: "/security" },
  openGraph: {
    images: [{ url: "/og-card/default.png", width: 1200, height: 630, alt: "SoterAI, the AI security command layer" }],
    title: "Security Overview | SoterAI",
    description:
      "Defense-in-depth security controls for AI chatbots, RAG apps, and autonomous agents. Tenant isolation, RBAC, audit exports, and SIEM delivery.",
  },
};

export default function SecurityPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Trust Center", path: "/trust" },
          { name: "Security Overview", path: "/security" },
        ])}
      />
      <ReadinessPage title="Security Overview">
        <p>SoterAI protects company data and AI-agent actions across browsers, IDEs, workflows, and APIs before sensitive context reaches external AI systems.</p>
        <p>Controls include tenant isolation, RBAC, hashed API and SCIM tokens, redacted logs, webhook signing, KMS-backed secret storage options, SAML SSO, SCIM v2 provisioning, audit exports, and SIEM delivery.</p>
        <p>For AI-specific risk reduction, the gateway can detect, block, redact, monitor, and report prompt injection, secrets, PII, unsafe outputs, system prompt leakage, RAG poisoning, and grounding failures.</p>
        <p>SOC2 readiness is in progress. External pentest evidence is required before any pentest-verified or enterprise GA security claim. Security is operated as defense-in-depth; no public page should be read as a promise of complete protection.</p>
      </ReadinessPage>
    </>
  );
}
