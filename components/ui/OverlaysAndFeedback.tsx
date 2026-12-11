"use client";

import { useEffect, useId, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  MessageSquare,
  Minimize2,
  WifiOff,
  X,
} from "lucide-react";

export function Tooltip({ content, children }: { content: string; children: React.ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-max max-w-xs -translate-x-1/2 rounded-[6px] border border-[var(--border)] bg-[var(--text)] px-2.5 py-1.5 text-xs font-medium text-[var(--bg)] shadow-sm"
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}

export function Popover({
  triggerLabel,
  title,
  children,
}: {
  triggerLabel: string;
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center rounded-[10px] border border-[rgb(var(--hairline-strong))] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]"
      >
        {triggerLabel}
      </button>
      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label={title}
          className="absolute left-0 top-full z-40 mt-2 w-72 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-md"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[var(--text)]">{title}</p>
            <button
              type="button"
              aria-label="Close popover"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="text-sm text-[var(--text-muted)]">{children}</div>
        </div>
      ) : null}
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45" role="presentation" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <h3 className="text-lg font-semibold text-[var(--text)]">{title}</h3>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)]"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 flex-1 overflow-y-auto text-sm text-[var(--text-muted)]">{children}</div>
      </aside>
    </div>
  );
}

export function Banner({
  tone = "info",
  title,
  message,
  action,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  const toneStyles: Record<string, string> = {
    info: "border-[rgb(var(--info-rgb)/0.35)] bg-[rgb(var(--info-rgb)/0.08)]",
    warning: "border-[rgb(var(--warning-rgb)/0.35)] bg-[rgb(var(--warning-rgb)/0.08)]",
    danger: "border-[rgb(var(--danger-rgb)/0.35)] bg-[rgb(var(--danger-rgb)/0.08)]",
    success: "border-[rgb(var(--success-rgb)/0.35)] bg-[rgb(var(--success-rgb)/0.08)]",
  };
  const Icon = tone === "success" ? CheckCircle2 : tone === "danger" ? AlertCircle : Info;

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex flex-wrap items-start justify-between gap-3 rounded-[10px] border px-4 py-3 ${toneStyles[tone]}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--text)]" />
        <div>
          <p className="text-sm font-semibold text-[var(--text)]">{title}</p>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  kind = "empty",
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  kind?: "empty" | "offline" | "error" | "rate-limited";
  actionLabel?: string;
  onAction?: () => void;
}) {
  const Icon = kind === "offline" ? WifiOff : kind === "error" || kind === "rate-limited" ? AlertCircle : Info;
  return (
    <div className="flex flex-col items-start gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--surface-2)] text-[var(--text)]">
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div>
        <h3 className="text-base font-semibold text-[var(--text)]">{title}</h3>
        <p className="mt-1 max-w-lg text-sm text-[var(--text-muted)]">{description}</p>
      </div>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex min-h-11 items-center rounded-[10px] bg-[var(--btn-primary-bg)] px-4 text-sm font-semibold text-[var(--btn-primary-text)] transition-colors duration-150 hover:bg-[var(--btn-primary-hover)]"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function Stepper({
  steps,
  currentStep,
}: {
  steps: Array<{ title: string; detail: string }>;
  currentStep: number;
}) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {steps.map((step, index) => {
        const done = index < currentStep;
        const active = index === currentStep;
        return (
          <li
            key={step.title}
            aria-current={active ? "step" : undefined}
            className={`rounded-[14px] border p-4 ${
              active ? "border-[var(--accent)] bg-[var(--surface)]" : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                  done
                    ? "bg-[var(--accent)] text-white"
                    : active
                      ? "border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                      : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]"
                }`}
              >
                {done ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : index + 1}
              </span>
              <span className="text-sm font-semibold text-[var(--text)]">{step.title}</span>
            </div>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{step.detail}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (next: number) => void;
}) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="inline-flex min-h-11 items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] disabled:opacity-45"
      >
        <ChevronLeft size={15} strokeWidth={1.75} aria-hidden="true" />
        Previous
      </button>
      <span className="px-2 font-mono text-xs text-[var(--text-muted)]">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="inline-flex min-h-11 items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] disabled:opacity-45"
      >
        Next
        <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </nav>
  );
}

export interface SortableColumn<T> {
  key: keyof T & string;
  header: string;
  numeric?: boolean;
}

export function SortableTable<T extends Record<string, string | number>>({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: Array<SortableColumn<T>>;
  rows: T[];
}) {
  const [sortKey, setSortKey] = useState<string>(columns[0]?.key ?? "");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = [...rows].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === "number" && typeof bv === "number") {
      return sortDir === "asc" ? av - bv : bv - av;
    }
    return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="max-h-72 overflow-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]" tabIndex={0}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface-2)]">
          <tr>
            {columns.map((col) => {
              const active = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  className={`px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] ${
                    col.numeric ? "text-right" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className="inline-flex items-center gap-1.5 text-left hover:text-[var(--text)]"
                  >
                    <span>{col.header}</span>
                    {active ? (
                      sortDir === "asc" ? (
                        <ArrowUp size={13} strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <ArrowDown size={13} strokeWidth={1.75} aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown size={13} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {sorted.map((row, idx) => (
            <tr key={idx} className="hover:bg-[var(--surface-2)]/60">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-[var(--text)] ${col.numeric ? "text-right font-mono tabular-nums" : ""}`}
                >
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ToastNotice({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--text)] px-4 py-3 text-sm font-medium text-[var(--bg)] shadow-lg"
    >
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] opacity-80 hover:opacity-100"
      >
        <X size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ChatWidgetShell({ embedded = true }: { embedded?: boolean }) {
  const [minimized, setMinimized] = useState(false);

  return (
    <div
      className={
        embedded
          ? "w-full max-w-sm rounded-[14px] border border-[var(--border)] bg-[var(--surface)] shadow-sm"
          : "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40"
      }
    >
      {minimized ? (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--btn-primary-bg)] px-4 text-sm font-semibold text-[var(--btn-primary-text)] shadow-sm"
        >
          <MessageSquare size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Ask Soter</span>
        </button>
      ) : (
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={15} strokeWidth={1.75} aria-hidden="true" className="text-[var(--accent)]" />
              <span className="text-sm font-semibold text-[var(--text)]">Soter Assistant</span>
            </div>
            <button
              type="button"
              aria-label="Minimize assistant"
              onClick={() => setMinimized(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              <Minimize2 size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="p-4 text-sm text-[var(--text-muted)]">
            Ask about API endpoints, redaction rules, or blind benchmark results. Safe-area aware and keyboard accessible.
          </div>
        </div>
      )}
    </div>
  );
}
