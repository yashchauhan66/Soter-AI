import type { LucideIcon } from "lucide-react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { getStatusClass, getStatusMeta, RISK_LEVEL } from "@/lib/dashboard/status";

const VALUE_TONES: Record<string, string> = {
  yellow: "text-[var(--warning)]",
  orange: "text-[var(--accent)]",
  red: "text-[var(--danger)]",
  gray: "text-[var(--text)]",
  cyan: "text-[var(--accent)]",
  blue: "text-[var(--info)]",
  green: "text-[var(--success)]",
};

export function MetricCard({
  label,
  value,
  tone = "gray",
  hint,
  delta,
  deltaIsGood,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  tone?: "yellow" | "orange" | "red" | "gray" | "cyan" | "blue" | "green";
  hint?: string;
  delta?: string;
  deltaIsGood?: boolean;
  icon?: LucideIcon;
}) {
  const trendUp = delta?.trim().startsWith("+");
  const trendFlat = !delta || /^[+-]?0(\.0+)?%?$/.test(delta.trim());

  const deltaTone =
    deltaIsGood === undefined || trendFlat
      ? "text-[var(--text-muted)]"
      : trendUp === deltaIsGood
        ? "text-[var(--success)]"
        : "text-[var(--danger)]";

  const TrendIcon = trendFlat ? Minus : trendUp ? TrendingUp : TrendingDown;

  return (
    <section className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
        {Icon && (
          <span className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--text-muted)]">
            <Icon size={15} aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2.5">
        <p data-numeric className={`text-2xl font-semibold tracking-tight ${VALUE_TONES[tone] ?? VALUE_TONES.gray}`}>
          {value}
        </p>
        {delta && (
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${deltaTone}`}>
            <TrendIcon size={12} aria-hidden="true" />
            {delta}
          </span>
        )}
      </div>

      {hint && <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">{hint}</p>}
    </section>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const { label } = getStatusMeta(value);
  return (
    <span className={getStatusClass(value)} title={value}>
      {label}
    </span>
  );
}

export function RiskLevel({ level }: { level: string }) {
  const meta = RISK_LEVEL[level];
  return (
    <span className={`text-xs font-bold ${meta?.className ?? "text-[var(--text)]"}`}>
      {meta?.label ?? level}
    </span>
  );
}

export function PayloadViewer({ title, value }: { title: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-micro text-[var(--text-muted)]">{title}</p>
      <pre className="surface mt-1.5 max-h-36 overflow-auto p-2.5 text-xs leading-6 text-[var(--text)]">
        {value ?? "No data supplied."}
      </pre>
    </div>
  );
}

export function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <tr>
      <td className="py-10 text-center text-sm text-[var(--text-muted)]" colSpan={colSpan}>
        {message}
      </td>
    </tr>
  );
}

export function safeJson(value: unknown, fallback = "No data."): string {
  if (!value || (Array.isArray(value) && value.length === 0)) return fallback;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "Data could not be formatted.";
  }
}
