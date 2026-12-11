import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { VerifyEmailClient } from "@/components/auth/VerifyEmailClient";

export const metadata: Metadata = buildMetadata({
  title: "Verify email",
  description: "Confirm your email address to activate your SoterAI workspace.",
  path: "/verify-email",
  noindex: true,
});

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token = "" } = await searchParams; return <main className="container-page py-20"><VerifyEmailClient token={token} /></main>; }
