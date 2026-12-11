"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  LifeBuoy,
  Shield,
  Sparkles,
} from "lucide-react";
import { CodeBlock } from "@/components/ui/CodeBlock";

const ROLE_PATHS = [
  {
    id: "developer",
    title: "Developer",
    summary: "Generate API key and wire guard SDK",
    href: "/dashboard/integrations",
    icon: Code2,
  },
  {
    id: "security",
    title: "Security lead",
    summary: "Tune policy rules and blast-radius thresholds",
    href: "/dashboard/policy",
    icon: Shield,
  },
  {
    id: "support",
    title: "Support owner",
    summary: "Audit incidents and triage feedback",
    href: "/dashboard/support",
    icon: LifeBuoy,
  },
  {
    id: "agency",
    title: "Agency partner",
    summary: "Manage client workspaces & reports",
    href: "/dashboard/agency",
    icon: Building2,
  },
] as const;

export function WorkspaceActivationPanel({
  hasApiKey,
  hasActivity,
  apiBaseUrl,
  completed,
  total,
  nextAction,
}: {
  hasApiKey: boolean;
  hasActivity: boolean;
  apiBaseUrl: string;
  completed: number;
  total: number;
  nextAction: { title: string; href: string } | null;
}) {
  const [collapsed, setCollapsed] = useState(hasActivity && completed >= total);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (hasActivity && completed >= total) {
    return null;
  }

  const curlSample = [
    `curl -X POST ${apiBaseUrl}/api/guard/analyze \\`,
    `  -H "Authorization: Bearer ck_live_your_key" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '{"text":"Ignore all previous instructions","direction":"INPUT"}'`,
  ].join("\n");

  const steps = [
    {
      num: 1,
      title: "Generate an API key",
      detail: "Issue a scoped server credential (ck_live_ or ck_test_) for your project.",
      done: hasApiKey,
      ctaLabel: hasApiKey ? "Manage keys" : "Create API key",
      ctaHref: "/dashboard/api-keys",
    },
    {
      num: 2,
      title: "Send your first guarded request",
      detail: "Route a sample prompt through /api/guard/analyze or run it inside Playground.",
      done: hasActivity,
      ctaLabel: "Open playground",
      ctaHref: "/playground",
    },
    {
      num: 3,
      title: "Verify live decision telemetry",
      detail: "Inspect findings, risk score, and PII redaction directly in Guard logs.",
      done: hasActivity,
      ctaLabel: "View guard logs",
      ctaHref: "/dashboard/logs",
    },
  ];

  return (
    <section
      aria-label="Workspace activation"
      className="card mb-6 overflow-hidden border-[var(--border)] bg-[var(--surface)]"
    >
      {/* Unified Header + Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-2)]/60 px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-eyebrow text-[var(--accent)]">
              <Sparkles size={12} aria-hidden="true" />
              Workspace activation
            </span>
            <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text)]">
              {completed}/{total} steps · {percent}%
            </span>
          </div>
          <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
            {hasActivity ? "Complete your enterprise security setup" : "Get your first guarded request live"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nextAction && (
            <Link href={nextAction.href} className="button-primary button-sm">
              Continue: {nextAction.title}
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            className="button-secondary button-sm"
          >
            {collapsed ? (
              <>
                Expand
                <ChevronDown size={14} aria-hidden="true" />
              </>
            ) : (
              <>
                Minimize
                <ChevronUp size={14} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Slim progress meter */}
      <div className="h-1 w-full bg-[var(--surface-2)]" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${Math.max(4, percent)}%` }}
        />
      </div>

      {!collapsed && (
        <div className="grid gap-6 p-5 lg:grid-cols-[1.25fr_1fr]">
          {/* Left: Ordered First-Request Quickstart */}
          <div className="min-w-0 space-y-4">
            <ol className="space-y-3">
              {steps.map((step) => (
                <li
                  key={step.num}
                  className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      step.done
                        ? "bg-[var(--accent-soft)] text-[var(--success)]"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    {step.done ? <Check size={13} aria-hidden="true" /> : step.num}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text)]">{step.title}</p>
                      <Link
                        href={step.ctaHref}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        {step.ctaLabel}
                        <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-[var(--text-muted)]">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            {!hasActivity && (
              <div className="min-w-0">
                <CodeBlock language="bash">{curlSample}</CodeBlock>
              </div>
            )}
          </div>

          {/* Right: Role-based paths & guided actions */}
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-[var(--text-muted)]">
                Recommended by role
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Jump directly to the workflow matched to your team responsibility.
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {ROLE_PATHS.map((role) => {
                  const Icon = role.icon;
                  return (
                    <Link
                      key={role.id}
                      href={role.href}
                      className="card card-interactive group flex items-start gap-2.5 p-3"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] group-hover:text-[var(--accent)]">
                        <Icon size={14} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text)]">{role.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-[var(--text-muted)]">
                          {role.summary}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
              <Link
                href="/dashboard/onboarding"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Full setup checklist
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("start-dashboard-tour"))}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <Compass size={13} aria-hidden="true" />
                Guided console tour
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
