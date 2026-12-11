import { ShieldCheck } from "lucide-react";
import { BarList } from "@/components/ui/Chart";

export function RiskChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Top risk types</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">Current billing cycle</p>
        </div>
        <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
          <ShieldCheck size={14} aria-hidden="true" />
        </span>
      </div>
      <BarList
        className="mt-4"
        data={data.map((item) => ({ ...item, label: item.label.replaceAll("_", " ") }))}
        emptyMessage="No material threats recorded this month."
        showShare
      />
    </div>
  );
}
