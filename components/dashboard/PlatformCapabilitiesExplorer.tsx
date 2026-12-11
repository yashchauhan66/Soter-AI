"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Box,
  Building2,
  CodeXml,
  CreditCard,
  Crosshair,
  DatabaseZap,
  Download,
  Eye,
  EyeOff,
  FileBarChart,
  FileSearch,
  Fingerprint,
  FolderKanban,
  Gauge,
  Handshake,
  KeyRound,
  Landmark,
  ListChecks,
  Milestone,
  Network,
  Puzzle,
  Radio,
  ScrollText,
  Search,
  Settings,
  ShieldAlert,
  ShieldClose,
  ShieldHalf,
  Siren,
  SlidersHorizontal,
  Swords,
  TrendingUp,
  VenetianMask,
  Wallet,
  Webhook,
  Wifi,
  X,
} from "lucide-react";

type CapabilityCategory =
  | "Agent Control"
  | "Usage Governance"
  | "Security Tools"
  | "Compliance"
  | "Manage";

interface CapabilityCard {
  label: string;
  href: string;
  summary: string;
  category: CapabilityCategory;
  featured?: boolean;
  icon: typeof Gauge;
}

const CAPABILITIES: CapabilityCard[] = [
  // Agent Control
  {
    label: "AI Agent Control",
    href: "/dashboard/agent-control",
    summary: "Approve, isolate, and roll back autonomous agent tool calls.",
    category: "Agent Control",
    featured: true,
    icon: Gauge,
  },
  {
    label: "Agent firewall",
    href: "/dashboard/agent-firewall",
    summary: "Enforce action budgets, velocity caps, and runtime rules.",
    category: "Agent Control",
    featured: true,
    icon: ShieldAlert,
  },
  {
    label: "Transaction escrow",
    href: "/dashboard/escrow",
    summary: "Hold high-risk operations in escrow pending human review.",
    category: "Agent Control",
    icon: ShieldHalf,
  },
  {
    label: "Agent passports",
    href: "/dashboard/agent-passports",
    summary: "Signed capability badges and scoped runtime attestation.",
    category: "Agent Control",
    icon: VenetianMask,
  },
  {
    label: "Identity fabric",
    href: "/dashboard/identity-fabric",
    summary: "Per-agent identity credentials, delegation, and revocation.",
    category: "Agent Control",
    icon: Fingerprint,
  },
  {
    label: "Intent guard",
    href: "/dashboard/intent-guard",
    summary: "Detect goal hijacking and out-of-scope instruction drift.",
    category: "Agent Control",
    icon: Crosshair,
  },
  {
    label: "Tool chain firewall",
    href: "/dashboard/tool-chain",
    summary: "Block dangerous multi-step tool combinations.",
    category: "Agent Control",
    icon: Swords,
  },
  {
    label: "Dry-run sandbox",
    href: "/dashboard/dry-run",
    summary: "Simulate destructive tool calls in isolation before execution.",
    category: "Agent Control",
    icon: Box,
  },
  {
    label: "Context lineage",
    href: "/dashboard/lineage",
    summary: "Track provenance from prompt to tool arguments and outputs.",
    category: "Agent Control",
    icon: Network,
  },
  {
    label: "Blast radius",
    href: "/dashboard/blast-radius",
    summary: "Quantify worst-case impact and set containment boundaries.",
    category: "Agent Control",
    icon: Radio,
  },
  {
    label: "Memory firewall",
    href: "/dashboard/memory-firewall",
    summary: "Prevent persistent memory poisoning across agent sessions.",
    category: "Agent Control",
    icon: ShieldClose,
  },
  {
    label: "MCP drift monitor",
    href: "/dashboard/mcp-drift",
    summary: "Alert when Model Context Protocol tool schemas shift.",
    category: "Agent Control",
    icon: Milestone,
  },
  {
    label: "Legal boundary",
    href: "/dashboard/legal-boundary",
    summary: "Block disallowed advice, guarantees, and compliance breaches.",
    category: "Agent Control",
    icon: Siren,
  },

  // Usage Governance
  {
    label: "AI Usage Governance",
    href: "/dashboard/usage-governance",
    summary: "Monitor and govern employee AI usage across departments.",
    category: "Usage Governance",
    featured: true,
    icon: Landmark,
  },
  {
    label: "Policy config",
    href: "/dashboard/usage-governance/policy",
    summary: "Default enforcement actions and DLP redaction rules.",
    category: "Usage Governance",
    icon: SlidersHorizontal,
  },
  {
    label: "Provider rules",
    href: "/dashboard/usage-governance/providers",
    summary: "Allowlist or restrict external LLM providers and endpoints.",
    category: "Usage Governance",
    icon: ShieldAlert,
  },
  {
    label: "Department rules",
    href: "/dashboard/usage-governance/departments",
    summary: "Tailor AI guardrails by team, role, and sensitivity tier.",
    category: "Usage Governance",
    icon: Building2,
  },
  {
    label: "Data classification",
    href: "/dashboard/usage-governance/data-classification",
    summary: "Classify PII, IP, financial, and regulated tokens.",
    category: "Usage Governance",
    icon: ListChecks,
  },
  {
    label: "Approval requests",
    href: "/dashboard/usage-governance/approvals",
    summary: "Review exception and elevated access requests.",
    category: "Usage Governance",
    icon: Eye,
  },
  {
    label: "Employee monitoring",
    href: "/dashboard/usage-governance/monitoring",
    summary: "Track prompt risk posture and policy alerts by cohort.",
    category: "Usage Governance",
    icon: Activity,
  },
  {
    label: "Governance audit trail",
    href: "/dashboard/usage-governance/audit",
    summary: "Immutable log of policy changes and approval decisions.",
    category: "Usage Governance",
    icon: ScrollText,
  },

  // Security Tools
  {
    label: "AI Code Review",
    href: "/dashboard/code-security",
    summary: "Scan PRs and AI-generated code for vulnerabilities.",
    category: "Security Tools",
    featured: true,
    icon: CodeXml,
  },
  {
    label: "RAG security",
    href: "/dashboard/rag",
    summary: "Protect vector stores and retrieval chunks from injection.",
    category: "Security Tools",
    featured: true,
    icon: DatabaseZap,
  },
  {
    label: "Red team lab",
    href: "/dashboard/redteam/lab",
    summary: "Run adversarial jailbreak and prompt-extraction probes.",
    category: "Security Tools",
    featured: true,
    icon: Swords,
  },
  {
    label: "Shadow AI discovery",
    href: "/dashboard/shadow-ai",
    summary: "Inventory unapproved AI endpoints across your org.",
    category: "Security Tools",
    icon: EyeOff,
  },
  {
    label: "Model scanner",
    href: "/dashboard/security/model-scan",
    summary: "Inspect checkpoints and artifact hashes before deployment.",
    category: "Security Tools",
    icon: FileSearch,
  },
  {
    label: "Cost firewall",
    href: "/dashboard/cost-firewall",
    summary: "Cap runaway token loops and anomalous spend spikes.",
    category: "Security Tools",
    icon: Wallet,
  },
  {
    label: "Credential vault",
    href: "/dashboard/credentials",
    summary: "Broker short-lived tool credentials safely for agents.",
    category: "Security Tools",
    icon: KeyRound,
  },
  {
    label: "Semantic egress",
    href: "/dashboard/semantic-egress",
    summary: "Detect paraphrased confidential data leaving prompts.",
    category: "Security Tools",
    icon: Wifi,
  },
  {
    label: "Browser Extension",
    href: "/dashboard/browser-extension",
    summary: "Protect ChatGPT, Claude, and Gemini in employee browsers.",
    category: "Security Tools",
    icon: Puzzle,
  },
  {
    label: "Forensics",
    href: "/dashboard/forensics",
    summary: "Reconstruct incident timelines across prompts and tool calls.",
    category: "Security Tools",
    icon: Search,
  },
  {
    label: "SLM evaluations",
    href: "/dashboard/evaluations",
    summary: "Benchmark detector precision, recall, and latency.",
    category: "Security Tools",
    icon: TrendingUp,
  },

  // Compliance
  {
    label: "Evidence vault",
    href: "/dashboard/evidence-vault",
    summary: "Signed evidence packages for SOC 2, ISO 42001, and audits.",
    category: "Compliance",
    featured: true,
    icon: BookOpen,
  },
  {
    label: "Reports & analytics",
    href: "/dashboard/reports",
    summary: "Executive risk trends and monthly compliance digests.",
    category: "Compliance",
    icon: FileBarChart,
  },
  {
    label: "Audit exports",
    href: "/dashboard/exports",
    summary: "Export filtered guard logs in CSV or JSONL formats.",
    category: "Compliance",
    icon: Download,
  },
  {
    label: "Security badges",
    href: "/dashboard/badges",
    summary: "Embed live SoterAI verification badges on trust portals.",
    category: "Compliance",
    icon: Award,
  },
  {
    label: "Customer success",
    href: "/dashboard/customer-success",
    summary: "Track organization activation, health, and rollout status.",
    category: "Compliance",
    icon: BarChart3,
  },

  // Manage
  {
    label: "API keys",
    href: "/dashboard/api-keys",
    summary: "Create, rotate, and revoke environment-scoped keys.",
    category: "Manage",
    featured: true,
    icon: KeyRound,
  },
  {
    label: "Projects",
    href: "/dashboard/projects",
    summary: "Organize environments, policies, and telemetry.",
    category: "Manage",
    icon: FolderKanban,
  },
  {
    label: "Policy engine",
    href: "/dashboard/policy",
    summary: "Configure thresholds, PII rules, and block actions.",
    category: "Manage",
    icon: SlidersHorizontal,
  },
  {
    label: "Webhooks",
    href: "/dashboard/webhooks",
    summary: "Stream real-time security alerts to Slack or SIEM.",
    category: "Manage",
    icon: Webhook,
  },
  {
    label: "Integrations",
    href: "/dashboard/integrations",
    summary: "Connect OpenAI, Anthropic, LangChain, MCP, and n8n.",
    category: "Manage",
    icon: Puzzle,
  },
  {
    label: "Pricing & billing",
    href: "/dashboard/billing",
    summary: "Manage workspace plan tier, quotas, and invoices.",
    category: "Manage",
    icon: CreditCard,
  },
  {
    label: "Partner program",
    href: "/dashboard/partner",
    summary: "Agency onboarding, client portals, and white-label reports.",
    category: "Manage",
    icon: Handshake,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    summary: "Workspace preferences, data retention, and notifications.",
    category: "Manage",
    icon: Settings,
  },
];

