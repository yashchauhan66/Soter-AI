"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2, UserPlus } from "lucide-react";
import { VerifyEmailOtpForm } from "./VerifyEmailOtpForm";
import { GoogleSignInButton } from "./GoogleSignInButton";

type SignupSuccess = {
  email: string;
  password: string;
  emailSent: boolean;
};

export function SignUpForm({ googleEnabled = false }: { googleEnabled?: boolean } = {}) {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<SignupSuccess | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(null);
    setNotice("");
    try {
      const form = new FormData(event.currentTarget);
      const email = String(form.get("email") ?? "");
      const password = String(form.get("password") ?? "");
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name: form.get("name") || undefined,
          organizationName: form.get("organizationName") || undefined,
          organizationType: form.get("organizationType") || "DIRECT_BUSINESS",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message ?? "Could not sign up.");
        return;
      }
      if (data.verificationRequired) {
        setSuccess({
          email,
          password,
          emailSent: data.emailSent !== false,
        });
        return;
      }
      const signInResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!signInResult || signInResult.error) {
        setNotice("Account created. Please sign in with your new credentials.");
      } else {
        window.location.assign("/dashboard");
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <VerifyEmailOtpForm
        email={success.email}
        initialEmailSent={success.emailSent}
        onSuccess={async () => {
          const result = await signIn("credentials", {
            email: success.email,
            password: success.password,
            redirect: false,
          });
          if (result?.error) {
            window.location.assign("/signin?verified=1");
            return;
          }
          window.location.assign("/dashboard/onboarding");
        }}
      />
    );
  }

  return (
    <div className="mt-4 space-y-3.5">
      <GoogleSignInButton
        callbackUrl="/dashboard"
        googleEnabled={googleEnabled}
        label="Continue with Google"
      />

      <div className="relative flex items-center" role="separator" aria-label="or sign up with email">
        <div className="flex-1 border-t border-[var(--ec-border)]" />
        <span className="px-3 text-xs text-[var(--ec-text-muted)]">or sign up with email</span>
        <div className="flex-1 border-t border-[var(--ec-border)]" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ec-text)]" htmlFor="name">
              Your name
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={120}
              className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
              placeholder="Enter your name"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ec-text)]" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--ec-text)]" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
            placeholder="Minimum 8 characters"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ec-text)]" htmlFor="organizationName">
              Workspace name
            </label>
            <input
              id="organizationName"
              name="organizationName"
              maxLength={120}
              className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
              placeholder="Acme Corp"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ec-text)]" htmlFor="organizationType">
              Workspace type
            </label>
            <select
              id="organizationType"
              name="organizationType"
              defaultValue="DIRECT_BUSINESS"
              className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
            >
              <option value="DIRECT_BUSINESS">Direct business</option>
              <option value="AGENCY">Agency</option>
            </select>
          </div>
        </div>
        <button
          disabled={loading}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ec-accent)] px-4 text-sm font-medium text-[var(--ec-accent-fg)] transition-colors hover:bg-[var(--ec-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-card)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 className="animate-spin" size={16} aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}
          {loading ? "Creating..." : "Create account"}
        </button>
        {notice && (
          <p role="status" className="rounded-lg border border-[var(--ec-verified-border)] bg-[var(--ec-verified-tint)] px-3 py-2 text-xs text-[var(--ec-verified)]">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
