"use client";

import { useState, type ComponentType } from "react";
import { Loader2, MessageSquare, X } from "lucide-react";

export function AiAssistantLoader() {
  const [Loaded, setLoaded] = useState<ComponentType<{ initialOpen?: boolean }> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  async function activate() {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      const assistantExports = await import("./AiAssistant");
      setLoaded(() => assistantExports.AiAssistant);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  if (Loaded) return <Loaded initialOpen />;
  if (dismissed) return null;

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      {error && (
        <p
          role="status"
          className="max-w-64 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 text-xs text-[var(--text)] shadow-sm"
        >
          Assistant could not load. Use the button to try again.
        </p>
      )}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide AI assistant button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] shadow-elevation-1 transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          <X size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={activate}
          disabled={loading}
          aria-busy={loading}
          aria-label={loading ? "Loading AI assistant" : "Open AI assistant"}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--btn-primary-bg)] px-4 text-xs font-semibold text-[var(--btn-primary-text)] shadow-elevation-2 transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={16} strokeWidth={1.75} aria-hidden="true" className="animate-spin" />
          ) : (
            <MessageSquare size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Ask Soter</span>
        </button>
      </div>
    </div>
  );
}