type TabKey = "Featured" | "All" | CapabilityCategory;

const TABS: { key: TabKey; label: string }[] = [
  { key: "Featured", label: "Featured" },
  { key: "Agent Control", label: "Agent Control" },
  { key: "Usage Governance", label: "Usage Governance" },
  { key: "Security Tools", label: "Security Tools" },
  { key: "Compliance", label: "Compliance" },
  { key: "Manage", label: "Manage" },
  { key: "All", label: `All (${CAPABILITIES.length})` },
];

export function PlatformCapabilitiesExplorer() {
  const [tab, setTab] = useState<TabKey>("Featured");
  const [query, setQuery] = useState("");

  const normalized = query.trim().toLowerCase();

  const items = useMemo(() => {
    if (normalized) {
      return CAPABILITIES.filter(
        (c) =>
          c.label.toLowerCase().includes(normalized) ||
          c.summary.toLowerCase().includes(normalized) ||
          c.category.toLowerCase().includes(normalized),
      );
    }
    if (tab === "All") return CAPABILITIES;
    if (tab === "Featured") return CAPABILITIES.filter((c) => c.featured);
    return CAPABILITIES.filter((c) => c.category === tab);
  }, [tab, normalized]);

  return (
    <section className="mt-10" aria-labelledby="capabilities-heading">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="capabilities-heading" className="text-base font-semibold tracking-tight text-[var(--text)]">
            Platform capabilities
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Explore runtime guards, governance policies, red-team testing, and compliance workflows.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            id="capabilities-filter"
            name="capabilities-filter"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter capabilities..."
            aria-label="Filter platform capabilities"
            className="h-9 w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-7 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear capability filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Category tabs */}
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Capability domains">
        {TABS.map((t) => {
          const active = !normalized && tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setQuery("");
                setTab(t.key);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Module cards */}
      {items.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="card card-interactive group flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--text)]">{item.label}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{item.summary}</p>
                </div>

                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[var(--accent)] opacity-85 transition-opacity group-hover:opacity-100">
                  <span>Open</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-sm font-medium text-[var(--text)]">
            No capabilities match &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="button-secondary button-sm mt-3"
          >
            Reset filter
          </button>
        </div>
      )}
    </section>
  );
}
