import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { ResetPasswordForm } from "@/components/auth/PasswordResetForms";

export const metadata: Metadata = buildMetadata({
  title: "Set new password",
  description: "Choose a new password for your SoterAI account.",
  path: "/reset-password",
  noindex: true,
});

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token = "" } = await searchParams; return <main className="container-page py-20"><ResetPasswordForm token={token} /></main>; }
