'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Cookie, X } from 'lucide-react';
import { ANALYTICS_CONSENT_KEY, isAnalyticsAllowed, readAnalyticsPreference, type AnalyticsConsent } from '@/lib/privacy/analytics-consent';

const GoogleAnalytics = dynamic(
  () => import('@next/third-parties/google').then((module) => module.GoogleAnalytics),
  { ssr: false },
);

/**
 * Optional measurement is off before a visitor chooses. This does not alter
 * authentication cookies or product audit records. Reloading is required to stop
 * a tracker that has already executed; do not pretend that removing a script tag
 * unloads its listeners or timers.
 */
const CONSENT_CHANGE = 'soterai:analytics-preference-change';
let trackersEnabledInDocument = false;

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CONSENT_CHANGE, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CONSENT_CHANGE, onChange);
  };
}

function getSnapshot() {
  return typeof window === 'undefined' ? 'unknown' : readAnalyticsPreference(() => window.localStorage.getItem(ANALYTICS_CONSENT_KEY));
}

const getServerSnapshot = () => 'unknown' as const;

export function OptionalAnalytics({ gaId, cloudflareToken, showBanner = true }: { gaId: string; cloudflareToken: string; showBanner?: boolean }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [localChoice, setLocalChoice] = useState<AnalyticsConsent>(null);
  const [writeBlocked, setWriteBlocked] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const trackersEnabled = trackersEnabledInDocument;
  const consent = localChoice ?? (snapshot === 'granted' || snapshot === 'denied' ? snapshot : null);
  const storageBlocked = writeBlocked || snapshot === 'blocked';
  const allowed = isAnalyticsAllowed(consent);
  const reloadNeeded = trackersEnabled && !allowed;

  useEffect(() => {
    if (allowed && (gaId || cloudflareToken)) trackersEnabledInDocument = true;
  }, [allowed, gaId, cloudflareToken]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== ANALYTICS_CONSENT_KEY && event.key !== null) return;
      setLocalChoice(null);
      setWriteBlocked(false);
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function choose(value: Exclude<AnalyticsConsent, null>) {
    setInteracted(true);
    try {
      localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
      setWriteBlocked(false);
      setLocalChoice(snapshot === 'blocked' ? value : null);
      window.dispatchEvent(new Event(CONSENT_CHANGE));
    } catch {
      setWriteBlocked(true);
      setLocalChoice(value);
    }
  }

  // Show automatically on first visit (no saved preference yet) or while actively interacting.
  // Once a choice is saved and the visitor returns on a later page load, stay collapsed to a subtle pill.
  const hasSavedChoice = snapshot === 'granted' || snapshot === 'denied';
  const isReady = snapshot !== 'unknown';
  const showPanel = showBanner && isReady && !dismissed && (!hasSavedChoice || interacted || reloadNeeded);

  return (
    <>
      {showBanner && isReady && (
        showPanel ? (
          <section
            aria-label="Optional analytics preferences"
            className="fixed bottom-4 left-4 right-4 z-[60] max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text-muted)] shadow-xl backdrop-blur-md sm:right-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Cookie size={15} aria-hidden="true" />
                </span>
                <h2 className="text-sm font-semibold text-[var(--text)]">Cookie &amp; analytics preferences</h2>
              </div>
              {(hasSavedChoice || interacted) && (
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  aria-label="Close cookie preferences"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="mt-2.5 text-xs leading-5 text-[var(--text-muted)]">
              Essential cookies keep sign-in and security working. Optional analytics (Google &amp; Cloudflare) stay off unless you allow them.{' '}
              <Link className="font-medium text-[var(--accent)] underline underline-offset-2" href="/privacy">
                Privacy policy
              </Link>
            </p>

            <p role="status" aria-live="polite" className="mt-2 text-xs font-medium text-[var(--text)]">
              {reloadNeeded
                ? 'Reload required to finish turning off already-loaded trackers.'
                : allowed
                  ? 'Optional analytics is on.'
                  : 'Optional analytics is off.'}
            </p>

            {storageBlocked && (
              <p className="mt-2 text-xs text-amber-500">
                Your browser blocked saving this choice. It applies to this page; a previously saved preference may return on your next visit.
              </p>
            )}

            {reloadNeeded && (
              <div className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                <p className="text-xs leading-5 text-[var(--text-muted)]">
                  Save any unsent text before reloading. Already-loaded trackers may continue until then.
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-2 min-h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg)]"
                >
                  Reload to apply
                </button>
              </div>
            )}

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => choose('denied')}
                aria-pressed={consent === 'denied'}
                className="min-h-10 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--ec-border-hover)] hover:bg-[var(--bg)]"
              >
                Keep analytics off
              </button>
              <button
                type="button"
                onClick={() => choose('granted')}
                aria-pressed={allowed}
                className="min-h-10 flex-1 rounded-lg bg-[var(--btn-primary-bg,#B23B0B)] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Allow analytics
              </button>
            </div>
          </section>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDismissed(false);
              setInteracted(true);
            }}
            aria-label="Cookie preferences"
            title="Cookie preferences"
            className="fixed bottom-4 left-4 z-[55] inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3 text-xs font-medium text-[var(--text-muted)] shadow-md backdrop-blur-md transition-colors hover:border-[var(--ec-border-hover)] hover:text-[var(--text)]"
          >
            <Cookie size={13} className="text-[var(--accent)]" aria-hidden="true" />
            <span>Cookies</span>
          </button>
        )
      )}

      {allowed && (
        <>
          {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
          {cloudflareToken ? (
            <Script
              src="https://static.cloudflareinsights.com/beacon.min.js"
              data-cf-beacon={JSON.stringify({ token: cloudflareToken })}
              strategy="afterInteractive"
            />
          ) : null}
        </>
      )}
    </>
  );
}
