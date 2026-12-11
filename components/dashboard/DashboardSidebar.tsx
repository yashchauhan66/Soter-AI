"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Box,
  Building2,
  ChevronDown,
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
  HelpCircle,
  Home,
  KeyRound,
  Landmark,
  LifeBuoy,
  ListChecks,
  Milestone,
  Network,
  Puzzle,
  Radio,
  ScrollText,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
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

export interface HeroProduct {
  label: string;
  description: string;
  href: string;
  Icon: typeof Gauge;
  items: { Icon: typeof Gauge; label: string; href: string }[];
}

export const heroProducts: HeroProduct[] = [
  {
    label: "AI Agent Control",
    description: "Approve, log, rollback agent actions",
    href: "/dashboard/agent-control",
    Icon: Gauge,
    items: [
      { Icon: ShieldAlert, label: "Agent firewall", href: "/dashboard/agent-firewall" },
      { Icon: VenetianMask, label: "Identity fabric", href: "/dashboard/identity-fabric" },
      { Icon: Crosshair, label: "Intent guard", href: "/dashboard/intent-guard" },
      { Icon: Swords, label: "Tool chain", href: "/dashboard/tool-chain" },
      { Icon: ShieldHalf, label: "Escrow", href: "/dashboard/escrow" },
      { Icon: Box, label: "Dry-run sandbox", href: "/dashboard/dry-run" },
      { Icon: Network, label: "Context lineage", href: "/dashboard/lineage" },
      { Icon: Radio, label: "Blast radius", href: "/dashboard/blast-radius" },
      { Icon: ShieldClose, label: "Memory firewall", href: "/dashboard/memory-firewall" },
      { Icon: Milestone, label: "MCP drift", href: "/dashboard/mcp-drift" },
      { Icon: Siren, label: "Legal boundary", href: "/dashboard/legal-boundary" },
      { Icon: VenetianMask, label: "Agent passports", href: "/dashboard/agent-passports" },
    ],
  },
  {
    label: "AI Usage Governance",
    description: "Policy, DLP, monitoring for employee AI use",
    href: "/dashboard/usage-governance",
    Icon: Landmark,
    items: [
      { Icon: SlidersHorizontal, label: "Policy config", href: "/dashboard/usage-governance/policy" },
      { Icon: ShieldAlert, label: "Provider rules", href: "/dashboard/usage-governance/providers" },
      { Icon: Building2, label: "Department rules", href: "/dashboard/usage-governance/departments" },
      { Icon: ListChecks, label: "Data classification", href: "/dashboard/usage-governance/data-classification" },
      { Icon: Eye, label: "Approval requests", href: "/dashboard/usage-governance/approvals" },
      { Icon: BarChart3, label: "Employee monitoring", href: "/dashboard/usage-governance/monitoring" },
      { Icon: ScrollText, label: "Audit trail", href: "/dashboard/usage-governance/audit" },
      { Icon: FileBarChart, label: "Compliance reports", href: "/dashboard/usage-governance/reports" },
    ],
  },
];

export interface NavGroup {
  label: string;
  items: { Icon: typeof Gauge; label: string; href: string; badge?: string; status?: "Stable" | "Beta" | "Labs" }[];
}

