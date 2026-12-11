import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Gauge,
  KeyRound,
  Landmark,
  Lock,
  Play,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { LogsTable } from "@/components/dashboard/LogsTable";
import { PageHeader, SectionHeader } from "@/components/dashboard/PageHeader";
import { PlatformCapabilitiesExplorer } from "@/components/dashboard/PlatformCapabilitiesExplorer";
import { ProjectSwitcher } from "@/components/dashboard/ProjectSwitcher";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RiskChart } from "@/components/dashboard/RiskChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { UsageCard } from "@/components/dashboard/UsageCard";
import { WorkspaceActivationPanel } from "@/components/dashboard/WorkspaceActivationPanel";
import { CompositionBar } from "@/components/ui/Chart";
import { getCurrentProjectById, getCurrentUserProjects } from "@/lib/auth";
import { getTopRiskTypes } from "@/lib/dashboard/metrics";
import { db } from "@/lib/db";
import { guardLogListSelect } from "@/lib/guard/logSelect";
import { loadOnboarding } from "@/lib/onboarding";
import { recordRequestMetric } from "@/lib/ops/monitoring";
import { checkMonthlyLimit } from "@/lib/rateLimit";
import { SITE_URL } from "@/lib/seo/schema";
import { nextOnboardingAction } from "@/lib/ux/activationPaths";

export const dynamic = "force-dynamic";

