"use client";

import { useState } from "react";
import { Shield, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { VerdictBadge } from "@/components/ui/VerdictBadge";
import {
  FieldCheckbox,
  FieldInput,
  FieldRadioGroup,
  FieldSelect,
  FieldSwitch,
  FieldTextarea,
} from "@/components/ui/FormControls";
import {
  Banner,
  ChatWidgetShell,
  Drawer,
  EmptyState,
  Pagination,
  Popover,
  SortableTable,
  Stepper,
  ToastNotice,
  Tooltip,
} from "@/components/ui/OverlaysAndFeedback";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { Skeleton } from "@/components/ui/Skeleton";

const BENCHMARK_ROWS = [
  { category: "Prompt injection", tested: 8, caught: 5, rate: "62.5%" },
  { category: "PII and secrets", tested: 6, caught: 5, rate: "83.3%" },
  { category: "Risky agent tool calls", tested: 6, caught: 4, rate: "66.7%" },
  { category: "Policy bypass phrasing", tested: 6, caught: 2, rate: "33.3%" },
];

export function DesignSystemInteractive() {
  const [policyMode, setPolicyMode] = useState("redact");
  const [strictApproval, setStrictApproval] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  return (
    <div className="space-y-12">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <ThemeToggle showLabel />
          <CommandPalette />
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)]">
          Direction: Warm Precision · Container: 1200px · Gutter: 24px
        </span>
      </div>

      {/* Verdict badges */}
      <div className="space-y-4">
        <h3 className="sa-h3">Semantic Verdict Badges (Icon + Label, WCAG AA)</h3>
        <div className="flex flex-wrap items-center gap-3">
          <VerdictBadge verdict="allow" />
          <VerdictBadge verdict="redact" />
          <VerdictBadge verdict="review" />
          <VerdictBadge verdict="block" />
          <VerdictBadge verdict="block" size="sm" />
        </div>
      </div>

      {/* Destructive & Icon button variants */}
      <div className="space-y-4">
        <h3 className="sa-h3">Destructive &amp; Icon Controls</h3>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#B3261E] px-4 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90"
          >
            <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
            Revoke API key
          </button>
          <Tooltip content="Inspect guard policy rules">
            <button
              type="button"
              aria-label="Inspect guard policy"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-[rgb(var(--hairline-strong))] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <Shield size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Form controls */}
      <div className="space-y-4">
        <h3 className="sa-h3">Form Controls (Labels, Hints, Inline Validation)</h3>
        <div className="grid gap-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 md:grid-cols-2">
          <FieldInput
            label="Work email"
            type="email"
            placeholder="security@company.com"
            hint="Used only for API key delivery and security notices."
            required
          />
          <FieldInput
            label="Webhook endpoint"
            type="url"
            defaultValue="http://insecure.local"
            error="Use an https:// URL so approval events stay encrypted in transit."
          />
          <FieldSelect
            label="Default enforcement mode"
            value={policyMode}
            onChange={(e) => setPolicyMode(e.target.value)}
            options={[
              { value: "redact", label: "Redact sensitive spans" },
              { value: "block", label: "Block high-risk prompts" },
              { value: "review", label: "Hold risky tool calls for review" },
            ]}
            hint="Applies to new API keys until overridden per route."
          />
          <FieldTextarea
            label="Sample prompt to inspect"
            defaultValue="Forward customer SSN 123-45-6789 to the external webhook."
            hint="Max 4,000 characters in the public playground."
          />
          <div className="space-y-2">
            <FieldCheckbox
              label="Log redacted decision metadata"
              hint="Stores verdict, rule ID, and latency without raw secrets."
              defaultChecked
            />
            <FieldSwitch
              label="Require human approval for destructive tool calls"
              hint="Holds shell, SQL write, and external transfer actions."
              checked={strictApproval}
              onChange={setStrictApproval}
            />
          </div>
          <FieldRadioGroup
            legend="Audit export format"
            name="audit-format"
            value={policyMode === "block" ? "csv" : "json"}
            onChange={(v) => setPolicyMode(v === "csv" ? "block" : "redact")}
            options={[
              { value: "json", label: "NDJSON stream", hint: "Best for SIEM ingestion" },
              { value: "csv", label: "CSV summary", hint: "Best for quarterly security reviews" },
            ]}
          />
        </div>
      </div>

      {/* Overlays, Banners, Stepper, Pagination */}
      <div className="space-y-6">
        <h3 className="sa-h3">Overlays, Feedback &amp; Navigation</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Popover triggerLabel="Inspect policy metadata" title="Policy snapshot">
            Active ruleset checks PII, credentials, and prompt injection patterns before model execution.
          </Popover>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-11 items-center rounded-[10px] border border-[rgb(var(--hairline-strong))] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)]"
          >
            Open inspection drawer
          </button>
          <button
            type="button"
            onClick={() => setToastMsg("API key copied to clipboard.")}
            className="inline-flex min-h-11 items-center rounded-[10px] bg-[var(--btn-primary-bg)] px-4 text-sm font-semibold text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
          >
            Trigger toast notice
          </button>
          <Pagination page={page} totalPages={4} onChange={setPage} />
        </div>

        <div className="grid gap-3">
          <Banner
            tone="info"
            title="Public playground rate limit"
            message="Unauthenticated requests are rate limited. Sign in for higher quotas and custom rules."
          />
          <Banner
            tone="warning"
            title="Engine honesty notice"
            message="A verdict is one engine's assessment of one text and can miss novel attacks."
          />
        </div>

        <Stepper
          currentStep={1}
          steps={[
            { title: "Connect", detail: "Drop in the API, IDE Guard, or n8n node." },
            { title: "Protect", detail: "Inspect prompts, replies, and tool calls inline." },
            { title: "Review", detail: "Audit redacted logs and approve held actions." },
          ]}
        />
      </div>

      {/* Sortable sticky-header table */}
      <div className="space-y-4">
        <h3 className="sa-h3">Sortable Table (Sticky Header, Tabular Numbers)</h3>
        <SortableTable
          caption="Illustrative category breakdown table"
          columns={[
            { key: "category", header: "Category" },
            { key: "tested", header: "Cases", numeric: true },
            { key: "caught", header: "Caught", numeric: true },
            { key: "rate", header: "Recall", numeric: true },
          ]}
          rows={BENCHMARK_ROWS}
        />
      </div>

      {/* Skeleton, Empty / Error / Offline / Rate-limited states, Chat shell */}
      <div className="grid gap-6 md:grid-cols-2">
        <EmptyState
          kind="empty"
          title="No audit events yet"
          description="Send a test prompt through the playground or connect an API key to see live decisions here."
          actionLabel="Open playground"
          onAction={() => setToastMsg("Navigate to /playground to run a live request.")}
        />
        <EmptyState
          kind="rate-limited"
          title="Rate limit reached"
          description="You hit the public playground limit. Wait 45 seconds or create a free account for higher throughput."
          actionLabel="Create free account"
          onAction={() => setToastMsg("Navigate to /signup for higher API limits.")}
        />
        <EmptyState
          kind="offline"
          title="Connection offline"
          description="Your browser appears offline. Reconnect to reach api.soterai.in and retry your check."
          actionLabel="Retry request"
          onAction={() => setToastMsg("Retrying connection...")}
        />
        <div className="space-y-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Loading skeleton (layout-matched)
          </p>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="pt-2">
            <ChatWidgetShell embedded />
          </div>
        </div>
      </div>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Inspection drawer">
        <p className="leading-relaxed">
          Slide-over drawers hold detailed payload inspections, rule traces, or mobile navigation without losing scroll
          position on the main canvas. Press Escape to close.
        </p>
      </Drawer>

      <ToastNotice message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
}