export const navGroups: NavGroup[] = [
  {
    label: "Guard Operations",
    items: [
      { Icon: BarChart3, label: "Overview", href: "/dashboard" },
      { Icon: ScrollText, label: "Guard logs", href: "/dashboard/logs" },
      { Icon: FileBarChart, label: "Reports", href: "/dashboard/reports" },
      { Icon: TrendingUp, label: "Customer success", href: "/dashboard/customer-success" },
      { Icon: Eye, label: "Detection feedback", href: "/dashboard/detection-feedback" },
    ],
  },
  {
    label: "Security Tools",
    items: [
      { Icon: CodeXml, label: "AI Code Review", href: "/dashboard/code-security" },
      { Icon: Puzzle, label: "Browser Extension", href: "/dashboard/browser-extension" },
      { Icon: DatabaseZap, label: "RAG security", href: "/dashboard/rag" },
      { Icon: FileSearch, label: "Model scanner", href: "/dashboard/security/model-scan" },
      { Icon: EyeOff, label: "Shadow AI", href: "/dashboard/shadow-ai" },
      { Icon: Swords, label: "Red team lab", href: "/dashboard/redteam/lab" },
      { Icon: Wallet, label: "Cost firewall", href: "/dashboard/cost-firewall" },
      { Icon: Fingerprint, label: "Credential vault", href: "/dashboard/credentials" },
      { Icon: Search, label: "Forensics", href: "/dashboard/forensics" },
      { Icon: Wifi, label: "Semantic egress", href: "/dashboard/semantic-egress" },
      { Icon: TrendingUp, label: "SLM evaluations", href: "/dashboard/evaluations" },
      { Icon: BarChart3, label: "Benchmarks", href: "/benchmarks", status: "Labs" },
    ],
  },
  {
    label: "Compliance",
    items: [
      { Icon: BookOpen, label: "Evidence vault", href: "/dashboard/evidence-vault" },
      { Icon: ShieldCheck, label: "Security badges", href: "/dashboard/badges" },
      { Icon: Download, label: "Audit exports", href: "/dashboard/exports" },
    ],
  },
  {
    label: "Workspace & Account",
    items: [
      { Icon: FolderKanban, label: "Projects", href: "/dashboard/projects" },
      { Icon: KeyRound, label: "API keys", href: "/dashboard/api-keys" },
      { Icon: SlidersHorizontal, label: "Policy engine", href: "/dashboard/policy" },
      { Icon: Webhook, label: "Webhooks", href: "/dashboard/webhooks" },
      { Icon: Puzzle, label: "Integrations", href: "/dashboard/integrations" },
      { Icon: Fingerprint, label: "SSO & SCIM", href: "/dashboard/enterprise/sso", status: "Beta" },
      { Icon: CreditCard, label: "Pricing & billing", href: "/dashboard/billing" },
      { Icon: ListChecks, label: "Onboarding", href: "/dashboard/onboarding" },
      { Icon: LifeBuoy, label: "Support", href: "/dashboard/support" },
      { Icon: Settings, label: "Settings", href: "/dashboard/settings" },
    ],
  },
  {
    label: "Agency",
    items: [
      { Icon: Handshake, label: "Partner program", href: "/dashboard/partner" },
      { Icon: Building2, label: "Agency overview", href: "/dashboard/agency" },
      { Icon: Building2, label: "Clients", href: "/dashboard/agency/clients" },
      { Icon: FileBarChart, label: "White-label report", href: "/dashboard/reports/white-label" },
      { Icon: Settings, label: "Branding", href: "/dashboard/agency/settings" },
    ],
  },
];

