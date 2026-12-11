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
  className?: string;
  children?: ReactNode;
};

/**
 * One-click native protocol link ("Open in {IDE}"). Renders a real `<a href>`
 * so browsers preview and launch the registered OS protocol handler immediately,
 * plus a gentle inline fallback hint if the editor is not installed.
 */
export function OpenIdeButton({
  ideName,
  href,
  deepLink,
  altDeepLink,
  fallbackCommand,
  className,
  children,
}: OpenIdeButtonProps) {
  const targetUri = href ?? deepLink ?? '#editors';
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
      }
    }, 1600);
  }, [altDeepLink]);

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
      {didNotOpen ? (
        <p className="mt-2 font-mono text-[11px] leading-4 text-[#8A4B1A]" role="status">
          {ideName} didn&apos;t open? Ensure it is installed, or run{' '}
          {fallbackCommand ? (
            <code className="rounded bg-[#F4F4F5] px-1 py-0.5 text-[#09090B]">{fallbackCommand}</code>
          ) : (
            'the CLI install command below'
          )}
          .
        </p>
      ) : null}
    </div>
  );
}
