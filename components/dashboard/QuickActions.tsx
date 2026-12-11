"use client";

import Link from "next/link";
import { ArrowUpRight, Compass, FileText, KeyRound, Play, Plus, Shield } from "lucide-react";

const actions = [
  {
    label: "New project",
    description: "Create an environment & workspace",
    href: "/dashboard/projects/new",
    icon: Plus,
    primary: true,
  },
  {
    label: "Generate API key",
    description: "Issue scoped server credentials",
    href: "/dashboard/api-keys",
    icon: KeyRound,
  },
  {
    label: "Test in playground",
    description: "Run live prompt & injection checks",
    href: "/playground",
    icon: Play,
  },
  {
    label: "Integration wizard",
    description: "SDK & gateway setup snippets",
    href: "/dashboard/integrations",
    icon: FileText,
  },
  {
    label: "Take the tour",
    description: "Interactive console walkthrough",
    href: "/docs/quickstart",
    icon: Compass,
    isTour: true,
  },
  {
    label: "View docs",
    description: "API reference & SDK guides",
    href: "/docs",
    icon: Shield,
  },
];

export function QuickActions() {
  return (
    <section className="card p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--text)]">Quick actions</h2>
        <span className="text-[11px] font-medium text-[var(--text-muted)]">Shortcuts</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {actions.map((action) => {
          const Icon = action.icon;
          const inner = (
            <div className="group flex h-full items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 transition-colors hover:border-[var(--ec-border-hover)] hover:bg-[var(--surface-2)]">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                  action.primary
                    ? "border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] group-hover:text-[var(--text)]"
                }`}
              >
                <Icon size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="truncate text-xs font-semibold text-[var(--text)]">{action.label}</p>
                  <ArrowUpRight
                    size={12}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">{action.description}</p>
              </div>
            </div>
          );

          if (action.isTour) {
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("start-dashboard-tour"));
                }}
                className="text-left"
              >
                {inner}
              </button>
            );
          }

          return (
            <Link key={action.href} href={action.href}>
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
