"use client";

import { useState } from "react";

interface AuthorizeActionsProps {
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  scope: string;
}

export function AuthorizeActions({
  clientId,
  redirectUri,
  state,
  codeChallenge,
  scope,
}: AuthorizeActionsProps) {
  const [submitting, setSubmitting] = useState<"approve" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDecision(decision: "approve" | "deny") {
    if (submitting) return;
    setSubmitting(decision);
    setError(null);

    try {
      const res = await fetch("/api/oauth/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          decision,
          client_id: clientId,
          redirect_uri: redirectUri,
          state,
          code_challenge: codeChallenge,
          scope,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        redirectUrl?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.redirectUrl) {
        setError(data.message || data.error || `Authorization failed (HTTP ${res.status}).`);
        setSubmitting(null);
        return;
      }

      window.location.assign(data.redirectUrl);
    } catch {
      setError("Network error while authorizing. Please try again.");
      setSubmitting(null);
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-2.5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={submitting !== null}
        onClick={() => handleDecision("approve")}
        className="w-full rounded-full bg-[#B23B0B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993209] disabled:opacity-60"
      >
        {submitting === "approve" ? "Connecting..." : "Approve & Connect"}
      </button>

      <button
        type="button"
        disabled={submitting !== null}
        onClick={() => handleDecision("deny")}
        className="w-full rounded-full border border-[#D4C9B8] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A443D] transition-colors hover:border-[#14110F] hover:text-[#14110F] disabled:opacity-60"
      >
        {submitting === "deny" ? "Cancelling..." : "Cancel"}
      </button>
    </div>
  );
}
