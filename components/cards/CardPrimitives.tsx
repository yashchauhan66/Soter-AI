import React from 'react';

export type BadgeVariant = 'neutral' | 'accent' | 'success';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'border-[var(--ec-border)] bg-[var(--ec-subtle)] text-[var(--ec-text-muted)]',
  accent:
    'border-[var(--ec-accent)]/25 bg-[var(--ec-accent-soft)] text-[var(--ec-accent-soft-text)]',
  success:
    'border-[var(--ec-success-border)] bg-[var(--ec-success-soft)] text-[var(--ec-success)]',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 font-sans text-[12px] font-medium leading-[1.35] ${BADGE_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}

export type CardButtonVariant = 'primary' | 'secondary' | 'tertiary';

export function cardButtonClass(variant: CardButtonVariant = 'primary', extra = ''): string {
  const base =
    'inline-flex items-center justify-center gap-2 font-sans text-[14px] font-medium transition-[background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-card)] disabled:pointer-events-none disabled:opacity-50';

  if (variant === 'primary') {
    return `${base} min-h-[42px] rounded-[8px] bg-[#B23B0B] px-4 py-2 text-white hover:bg-[#9A3412] active:opacity-90 ${extra}`.trim();
  }
  if (variant === 'secondary') {
    return `${base} min-h-[42px] rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-card)] px-4 py-2 text-[var(--ec-text)] hover:border-[var(--ec-border-hover)] hover:bg-[var(--ec-subtle)] active:opacity-90 ${extra}`.trim();
  }
  return `${base} rounded-[6px] px-1 py-0.5 text-[13.5px] text-[var(--ec-text-muted)] underline-offset-4 hover:text-[var(--ec-accent)] hover:underline ${extra}`.trim();
}

export function Card({
  children,
  as = 'div',
  className = '',
  ...rest
}: {
  children: React.ReactNode;
  as?: 'div' | 'article' | 'li' | 'section';
  className?: string;
} & React.HTMLAttributes<HTMLElement>) {
  const Tag = as as React.ElementType;
  return (
    <Tag className={`ec-card min-w-0 p-5 sm:p-6 ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHeader({
  icon,
  title,
  titleAs = 'h3',
  versionBadge,
  statusBadge,
  className = '',
}: {
  icon?: React.ReactNode;
  title: string;
  titleAs?: 'h2' | 'h3';
  versionBadge?: React.ReactNode;
  statusBadge?: React.ReactNode;
  className?: string;
}) {
  const Heading = titleAs;
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`.trim()}>
      <div className="flex min-w-0 items-center gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] text-[var(--ec-text)]"
          >
            {icon}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Heading className="font-sans text-[18px] font-semibold leading-[1.35] tracking-[-0.015em] text-[var(--ec-text)]">
            {title}
          </Heading>
          {versionBadge}
        </div>
      </div>
      {statusBadge ? <div className="shrink-0">{statusBadge}</div> : null}
    </div>
  );
}

export type MetaListItem = {
  label: string;
  value: string;
  mono?: boolean;
};

export function MetaList({
  items,
  className = '',
}: {
  items: MetaListItem[];
  className?: string;
}) {
  return (
    <dl
      className={`flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[8px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-3.5 py-2.5 text-[13px] ${className}`.trim()}
    >
      {items.map((item) => (
        <div key={item.label} className="inline-flex items-baseline gap-1.5">
          <dt className="text-[var(--ec-text-muted)]">{item.label}</dt>
          <dd
            className={`font-medium text-[var(--ec-text)] ${item.mono ? 'font-mono text-[12.5px]' : ''}`.trim()}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}