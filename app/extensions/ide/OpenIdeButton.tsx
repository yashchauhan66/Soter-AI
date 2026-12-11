'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

type OpenIdeButtonProps = {
  ideName: string;
  href?: string;
  deepLink?: string;
  /**
   * Optional secondary protocol (e.g. Windsurf -> Devin). Dispatched via a
   * programmatic anchor click instead of an iframe so it is never blocked by
   * Content-Security-Policy `frame-src`.
   */
  altDeepLink?: string;
  fallbackCommand?: string;
  downloadUrl?: string;
  listingUrl?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * One-click native protocol link ("Open in {IDE}"). Renders a real `<a href>`
 * so browsers preview and launch the registered OS protocol handler immediately.
 * If the editor is not installed (window keeps focus), opens the official IDE
 * install page and shows a direct install CTA + CLI fallback.
 */
function toSafeHttpsUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.startsWith('https://') ? url : undefined;
}

function getProtocolPrefix(uri?: string): string | undefined {
  if (!uri) return undefined;
  const idx = uri.indexOf(':');
  return idx > 0 ? uri.slice(0, idx + 1) : undefined;
}

export function OpenIdeButton({
  ideName,
  href,
  deepLink,
  altDeepLink,
  fallbackCommand,
  downloadUrl,
  listingUrl,
  className,
  children,
}: OpenIdeButtonProps) {
  const targetUri = href ?? deepLink ?? '#editors';
  const safeDownloadUrl = toSafeHttpsUrl(downloadUrl);
  const safeListingUrl = toSafeHttpsUrl(listingUrl);
  const altProtocol = getProtocolPrefix(altDeepLink);
  const showImmediateAlt = Boolean(altDeepLink && altDeepLink.startsWith('antigravity-ide:'));
  const [didNotOpen, setDidNotOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const clear = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setDidNotOpen(false);
    };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => {
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = useCallback(() => {
    setDidNotOpen(false);
    if (altDeepLink) {
      window.setTimeout(() => {
        if (!document.hidden && document.hasFocus()) {
          const anchor = document.createElement('a');
          anchor.href = altDeepLink;
          anchor.style.display = 'none';
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }
      }, 350);
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (!document.hidden && document.hasFocus()) {
        setDidNotOpen(true);
        if (safeDownloadUrl) {
          window.open(safeDownloadUrl, '_blank', 'noopener,noreferrer');
        }
      }
    }, 1500);
  }, [altDeepLink, safeDownloadUrl]);

  return (
    <div className={className?.includes('w-full') ? 'flex w-full flex-col' : 'inline-flex flex-col'}>
      <a
        href={targetUri}
        onClick={handleClick}
        aria-label={`Redirect to ${ideName} to install SoterAI IDE Guard`}
        className={
          className ??
          'mt-4 inline-flex min-h-10 items-center justify-center gap-2 bg-cyan px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan/90'
        }
      >
        {children ?? `Open in ${ideName}`}
      </a>
      {showImmediateAlt && altDeepLink ? (
        <a
          href={altDeepLink}
          className="mt-1.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#09090B] transition hover:border-[#09090B] hover:bg-[#FAFAFA]"
        >
          Open in Antigravity IDE ({altProtocol})
        </a>
      ) : null}
      {didNotOpen ? (
        <div
          className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/90 p-2.5 text-xs leading-relaxed text-[#7A4113]"
          role="status"
        >
          <p className="font-medium">
            {ideName} didn&apos;t open ? install {ideName} first, then retry one-click install.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {altDeepLink && altProtocol ? (
              <a
                href={altDeepLink}
                className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#1E40AF]"
              >
                Try {altProtocol}
              </a>
            ) : null}
            {safeDownloadUrl ? (
              <a
                href={safeDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-[#09090B] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#27272A]"
              >
                Install {ideName} IDE ?
              </a>
            ) : null}
            {safeListingUrl ? (
              <a
                href={safeListingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-1 text-[11px] font-medium text-[#09090B] transition hover:bg-amber-100/60"
              >
                Extension page ?
              </a>
            ) : null}
          </div>
          {fallbackCommand ? (
            <p className="mt-2 font-mono text-[11px] text-[#71717A]">
              Already installed? Run{' '}
              <code className="rounded bg-white px-1 py-0.5 text-[#09090B]">{fallbackCommand}</code>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
