import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo/metadata";
import { ORGANIZATION_ID, SITE_NAME, SITE_URL, breadcrumbList } from "@/lib/seo/schema";

export const metadata: Metadata = buildMetadata({
  title: "Free Prompt Injection & Secret Scanner",
  description:
    "Scan prompts and AI inputs for prompt injection, jailbreaks, API keys, and PII instantly with SoterAI's free browser-based scanner.",
  path: "/scanner",
});

const scannerSchema = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${SITE_NAME} Prompt Injection & Secret Scanner`,
    url: `${SITE_URL}/scanner`,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Web",
    isAccessibleForFree: true,
    provider: { "@id": ORGANIZATION_ID },
    description:
      "Browser-based scanner for testing prompts against prompt injection, jailbreak patterns, secret leakage, and PII exposure.",
  },
  breadcrumbList([
    { name: "Home", path: "/" },
    { name: "Prompt Scanner", path: "/scanner" },
  ]),
];

export default function ScannerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={scannerSchema} />
      {children}
    </>
  );
}
