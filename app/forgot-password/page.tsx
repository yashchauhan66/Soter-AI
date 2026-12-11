import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { ForgotPasswordForm } from "@/components/auth/PasswordResetForms";

export const metadata: Metadata = buildMetadata({
  title: "Reset password",
  description: "Request a password reset link for your SoterAI account.",
  path: "/forgot-password",
  noindex: true,
});

export default function ForgotPasswordPage() { return <main className="container-page py-20"><ForgotPasswordForm /></main>; }
