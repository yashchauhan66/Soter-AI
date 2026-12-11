'use client';

import { Check, Copy, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'failed';

export function CopyInstallCommand({ command }: { command: string }) {
  const [state, setState] = useState<CopyState>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState('copied');
    } catch {
      setState('failed');
    }

    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setState('idle'), 2200);
  }, [command]);

  const label = state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy';
  const Icon = state === 'copied' ? Check : state === 'failed' ? TriangleAlert : Copy;

  return (
    <div className="flex min-w-0 items-center overflow-hidden rounded-lg border border-[#27272A] bg-[#09090B]">
      <code
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-3 py-2 font-mono text-[11.5px] text-[#E4E4E7] focus-visible:outline-none"
      >
        {command}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 border-l border-[#27272A] bg-[#111113] px-3 font-mono text-[11px] font-semibold text-[#D4D4D8] transition-colors hover:bg-[#18181B] hover:text-[#FAFAFA]"
        aria-label={`${label} install command`}
        title={`${label} install command`}
      >
        <Icon
          className={
            state === 'copied'
              ? 'h-3.5 w-3.5 text-[#4ADE80]'
              : state === 'failed'
                ? 'h-3.5 w-3.5 text-[#FBBF24]'
                : 'h-3.5 w-3.5 text-[#FB923C]'
          }
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Install command copied to clipboard.' : null}
        {state === 'failed'
          ? 'Could not copy the install command. Select the command manually.'
          : null}
      </span>
    </div>
  );
}