async function recordDashboardLatency(startedAt: Date) {
  void recordRequestMetric("dashboard_latency_ms", Date.now() - startedAt.getTime());
}

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const startedAt = new Date();
  const params = await searchParams;
  const [project, projects] = await Promise.all([
    getCurrentProjectById(params.project),
    getCurrentUserProjects(),
  ]);

  const onboarding = await loadOnboarding();
  const nextAction = nextOnboardingAction(onboarding.items);
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const usage = await checkMonthlyLimit(project.id, project.plan);

  const [logs, riskData, aggregate, total, blocked, piiRedactions, secrets, apiKeyCount] =
    await Promise.all([
      db.guardLog.findMany({
        where: { projectId: project.id },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: guardLogListSelect,
      }),
      getTopRiskTypes(project.id, monthStart),
      db.guardLog.aggregate({
        where: { projectId: project.id },
        _avg: { riskScore: true },
      }),
      db.guardLog.count({ where: { projectId: project.id } }),
      db.guardLog.count({ where: { projectId: project.id, action: "BLOCK" } }),
      db.guardLog.count({
        where: {
          projectId: project.id,
          action: "ALLOW_WITH_REDACTION",
          OR: [
            { riskTypes: { has: "PII_DETECTED" } },
            { riskTypes: { has: "INDIA_PII_DETECTED" } },
          ],
        },
      }),
      db.guardLog.count({
        where: { projectId: project.id, riskTypes: { has: "SECRET_DETECTED" } },
      }),
      db.apiKey.count({ where: { projectId: project.id } }),
    ]);

  let agentPending = 0;
  let agentBlocked = 0;
  let agentReversible = 0;
  try {
    const [pendingCount, blockedCount2, reversibleCount] = await Promise.all([
      db
        .$queryRawUnsafe<[{ count: bigint }]>(
          `SELECT COUNT(*)::bigint as count FROM "AgentApproval" WHERE "projectId" = $1 AND "status" = 'PENDING'`,
          project.id,
        )
        .then((r) => Number(r[0]?.count ?? 0))
        .catch(() => 0),
      db
        .$queryRawUnsafe<[{ count: bigint }]>(
          `SELECT COUNT(*)::bigint as count FROM "AgentActionLog" WHERE "projectId" = $1 AND "decision" = 'BLOCK'`,
          project.id,
        )
        .then((r) => Number(r[0]?.count ?? 0))
        .catch(() => 0),
      db
        .$queryRawUnsafe<[{ count: bigint }]>(
          `SELECT COUNT(*)::bigint as count FROM "AgentActionLedger" WHERE "projectId" = $1 AND "reversalStatus" IN ('REVERSIBLE', 'COMPENSATING_ACTION')`,
          project.id,
        )
        .then((r) => Number(r[0]?.count ?? 0))
        .catch(() => 0),
    ]);
    agentPending = pendingCount;
    agentBlocked = blockedCount2;
    agentReversible = reversibleCount;
  } catch {
    // Tables may not exist yet
  }

  let govCompliance = 0;
  let govRules = 0;
  let govBlocked = 0;
  let govPending = 0;
  try {
    const orgMembership = await db.organizationMember.findFirst({
      where: { userId: project.userId },
      select: { organizationId: true },
    });
    if (orgMembership) {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const [policy, blockedGov, pendingGov] = await Promise.all([
        db.aiUsageGovernancePolicy.findFirst({
          where: { organizationId: orgMembership.organizationId, enabled: true },
          include: { rules: true },
        }),
        db.aiUsageGovernanceAuditLog.count({
          where: {
            organizationId: orgMembership.organizationId,
            decision: { in: ["BLOCKED", "BLOCK", "DENIED"] },
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        db.aiUsageApprovalRequest
          .count({
            where: {
              organizationId: orgMembership.organizationId,
              status: "PENDING",
            },
          })
          .catch(() => 0),
      ]);
      govRules = policy?.rules?.length ?? 0;
      govBlocked = blockedGov;
      govPending = pendingGov;
      govCompliance = policy ? (policy.enabled ? 78 : 32) : 0;
      if (govRules > 3) govCompliance = Math.min(95, govCompliance + govRules * 3);
    }
  } catch {
    // Organization may not exist yet
  }

  void recordDashboardLatency(startedAt);

  const avgRisk = Math.round(aggregate._avg.riskScore ?? 0);
  const topRiskLabel = riskData[0]?.label.replaceAll("_", " ") ?? "None detected";
  const isProtected = total > 0 || apiKeyCount > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Security command center"
        title="Guard operations"
        description="Real-time telemetry, agent guardrails, and compliance posture for your active project."
        status={
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
              isProtected
                ? "border-[var(--border)] bg-[var(--accent-soft)] text-[var(--success)]"
                : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isProtected ? "bg-[var(--success)]" : "bg-[var(--warning)]"
              }`}
              aria-hidden="true"
            />
            {total > 0 ? "Active telemetry" : apiKeyCount > 0 ? "Ready for traffic" : "Setup required"}
          </span>
        }
        actions={
          <>
            <ProjectSwitcher projects={projects} selectedId={project.id} />
            <Link href="/playground" className="button-secondary button-sm">
              <Play size={13} aria-hidden="true" />
              Playground
            </Link>
            <Link href="/dashboard/api-keys" className="button-primary button-sm">
              <KeyRound size={13} aria-hidden="true" />
              API keys
            </Link>
          </>
        }
      />

      {/* Quota Warning Banner */}
      {usage.exceeded && (
        <div className="danger-card mb-6" role="status">
          Monthly request limit exceeded for plan <strong>{project.plan}</strong>. Guarded API calls are now
          blocked with HTTP 429.{" "}
          <Link className="font-semibold underline" href="/dashboard/billing">
            Upgrade or review usage →
          </Link>
        </div>
      )}
      {!usage.exceeded && usage.warning && (
        <div className="warn-card mb-6" role="status">
          You have used over 80% of the {project.plan} monthly quota.{" "}
          <Link className="font-semibold underline" href="/dashboard/billing">
            Plan &amp; usage →
          </Link>
        </div>
      )}

      {/* Unified Activation Panel */}
      <WorkspaceActivationPanel
        hasApiKey={apiKeyCount > 0}
        hasActivity={total > 0}
        apiBaseUrl={SITE_URL}
        completed={onboarding.done}
        total={onboarding.total}
        nextAction={nextAction ? { title: nextAction.title, href: nextAction.href } : null}
      />

      {/* Executive Security Posture Row */}
      <section aria-label="Security posture summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Guarded requests (total)"
          value={total.toLocaleString("en-IN")}
          detail={`${usage.used.toLocaleString("en-IN")} / ${usage.limit.toLocaleString("en-IN")} this month · ${project.plan}`}
          icon={Activity}
        />
        <StatCard
          label="Blocked threats"
          value={blocked.toLocaleString("en-IN")}
          detail={`${agentBlocked} agent actions blocked`}
          icon={ShieldOff}
        />
        <StatCard
          label="PII & secrets redacted"
          value={(piiRedactions + secrets).toLocaleString("en-IN")}
          detail={`${piiRedactions} PII · ${secrets} credential leaks prevented`}
          icon={Lock}
        />
        <StatCard
          label="Average risk score"
          value={`${avgRisk} / 100`}
          detail={`Top vector: ${topRiskLabel}`}
          icon={ShieldAlert}
        />
      </section>

      {/* Core Platform Control Planes */}
      <section aria-label="Core control planes" className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* AI Agent Control */}
        <div className="card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Gauge size={17} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text)]">AI Agent Control</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Runtime firewall, escrow approvals, and rollback ledger
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/agent-control"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Open
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Pending approvals</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--text)]">
                  {agentPending}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Blocked actions</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--danger)]">
                  {agentBlocked}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Reversible ledger</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--accent)]">
                  {agentReversible}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {[
              { label: "Agent firewall", href: "/dashboard/agent-firewall" },
              { label: "Transaction escrow", href: "/dashboard/escrow" },
              { label: "Dry-run sandbox", href: "/dashboard/dry-run" },
              { label: "Agent passports", href: "/dashboard/agent-passports" },
            ].map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--ec-border-hover)] hover:text-[var(--text)]"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        {/* AI Usage Governance */}
        <div className="card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Landmark size={17} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text)]">AI Usage Governance</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Organization policy, provider rules, and DLP compliance
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/usage-governance"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Open
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Compliance score</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--success)]">
                  {govCompliance}%
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Policy blocks (30d)</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--text)]">
                  {govBlocked}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[var(--text-muted)]">Pending exceptions</dt>
                <dd data-numeric className="mt-1 text-lg font-semibold text-[var(--warning)]">
                  {govPending}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {[
              { label: "Policy config", href: "/dashboard/usage-governance/policy" },
              { label: "Provider rules", href: "/dashboard/usage-governance/providers" },
              { label: "Data classification", href: "/dashboard/usage-governance/data-classification" },
              { label: "Audit trail", href: "/dashboard/usage-governance/audit" },
            ].map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--ec-border-hover)] hover:text-[var(--text)]"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Telemetry & Operations Workspace */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="recent-activity-heading" className="min-w-0">
          <SectionHeader
            id="recent-activity-heading"
            title="Recent guard activity"
            description="Latest input and output inspections recorded for this project."
            actions={
              <Link
                href={`/dashboard/logs?project=${project.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Full audit log
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            }
          />

          {total > 0 && (
            <div className="card mb-4 p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text)]">Decision breakdown</p>
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <ShieldCheck size={12} aria-hidden="true" />
                  {total.toLocaleString("en-IN")} total
                </span>
              </div>
              <CompositionBar
                label="Guard decisions"
                segments={[
                  { label: "Blocked", value: blocked, tone: "danger" },
                  { label: "Redacted", value: piiRedactions, tone: "warning" },
                  {
                    label: "Allowed",
                    value: Math.max(0, total - blocked - piiRedactions),
                    tone: "brand",
                  },
                ]}
              />
            </div>
          )}

          <LogsTable logs={logs} />
        </section>

        <aside aria-label="Project quota and controls" className="space-y-4">
          <UsageCard
            plan={project.plan}
            used={usage.used}
            limit={usage.limit}
            warning={usage.warning}
            exceeded={usage.exceeded}
          />
          <RiskChart data={riskData} />
          <QuickActions />
        </aside>
      </div>

      {/* Interactive Tabbed Platform Capabilities Explorer */}
      <PlatformCapabilitiesExplorer />
    </div>
  );
}
