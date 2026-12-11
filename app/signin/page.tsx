import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { SignInForm } from "@/components/auth/SignInForm";
import { safeCallbackUrl } from "@/lib/auth/callback";
import { isGoogleOAuthConfigured } from "@/lib/auth/google";
import { Logo } from "@/components/layout/Logo";

export const dynamic = "force-dynamic";


export const metadata: Metadata = buildMetadata({
  title: "Sign in",
  description: "Sign in to your SoterAI workspace to manage AI guardrails, policies, and audit logs.",
  path: "/signin",
  noindex: true,
});

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; verified?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id) {
    const existing = await db.user.findUnique({ where: { id: session.user.id }, select: { id: true } });
    if (existing) redirect(session.user.isAdmin ? "/admin" : "/dashboard");
  }
  const params = await searchParams;
  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <main className="flex min-h-[100dvh] w-full items-center justify-center bg-[var(--ec-page)] px-4 py-4 md:h-[100dvh] md:overflow-hidden">
      <div className="w-full max-w-[420px]">
        <div className="rounded-xl border border-[var(--ec-border)] bg-[var(--ec-card)] p-6 shadow-[var(--ec-shadow)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" aria-label="SoterAI home" className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)]">
              <Logo size={26} priority />
            </Link>
            <Link href="/" className="text-xs font-medium text-[var(--ec-text-muted)] hover:text-[var(--ec-text)]">
              Back to site
            </Link>
          </div>

          <div className="mt-5">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ec-text)]">
              Sign in to SoterAI
            </h1>
            <p className="mt-1 text-sm text-[var(--ec-text-muted)]">
              Access your AI security dashboard, guard decisions, and workspace controls.
            </p>
          </div>

          <SignInForm
            callbackUrl={safeCallbackUrl(params.callbackUrl)}
            initialError={params.error}
            initialNotice={params.verified === "1" ? "Email verified successfully. You can sign in now." : undefined}
            googleEnabled={googleEnabled}
          />

          <p className="mt-5 text-center text-sm text-[var(--ec-text-muted)]">
            New to SoterAI?{" "}
            <Link href="/signup" className="font-medium text-[var(--ec-accent)] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
