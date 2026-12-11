'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, TriangleAlert } from 'lucide-react';

type CopyState = 'idle' | 'copied' | 'failed';

function middleTruncate(value: string, head = 14, tail = 12): string {
  if (value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export function CopyField({
  value,
  label,
  truncateMiddle = false,
  className = '',
}: {
  value: string;
  label: string;
  truncateMiddle?: boolean;
  className?: string;
}) {
  const [state, setState] = useState<CopyState>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setState('idle'), 2000);
  }, [value]);

  const statusText = state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : 'Copy';
  const Icon = state === 'copied' ? Check : state === 'failed' ? TriangleAlert : Copy;

  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3 py-1.5 ${className}`.trim()}
    >
      {truncateMiddle ? (
        <code
          title={value}
          className="min-w-0 flex-1 font-mono text-[12.5px] leading-5 text-[var(--ec-text)]"
        >
          <span className="block truncate sm:hidden">{middleTruncate(value, 10, 10)}</span>
          <span className="hidden truncate sm:block xl:hidden">{middleTruncate(value, 18, 14)}</span>
          <span className="hidden break-all xl:block">{value}</span>
        </code>
      ) : (
        <code
          title={value}
          tabIndex={0}
          className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12.5px] leading-5 text-[var(--ec-text)] focus-visible:outline-none"
        >
          {value}
        </code>
      )}

      <button
        type="button"
        onClick={handleCopy}
        aria-label={state === 'copied' ? `${label} copied` : `Copy ${label}`}
        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-card)] px-2.5 font-sans text-[12px] font-medium text-[var(--ec-text)] transition-[border-color,background-color,color] duration-150 hover:border-[var(--ec-border-hover)] hover:bg-[var(--ec-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-subtle)] motion-reduce:transition-none"
      >
        <Icon
          size={13}
          aria-hidden="true"
          className={
            state === 'copied'
              ? 'text-[var(--ec-success)]'
              : state === 'failed'
                ? 'text-[var(--ec-accent)]'
                : 'text-[var(--ec-text-muted)]'
          }
        />
        <span>{statusText}</span>
      </button>

      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? `${label} copied to clipboard.` : ''}
        {state === 'failed' ? `Unable to copy ${label}.` : ''}
      </span>
    </div>
  );
}

export type CommandTabItem = {
  id: string;
  label: string;
  command: string;
};

export function CommandTabs({
  tabs,
  ariaLabel,
  className = '',
}: {
  tabs: CommandTabItem[];
  ariaLabel: string;
  className?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const groupId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeTab = tabs[activeIndex] ?? tabs[0];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className={`min-w-0 ${className}`.trim()}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] p-0.5"
      >
        {tabs.map((tab, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`${groupId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${groupId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`rounded-[6px] px-3 py-1 font-sans text-[12.5px] font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--ec-subtle)] motion-reduce:transition-none ${
                selected
                  ? 'bg-[var(--ec-card)] text-[var(--ec-text)] shadow-sm'
                  : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab ? (
        <div
          id={`${groupId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${groupId}-tab-${activeTab.id}`}
          className="mt-2 min-w-0"
        >
          <CopyField value={activeTab.command} label={`${activeTab.label} verify command`} />
        </div>
      ) : null}
    </div>
  );
}

export function ManualStepsDisclosure({
  editorName,
  command,
  fallbackNode,
}: {
  editorName: string;
  command: string;
  fallbackNode: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-[38px] w-full items-center justify-between rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-card)] px-3.5 py-2 font-sans text-[13.5px] font-medium text-[var(--ec-text)] transition-[border-color,background-color] duration-150 hover:border-[var(--ec-border-hover)] hover:bg-[var(--ec-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-card)] motion-reduce:transition-none"
      >
        <span>Manual steps</span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`text-[var(--ec-text-muted)] transition-transform duration-150 motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="mt-3 space-y-2.5 rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] p-3.5 text-[13px] text-[var(--ec-text-muted)]"
      >
        <ol className="list-decimal space-y-2 pl-4">
          <li>Open your terminal with {editorName} CLI available.</li>
          <li>
            Run the install command:
            <div className="mt-1.5">
              <CopyField value={command} label={`${editorName} install command`} />
            </div>
          </li>
          <li>Or install from the {fallbackNode}.</li>
        </ol>
      </div>
    </div>
  );
}