"use client";

import { useState } from "react";
import { getSession, signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { GoogleSignInButton } from "./GoogleSignInButton";

function authErrorMessage(error?: string) {
  if (!error) return "";
  if (error === "CredentialsSignin") return "Email or password is incorrect, or the account email is not verified.";
  if (error === "GoogleEmailUnverified") return "Your Google account email must be verified before signing in.";
  if (error === "GoogleSsoOnly") return "This workspace requires SAML SSO. Please sign in through your identity provider.";
  if (error === "GoogleAuthFailed" || error === "OAuthCallbackError" || error === "OAuthSignin") {
    return "Could not complete Google sign-in. Please try again.";
  }
  return "Could not sign in. Please try again.";
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(email: string, password: string) {
  if (!email) return "Please enter your email address.";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return "Please enter a valid email address.";
  if (!password) return "Please enter your password.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return "";
}

function safeCallbackUrl(value: string) {
  if (!value) return "/dashboard";
  try {
    const decoded = decodeURIComponent(value).trim();
    if (!decoded.startsWith("/") || decoded.startsWith("//")) return "/dashboard";
    if (decoded.includes("\\") || /[\u0000-\u001f]/.test(decoded)) return "/dashboard";
    return decoded;
  } catch {
    return "/dashboard";
  }
}

export function SignInForm({
  callbackUrl,
  initialError,
  initialNotice,
  googleEnabled = false,
}: {
  callbackUrl: string;
  initialError?: string;
  initialNotice?: string;
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState(authErrorMessage(initialError));
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const email = String(form.get("email") ?? "").trim().toLowerCase();
      const password = String(form.get("password") ?? "");
      const validationError = validateCredentials(email, password);
      if (validationError) {
        setError(validationError);
        return;
      }
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!result || result.error) {
        setError(authErrorMessage(result?.error) || "Email or password is incorrect.");
        return;
      }
      const session = await getSession();
      if (session?.user?.isAdmin) {
        router.push("/admin");
        router.refresh();
        return;
      }
      router.push(safeCallbackUrl(callbackUrl));
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      <GoogleSignInButton
        callbackUrl={safeCallbackUrl(callbackUrl)}
        googleEnabled={googleEnabled}
        label="Continue with Google"
      />

      <div className="relative flex items-center" role="separator" aria-label="or continue with email">
        <div className="flex-1 border-t border-[var(--ec-border)]" />
        <span className="px-3 text-xs text-[var(--ec-text-muted)]">or continue with email</span>
        <div className="flex-1 border-t border-[var(--ec-border)]" />
      </div>

      <form onSubmit={submit} className="space-y-3.5">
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
            maxLength={254}
            className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="block text-xs font-medium text-[var(--ec-text)]" htmlFor="password">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[var(--ec-accent)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            maxLength={200}
            className="h-10 w-full rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 text-sm text-[var(--ec-text)] placeholder:text-[var(--ec-text-muted)] focus:border-[var(--ec-accent)] focus:bg-[var(--ec-card)] focus:outline-none focus:ring-2 focus:ring-[var(--ec-accent)]/20"
            placeholder="At least 8 characters"
          />
        </div>
        <button
          disabled={loading}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ec-accent)] px-4 text-sm font-medium text-[var(--ec-accent-fg)] transition-colors hover:bg-[var(--ec-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-card)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 className="animate-spin" size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
          {loading ? "Signing in..." : "Sign in"}
        </button>
        {initialNotice && (
          <p role="status" className="rounded-lg border border-[var(--ec-verified-border)] bg-[var(--ec-verified-tint)] px-3 py-2 text-xs text-[var(--ec-verified)]">
            {initialNotice}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}{" "}
            <Link href="/forgot-password" className="font-medium underline">
              Reset your password
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
