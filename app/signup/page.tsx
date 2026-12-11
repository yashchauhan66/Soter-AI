import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { isGoogleOAuthConfigured } from "@/lib/auth/google";
import { Logo } from "@/components/layout/Logo";

export const dynamic = "force-dynamic";


export const metadata: Metadata = buildMetadata({
  title: "Create account",
  description: "Create a SoterAI account to protect prompts, RAG apps, and AI agents.",
  path: "/signup",
  noindex: true,
});

export default async function SignUpPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");
  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <main className="flex min-h-[100dvh] w-full items-center justify-center bg-[var(--ec-page)] px-4 py-4 md:h-[100dvh] md:overflow-hidden">
      <div className="w-full max-w-[460px]">
        <div className="rounded-xl border border-[var(--ec-border)] bg-[var(--ec-card)] p-6 shadow-[var(--ec-shadow)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" aria-label="SoterAI home" className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)]">
              <Logo size={26} priority />
            </Link>
            <Link href="/" className="text-xs font-medium text-[var(--ec-text-muted)] hover:text-[var(--ec-text)]">
              Back to site
            </Link>
          </div>

          <div className="mt-4">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ec-text)]">
              Create your SoterAI account
            </h1>
            <p className="mt-1 text-sm text-[var(--ec-text-muted)]">
              Set up a workspace with input protection, output inspection, and risk logs.
            </p>
          </div>

          <SignUpForm googleEnabled={googleEnabled} />

          <p className="mt-4 text-center text-sm text-[var(--ec-text-muted)]">
            Already have an account?{" "}
            <Link href="/signin" className="font-medium text-[var(--ec-accent)] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
