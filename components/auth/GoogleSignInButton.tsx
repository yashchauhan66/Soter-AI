"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  callbackUrl = "/dashboard",
  googleEnabled = false,
  label = "Continue with Google",
}: {
  callbackUrl?: string;
  googleEnabled?: boolean;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function handleGoogleSignIn() {
    setNotice("");
    if (!googleEnabled) {
      setNotice("Google sign-in requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server.");
      return;
    }
    setLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setNotice("Could not start Google sign-in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        data-testid="google-signin-button"
        className="inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-[var(--ec-border)] bg-[var(--ec-card)] px-4 text-sm font-medium text-[var(--ec-text)] transition-colors hover:border-[var(--ec-border-strong)] hover:bg-[var(--ec-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-card)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={16} aria-hidden="true" /> : <GoogleGlyph />}
        <span>{loading ? "Redirecting to Google..." : label}</span>
      </button>
      {notice && (
        <p role="status" className="rounded-lg border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 py-2 text-xs leading-5 text-[var(--ec-text-muted)]">
          {notice}
        </p>
      )}
    </div>
  );
}
