import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
          <p data-numeric className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
            {value}
          </p>
          {detail && <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">{detail}</p>}
        </div>
        <span className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--text-muted)]">
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