export function DashboardSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const [filter, setFilter] = useState("");

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname === href || pathname?.startsWith(`${href}/`);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = { "Guard Operations": true };
    for (const product of heroProducts) {
      if (isActive(product.href) || product.items.some((i) => isActive(i.href))) {
        initial[product.label] = true;
      }
    }
    for (const group of navGroups) {
      if (group.items.some((i) => isActive(i.href))) {
        initial[group.label] = true;
      }
    }
    return initial;
  });

  const normalizedFilter = filter.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedFilter) return heroProducts;
    return heroProducts
      .map((product) => {
        const matchesHeader = product.label.toLowerCase().includes(normalizedFilter);
        const items = matchesHeader
          ? product.items
          : product.items.filter((i) => i.label.toLowerCase().includes(normalizedFilter));
        return { ...product, items, matchesHeader };
      })
      .filter((p) => p.matchesHeader || p.items.length > 0);
  }, [normalizedFilter]);

  const filteredGroups = useMemo(() => {
    if (!normalizedFilter) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (i) =>
            i.label.toLowerCase().includes(normalizedFilter) ||
            group.label.toLowerCase().includes(normalizedFilter),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [normalizedFilter]);

  function toggleSection(key: string) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="flex h-full flex-col">
      {/* Sidebar Quick Filter */}
      <div className="px-3 pt-4 pb-2">
        <div className="relative">
          <Search
            size={13}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            id="sidebar-nav-filter"
            name="sidebar-nav-filter"
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter navigation..."
            aria-label="Filter dashboard navigation"
            className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-8 pr-7 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {filter && (
            <button
              type="button"
              onClick={() => setFilter("")}
              aria-label="Clear navigation filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-2" aria-label="Dashboard navigation">
        {/* Core Operations */}
        {!normalizedFilter && (
          <div className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-eyebrow text-[var(--text-muted)]">
              Workspace
            </p>
            {[
              { Icon: BarChart3, label: "Overview", href: "/dashboard" },
              { Icon: ScrollText, label: "Guard logs", href: "/dashboard/logs" },
              { Icon: Gauge, label: "Agent control", href: "/dashboard/agent-control" },
              { Icon: Landmark, label: "Usage governance", href: "/dashboard/usage-governance" },
            ].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-r-md border-l-2 py-1.5 pl-2.5 pr-2.5 text-[13px] transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                      : "border-transparent font-medium text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  }`}
                >
                  <item.Icon size={15} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Control Plane Domains (Agent Control & Usage Governance) */}
        {filteredProducts.map((product) => {
          const isProductActive =
            isActive(product.href) || product.items.some((i) => isActive(i.href));
          const isExpanded = Boolean(normalizedFilter) || Boolean(expandedSections[product.label]);

          return (
            <div key={product.label} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection(product.label)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--surface-2)]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <product.Icon
                    size={13}
                    aria-hidden="true"
                    className={isProductActive ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}
                  />
                  <span
                    className={`truncate text-[10px] font-semibold uppercase tracking-eyebrow ${
                      isProductActive ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {product.label}
                  </span>
                </span>
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={`shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isExpanded && (
                <ul className="space-y-0.5">
                  <li>
                    <Link
                      href={product.href}
                      onClick={onClose}
                      aria-current={pathname === product.href ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-r-md border-l-2 py-1.5 pl-2.5 pr-2.5 text-[13px] transition-colors ${
                        pathname === product.href
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                          : "border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                      }`}
                    >
                      <product.Icon size={14} aria-hidden="true" className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate">Control center</span>
                    </Link>
                  </li>
                  {product.items.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center gap-2.5 rounded-r-md border-l-2 py-1.5 pl-2.5 pr-2.5 text-[13px] transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                              : "border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                          }`}
                        >
                          <item.Icon size={14} aria-hidden="true" className="shrink-0" />
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}

        {/* Remaining Collapsible Domain Groups */}
        {filteredGroups
          .filter((g) => normalizedFilter || g.label !== "Guard Operations")
          .map((group) => {
            const isGroupActive = group.items.some((i) => isActive(i.href));
            const isExpanded = Boolean(normalizedFilter) || Boolean(expandedSections[group.label]) || isGroupActive;

            return (
              <div key={group.label} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleSection(group.label)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--surface-2)]"
                >
                  <span
                    className={`truncate text-[10px] font-semibold uppercase tracking-eyebrow ${
                      isGroupActive ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {group.label}
                  </span>
                  <ChevronDown
                    size={12}
                    aria-hidden="true"
                    className={`shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={onClose}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center gap-2.5 rounded-r-md border-l-2 py-1.5 pl-2.5 pr-2.5 text-[13px] transition-colors ${
                              active
                                ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                                : "border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                            }`}
                          >
                            <item.Icon size={14} aria-hidden="true" className="shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.status && (
                              <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                                {item.status}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}

        {normalizedFilter && filteredProducts.length === 0 && filteredGroups.length === 0 && (
          <p className="px-2.5 py-4 text-xs text-[var(--text-muted)]">No matching controls.</p>
        )}
      </nav>

      {/* Pinned Utility Footer */}
      <div className="border-t border-[var(--border)] px-3 py-3">
        <div className="grid grid-cols-3 gap-1.5">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
          >
            <Home size={13} className="text-[var(--text-muted)]" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            href="/dashboard/onboarding"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
          >
            <ListChecks size={13} className="text-[var(--accent)]" aria-hidden="true" />
            <span>Setup</span>
          </Link>
          <Link
            href="/docs"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
          >
            <HelpCircle size={13} className="text-[var(--text-muted)]" aria-hidden="true" />
            <span>{"Docs & Help"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
