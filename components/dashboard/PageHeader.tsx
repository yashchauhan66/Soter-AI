import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  status,
  docsHref,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  status?: React.ReactNode;
  docsHref?: string;
  icon?: LucideIcon;
}) {
  return (
    <header className="mb-6 border-b border-[var(--border)] pb-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {Icon && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
                <Icon size={13} aria-hidden="true" />
              </span>
            )}
            <p className="eyebrow">
              {eyebrow}
            </p>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="heading-3 font-display text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[1.75rem]">
              {title}
            </h1>
            {status}
          </div>

          {description && (
            <p className="mt-2 max-w-prose text-sm leading-6 text-[var(--text-muted)]">{description}</p>
          )}

          {docsHref && (
            <Link
              href={docsHref}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              How this works
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          )}
        </div>

        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}

export function SectionHeader({
  title,
  description,
  actions,
  id,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 id={id} className="scroll-mt-24 text-base font-semibold tracking-tight text-[var(--text)]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-prose text-sm leading-6 text-[var(--text-muted)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="surface flex flex-col items-center px-6 py-10 text-center">
      {Icon && (
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
          <Icon size={18} aria-hidden="true" />
        </span>
      )}
      <p className="text-sm font-semibold text-[var(--text)]">{title}</p>
      <p className="mt-1.5 max-w-measure text-xs leading-5 text-[var(--text-muted)]">{description}</p>
      {action && (
        <Link href={action.href} className="button-secondary button-sm mt-4">
          {action.label}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
