import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Lock, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { Callout, StatusBadge } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { OnboardAgentPill } from '@/components/sa/OnboardAgentPill';
import { OfficialConnectorsSection } from '@/components/sa/OfficialConnectorsSection';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { SURFACES } from '@/lib/sa/surfaces';
import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo/schema';
import {
  MCP_ALLOWLIST_POLICY_JSON,
  MCP_CONTENT_SECTIONS,
  MCP_FAQS,
  MCP_LAST_UPDATED,
  MCP_PERMISSION_MATRIX,
} from './mcpPageData';

const mcpSurface = SURFACES.find((surface) => surface.href === '/mcp-security')!;

export const metadata: Metadata = buildMetadata({
  title: 'MCP Security Tools: Permissions, Allowlists & Access Control',
  description:
    'Secure Model Context Protocol servers: scan MCP configs locally, enforce MCP access control & tool allowlists, and block credential leaks with SoterAI.',
  path: '/mcp-security',
  keywords: [
    'mcp security',
    'mcp access control',
    'mcp permissions',
    'mcp permission management',
    'mcp allowlist',
    'private mcp server security',
    'mcp security scanner',
    'mcp security tools',
    'mcp protection',
  ],
});

// Structured page sections (preserved for SEO query-cluster coverage tests).
const mcpPageConfig = {
  contentSections: MCP_CONTENT_SECTIONS,
};

const mcpSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'MCP Security: Permissions, Access Control & Tool Allowlists',
    description:
      'Practical guide to Model Context Protocol (MCP) permissions, least-privilege tool allowlists, private MCP server security, and local config scanning.',
    url: `${SITE_URL}/mcp-security`,
    dateModified: '2026-12-09',
    datePublished: '2026-08-15',
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: MCP_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  },
];

