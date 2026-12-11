import Link from "next/link";
import { ArrowRight, Gauge } from "lucide-react";

interface Props {
  plan: string;
  used: number;
  limit: number;
  warning?: boolean;
  exceeded?: boolean;
}

export function UsageCard({ plan, used, limit, warning, exceeded }: Props) {
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0;
  const pct = Math.round(ratio * 100);
  const tone = exceeded
    ? "bg-[var(--danger)]"
    : warning
      ? "bg-[var(--warning)]"
      : "bg-[var(--accent)]";

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
            <Gauge size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--text)]">Monthly quota</p>
            <p className="text-[11px] text-[var(--text-muted)]">Guarded API volume</p>
          </div>
        </div>
        <span className="badge-neutral uppercase">{plan}</span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <p data-numeric className="text-2xl font-semibold tracking-tight text-[var(--text)]">
          {used.toLocaleString("en-IN")}
          <span className="text-xs font-normal text-[var(--text-muted)]">
            {" "}/ {limit.toLocaleString("en-IN")}
          </span>
        </p>
        <span data-numeric className="text-xs font-semibold text-[var(--text-muted)]">
          {pct}%
        </span>
      </div>

      <div
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]"
        role="progressbar"
        aria-label="Monthly request quota"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p
          className={`text-xs ${
            exceeded
              ? "font-medium text-[var(--danger)]"
              : warning
                ? "font-medium text-[var(--warning)]"
                : "text-[var(--text-muted)]"
          }`}
        >
          {exceeded
            ? "Monthly limit exceeded."
            : warning
              ? "Over 80% quota used."
              : "Healthy headroom."}
        </p>
        <Link
          href="/dashboard/billing"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          Manage
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
