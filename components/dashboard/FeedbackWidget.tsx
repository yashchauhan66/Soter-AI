"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send, X } from "lucide-react";

export function FeedbackWidget({ variant = "topbar" }: { variant?: "floating" | "topbar" }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || text.trim().length < 10) return;
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/ops/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "INTEGRATION_HELP",
          priority: "NORMAL",
          subject: "In-app product feedback",
          message: text.trim(),
        }),
      });
      setOk(response.ok);
      if (response.ok) {
        setText("");
        setMessage("Feedback sent to SoterAI support.");
      } else {
        setMessage("Feedback could not be sent.");
      }
    } catch {
      setOk(false);
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isTopbar = variant === "topbar";

  return (
    <div ref={containerRef} className={isTopbar ? "relative" : "fixed bottom-5 right-5 z-50"}>
      <button
        type="button"
        title={open ? "Close feedback" : "Send product feedback"}
        aria-label={open ? "Close feedback" : "Send feedback"}
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          if (open) {
            setMessage("");
            setOk(false);
          }
        }}
        className={
          isTopbar
            ? "inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            : "flex h-11 w-11 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-elevation-2 transition hover:bg-[var(--btn-primary-hover)]"
        }
      >
        {open ? <X size={15} aria-hidden="true" /> : <MessageSquare size={15} aria-hidden="true" />}
        {isTopbar && <span className="hidden xl:inline">Feedback</span>}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className={
            isTopbar
              ? "absolute right-0 top-11 z-overlay w-80 max-w-[calc(100vw-2rem)] rounded-panel border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-elevation-4"
              : "absolute bottom-14 right-0 z-overlay w-80 max-w-[calc(100vw-2.5rem)] rounded-panel border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-elevation-4"
          }
        >
          <div className="mb-3 flex items-center justify-between">
            <label htmlFor="feedback-message" className="text-sm font-semibold text-[var(--text)]">
              Product feedback
            </label>
            <button
              type="button"
              aria-label="Close feedback"
              onClick={() => {
                setOpen(false);
                setMessage("");
                setOk(false);
              }}
              className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <textarea
            id="feedback-message"
            name="message"
            required
            minLength={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-24 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15"
            placeholder="Share feedback or report friction (no raw credentials or secrets)."
          />
          <button
            type="submit"
            disabled={submitting || text.trim().length < 10}
            className="button-primary button-sm mt-3 w-full"
          >
            {submitting ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Send size={14} aria-hidden="true" />}
            {submitting ? "Sending..." : "Send feedback"}
          </button>
          {message && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-2 text-xs font-medium ${ok ? "text-[var(--success)]" : "text-[var(--danger)]"}`}
            >
              {message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