export default function McpSecurityPage() {
  return (
    <SaRoot>
      <JsonLd data={mcpSchemas} />

      <main className="bg-[#F8F5EE] text-[#14110F]" style={{ ["--sa-redact" as string]: "146 64 14", ["--sa-brand" as string]: "178 59 11" }}>
        {/* â”€â”€ HERO + ANSWER-FIRST SUMMARY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section className="relative overflow-hidden border-b border-[#E5DDD0] bg-[#F8F5EE]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_55%_55%_at_80%_0%,rgba(200,75,23,0.09),transparent_70%)]"
          />

          <div className="container-page relative pt-6 pb-16 lg:pt-10 lg:pb-20">
            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
              <div>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5E574E]">
                  <span className="h-2 w-2 rounded-full bg-[#B23B0B]" aria-hidden="true" />
                  <span>MCP Security &amp; Access Control</span>
                  <span className="[&_.sa-badge--labs]:!bg-[#FEF2EC] [&_.sa-badge--labs]:!border-[#E6C7B2] [&_.sa-badge--labs]:!text-[#9A3412]"><StatusBadge status={mcpSurface.status} /></span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Updated {MCP_LAST_UPDATED}</span>
                </div>

                <h1 className="mt-5 font-display text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[#14110F] sm:text-5xl">
                  MCP security, tool permissions &amp;{' '}
                  <span className="text-[#B23B0B]">least-privilege access control.</span>
                </h1>

                <p className="mt-5 max-w-2xl font-sans text-base leading-7 text-[#4A443D] sm:text-[17px]">
                  <strong>Direct answer:</strong> By default, a local Model Context Protocol (MCP) server runs on your machine with the{' '}
                  <strong className="font-semibold text-[#14110F]">same OS user permissions as you</strong> &mdash; meaning it can read workspace{' '}
                  <code className="rounded bg-[#EFE9DF] px-1.5 py-0.5 font-mono text-[13px]">.env</code> files, SSH keys, run shell commands, and call external networks unless constrained by an explicit{' '}
                  <strong className="font-semibold text-[#14110F]">MCP allowlist, sandboxing, and secret vaulting</strong>.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/extensions/ide"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#B23B0B] px-6 py-3 font-sans text-sm font-semibold text-white shadow-[0_2px_8px_rgba(200,75,23,0.25)] transition-colors hover:bg-[#A93D10]"
                  >
                    Scan MCP configs with IDE Guard v1.3.1
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/playground"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D4C9B8] bg-[#FFFDF9] px-6 py-3 font-sans text-sm font-semibold text-[#14110F] transition-colors hover:border-[#14110F] hover:bg-[#F5F0E7]"
                  >
                    Try prompt &amp; tool guard live
                  </Link>
                </div>

                <div className="mt-5">
                  <OnboardAgentPill />
                </div>

                <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#5E574E]">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#B23B0B]" aria-hidden="true" />
                    Local MCP Config Scanner
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#B23B0B]" aria-hidden="true" />
                    Zero-Secret Disk Vaulting
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#B23B0B]" aria-hidden="true" />
                    Least-Privilege Policy Templates
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#2A2520] bg-[#14110F] p-5 text-[#F4F0E8] shadow-[0_24px_60px_-20px_rgba(20,17,15,0.45)] sm:p-6">
                <div className="flex items-center justify-between border-b border-[#2A2520] pb-3">
                  <span className="inline-flex items-center gap-2 font-mono text-xs text-[#F29A6F]">
                    <Terminal size={14} aria-hidden="true" />
                    mcp-policy.allowlist.json
                  </span>
                  <span className="rounded-full border border-[#342E28] bg-[#1C1916] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D6CFC5]">
                    Least-Privilege Template
                  </span>
                </div>
                <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-xl border border-[#2A2520] bg-[#1C1916] p-4 font-mono text-[11.5px] leading-5 text-[#E5DFD5]">
                  <code>{MCP_ALLOWLIST_POLICY_JSON}</code>
                </pre>
                <p className="mt-3 font-mono text-[11px] text-[#A39B90]">
                  Enforce allowlists and approval gates outside the LLM &mdash; prompt injection can instruct a model to call any tool left enabled.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ PERMISSION RISK MATRIX â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <OfficialConnectorsSection />

        <section aria-labelledby="permissions-matrix" className="border-b border-[#E5DDD0] bg-[#FFFDF9] py-16 lg:py-20">
          <div className="container-page">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
                What Permissions Does an MCP Server Get?
              </p>
              <h2 id="permissions-matrix" className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F] sm:text-4xl">
                MCP permission risk matrix &amp; required runtime controls
              </h2>
              <p className="mt-3 font-sans text-[15px] leading-6 text-[#5E574E]">
                Every local or private MCP server inherits capabilities from its host process unless explicitly restricted. Use this matrix to audit MCP permissions before approving a server for your team.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] shadow-[0_1px_3px_rgba(20,17,15,0.04)]">
              <table className="w-full min-w-[44rem] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5DDD0] bg-[#F8F5EE] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E574E]">
                    <th className="px-5 py-3.5">Capability Surface</th>
                    <th className="px-5 py-3.5">Default Local Risk</th>
                    <th className="px-5 py-3.5">What Static Scanner Flags</th>
                    <th className="px-5 py-3.5">Required Runtime Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DF] font-sans text-sm">
                  {MCP_PERMISSION_MATRIX.map((row) => (
                    <tr key={row.surface} className="align-top transition-colors hover:bg-[#F8F5EE]/60">
                      <td className="px-5 py-4 font-semibold text-[#14110F]">{row.surface}</td>
                      <td className="px-5 py-4 leading-6 text-[#5E574E]">{row.defaultRisk}</td>
                      <td className="px-5 py-4 leading-6 text-[#4A443D]">{row.scannerChecks}</td>
                      <td className="px-5 py-4 leading-6 font-medium text-[#14110F]">{row.runtimeControl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* â”€â”€ CHECKLIST & PRIVATE MCP SERVER SECURITY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section aria-labelledby="mcp-controls" className="border-b border-[#E5DDD0] bg-[#F8F5EE] py-16 lg:py-20">
          <div className="container-page space-y-14">
            {mcpPageConfig.contentSections.map((section, idx) => (
              <div key={section.title}>
                <div className="max-w-3xl">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
                    {idx === 0 ? 'MCP Access Control' : 'Enterprise & Private Servers'}
                  </p>
                  <h2
                    id={idx === 0 ? 'mcp-controls' : undefined}
                    className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F]"
                  >
                    {section.title}
                  </h2>
                  <p className="mt-3 font-sans text-[15px] leading-6 text-[#5E574E]">{section.intro}</p>
                </div>

                <ul className="mt-7 grid gap-5 md:grid-cols-2">
                  {section.items.map((item) => (
                    <li key={item.title} className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6">
                      <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#14110F]">
                        {idx === 0 ? (
                          <Lock size={16} className="shrink-0 text-[#B23B0B]" aria-hidden="true" />
                        ) : (
                          <ShieldCheck size={16} className="shrink-0 text-[#B23B0B]" aria-hidden="true" />
                        )}
                        {item.title}
                      </h3>
                      <p className="mt-2 font-sans text-sm leading-6 text-[#5E574E]">{item.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* â”€â”€ HONEST COVERAGE & LIMITATIONS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section aria-labelledby="mcp-limits" className="border-b border-[#2A2520] bg-[#14110F] py-16 text-[#F4F0E8]">
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#F29A6F]">
                  Honest Security Boundaries
                </p>
                <h2 id="mcp-limits" className="mt-2 font-display text-3xl font-medium text-[#F4F0E8]">
                  What an MCP security scanner can &mdash; and cannot &mdash; verify
                </h2>
                <p className="mt-3 font-sans text-sm leading-6 text-[#A39B90]">
                  SoterAI MCP protection is currently <strong className="text-[#F4F0E8]">Labs (experimental)</strong>. Static config scanning finds declared risks, broad paths, and exposed secrets, but it cannot guarantee an untrusted MCP server behaves honestly at runtime.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/ai-agent-security"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#342E28] bg-[#1C1916] px-4 py-2 font-sans text-xs font-semibold text-[#F4F0E8] transition-colors hover:border-[#F29A6F]"
                  >
                    AI Agent Security
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/llm-firewall"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#342E28] bg-[#1C1916] px-4 py-2 font-sans text-xs font-semibold text-[#F4F0E8] transition-colors hover:border-[#F29A6F]"
                  >
                    LLM Firewall
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/benchmarks"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#342E28] bg-[#1C1916] px-4 py-2 font-sans text-xs font-semibold text-[#F4F0E8] transition-colors hover:border-[#F29A6F]"
                  >
                    Benchmarks &amp; Limits
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-[#2A2520] bg-[#1C1916] p-6">
                <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#F29A6F]">
                  <ShieldAlert size={15} aria-hidden="true" />
                  Known Limitations (Verified)
                </h3>
                <ul className="mt-4 space-y-3 font-sans text-sm leading-6 text-[#D6CFC5]">
                  <li>
                    &bull; Static scanning inspects declared workspace MCP configs; tools configured outside the workspace or loaded dynamically may not be visible.
                  </li>
                  <li>
                    &bull; A compromised server can ignore its own tool description. Always combine scanning with OS isolation, per-user RBAC, and{' '}
                    <Link href="/extensions/ide" className="text-[#F29A6F] underline underline-offset-2 hover:text-[#F7B18E]">
                      IDE Guard zero-secret disk vaulting
                    </Link>
                    .
                  </li>
                  <li>
                    &bull; Read full engine boundaries in{' '}
                    <Link href="/limitations" className="text-[#F29A6F] underline underline-offset-2 hover:text-[#F7B18E]">
                      known limitations
                    </Link>{' '}
                    and{' '}
                    <Link href="/docs" className="text-[#F29A6F] underline underline-offset-2 hover:text-[#F7B18E]">
                      documentation
                    </Link>
                    .
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ GSC-DERIVED FAQS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section aria-labelledby="mcp-faq" className="bg-[#FFFDF9] py-16 lg:py-20">
          <div className="container-page max-w-4xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
              Frequently Asked Questions
            </p>
            <h2 id="mcp-faq" className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F]">
              MCP permissions, allowlists &amp; server security
            </h2>

            <dl className="mt-8 divide-y divide-[#E5DDD0] border-y border-[#E5DDD0]">
              {MCP_FAQS.map((item) => (
                <div key={item.q} className="py-6">
                  <dt className="font-display text-lg font-semibold text-[#14110F]">{item.q}</dt>
                  <dd className="mt-2 font-sans text-sm leading-7 text-[#4A443D]">{item.a}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <Callout kind="limit" title="Experimental status">
                {mcpSurface.gap} Use SoterAI MCP scanning as a pre-deployment review layer alongside OS sandboxing and least-privilege credentials.
              </Callout>
            </div>
          </div>
        </section>
      </main>
    </SaRoot>
  );
}
