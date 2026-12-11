import { AlertTriangle, CheckCircle2, Scissors, ShieldAlert } from "lucide-react";

export type VerdictKind = "allow" | "redact" | "review" | "block";

const VERDICT_META: Record<
  VerdictKind,
  {
    label: string;
    Icon: typeof CheckCircle2;
    classes: string;
  }
> = {
  allow: {
    label: "Allow",
    Icon: CheckCircle2,
    classes: "border-[rgb(var(--sa-allow)/0.35)] bg-[rgb(var(--sa-allow)/0.1)] text-[rgb(var(--sa-allow))]",
  },
  redact: {
    label: "Redact",
    Icon: Scissors,
    classes: "border-[rgb(var(--sa-redact)/0.35)] bg-[rgb(var(--sa-redact)/0.1)] text-[rgb(var(--sa-redact))]",
  },
  review: {
    label: "Review",
    Icon: AlertTriangle,
    classes: "border-[rgb(var(--sa-review)/0.35)] bg-[rgb(var(--sa-review)/0.1)] text-[rgb(var(--sa-review))]",
  },
  block: {
    label: "Block",
    Icon: ShieldAlert,
    classes: "border-[rgb(var(--sa-block)/0.35)] bg-[rgb(var(--sa-block)/0.1)] text-[rgb(var(--sa-block))]",
  },
};

export function VerdictBadge({
  verdict,
  size = "md",
  className = "",
}: {
  verdict: VerdictKind;
  size?: "sm" | "md";
  className?: string;
}) {
  const { label, Icon, classes } = VERDICT_META[verdict];
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px] gap-1" : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-[6px] border font-mono font-semibold uppercase tracking-[0.06em] ${sizeClasses} ${classes} ${className}`}
    >
      <Icon size={size === "sm" ? 12 : 14} strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
