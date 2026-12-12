import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Clock3, LifeBuoy, Route } from "lucide-react";
import { loadOnboarding } from "@/lib/onboarding";
import { ACTIVATION_PATHS, nextOnboardingAction } from "@/lib/ux/activationPaths";
import { SdkInstalledButton } from "@/components/dashboard/SdkInstalledButton";
import { PageHeader } from "@/components/dashboard/PageHeader";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const { items, done, total, percent } = await loadOnboarding();
  const nextAction = nextOnboardingAction(items);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Beta onboarding"
        title="Get to first protected value"
        description="Pick the path closest to your job, then follow the checklist. Every step has a clear outcome and a place to continue."
        actions={
          <>
            <Link href="/dashboard/support" className="button-secondary button-sm">
              <LifeBuoy size={15} aria-hidden="true" /> Get help
            </Link>
            <Link href="/dashboard" className="button-ghost button-sm">
              Skip for now <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </>
        }
      />

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4" aria-label="Role-based setup paths">
        {ACTIVATION_PATHS.map((path) => {
          const Icon = path.icon;
          return (
            <Link
              key={path.key}
              href={path.href}
              className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--ec-border-hover)] hover:bg-[var(--surface-2)]"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-[var(--text)]">{path.label}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{path.who}</p>
                </div>
              </div>
              <p className="mt-3 text-xs font-medium text-emerald-500">{path.outcome}</p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="card p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--text-muted)]">Progress</p>
              <p className="text-3xl font-bold text-[var(--text)]">{done} / {total}</p>
            </div>
            <p className="text-3xl font-black text-[var(--accent)]">{percent}%</p>
          </div>
          <div
            className="mt-4 h-3 overflow-hidden rounded-full bg-[var(--surface-2)] border border-[var(--border)]"
            role="progressbar"
            aria-label="Onboarding completion"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={total}
          >
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <aside
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
          aria-label="Next best action"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <Route size={16} className="text-[var(--accent)]" aria-hidden="true" />
            Next best action
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{nextAction?.title ?? "Review your guarded activity"}</p>
          <p className="mt-2 flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Clock3 size={14} aria-hidden="true" /> Usually 2-5 minutes
          </p>
          {nextAction && (
            <Link href={nextAction.href} className="button-primary mt-4 w-full justify-center !py-2 text-sm gap-2">
              Continue <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </aside>
      </section>

      <ol className="space-y-3">
        {items.map((item, index) => (
          <li
            key={item.key}
            className={`rounded-xl border bg-[var(--surface)] p-5 transition-colors hover:border-[var(--ec-border-hover)] ${
              item.done ? "border-emerald-500/30" : "border-[var(--border)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={20} aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 shrink-0 text-[var(--text-muted)] opacity-60" size={20} aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-semibold text-[var(--text)]">{index + 1}. {item.title}</p>
                    <span className={item.done ? "badge-success text-[10px] font-bold uppercase tracking-wider" : "badge-neutral text-[10px] font-bold uppercase tracking-wider"}>
                      {item.done ? "Done" : "Open"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">{item.description}</p>
                </div>
              </div>
              {item.key === "sdk" ? (
                <SdkInstalledButton done={item.done} />
              ) : (
                <Link
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--ec-border-hover)] hover:bg-[var(--bg)]"
                >
                  {item.done ? "Open" : "Start"} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
