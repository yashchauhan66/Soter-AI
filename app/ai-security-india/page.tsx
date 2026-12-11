import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Lock, Server, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { Callout } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'AI Security India: Aadhaar, PAN, GSTIN & DPDP',
  description:
    'Detect and redact Aadhaar, PAN, GSTIN, UPI, and IFSC before prompts reach LLMs. Self-hostable AI security guardrails aligned with India DPDP Act.',
  path: '/ai-security-india',
  keywords: [
    'ai security india',
    'india pii detection',
    'aadhaar pii detection',
    'dpdp ai compliance',
    'indian ai compliance',
    'llm security india',
    'indian pii redaction',
    'pan gstin pii detection',
  ],
});

const INDIA_IDENTIFIERS = [
  {
    name: 'Aadhaar-like numbers',
    format: '12-digit numeric (XXXX XXXX XXXX)',
    token: '[REDACTED_AADHAAR]',
    status: 'Format-matched (no Verhoeff checksum yet)',
    honestLimit: 'Can match some 12-digit card or IBAN substrings; masked Aadhaar variants are not reliably named.',
  },
  {
    name: 'PAN (Permanent Account Number)',
    format: '10-char alphanumeric (ABCDE1234F)',
    token: '[REDACTED_PAN]',
    status: 'Pattern-verified',
    honestLimit: 'Context-independent format check; synthetic test strings matching the regex also trigger redaction.',
  },
  {
    name: 'GSTIN',
    format: '15-char state + PAN + entity code',
    token: '[REDACTED_GSTIN]',
    status: 'Pattern-verified',
    honestLimit: 'Validates structural GSTIN format; does not query the GSTN registry online.',
  },
  {
    name: 'UPI ID (VPA)',
    format: 'handle@psp (e.g., name@okaxis, user@ybl)',
    token: '[REDACTED_UPI]',
    status: 'Handle + PSP rules',
    honestLimit: 'Requires recognizable PSP suffix or UPI context to avoid colliding with standard emails.',
  },
  {
    name: 'IFSC Code',
    format: '11-char bank + 0 + branch code',
    token: '[REDACTED_IFSC]',
    status: 'Pattern-verified',
    honestLimit: 'Matches RBI structural format; does not perform live branch directory lookups.',
  },
  {
    name: 'Indian Mobile Numbers',
    format: '+91 / 0 / 10-digit starting 6-9',
    token: '[REDACTED_PHONE]',
    status: 'Pattern-verified',
    honestLimit: 'Unlabelled 10-digit order IDs starting with 6-9 may occasionally trigger false positives.',
  },
] as const;

const DPDP_CONTROLS = [
  {
    title: 'Data minimization before LLM calls',
    copy: 'Redact Indian PII (Aadhaar, PAN, GSTIN, UPI, IFSC, mobile) before prompts reach OpenAI, Anthropic, Gemini, or RAG indexes.',
  },
  {
    title: 'Self-host in India (Mumbai / Hyderabad / VPC)',
    copy: 'Deploy with Docker, PostgreSQL, and Redis inside your own AWS ap-south-1, Azure Central India, GCP asia-south1, or on-prem VPC.',
  },
  {
    title: 'Redacted audit trails & decision logs',
    copy: 'Record every allow, redact, block, and hold verdict with SHA-256 hashes and timestamps without storing raw personal data in logs.',
  },
  {
    title: 'English, Hindi & Hinglish coverage',
    copy: 'Inspect customer support prompts and agent replies across English, Hindi, and Romanized Hinglish common in Indian production apps.',
  },
] as const;

const INDIA_API_EXAMPLE = `const res = await fetch("https://soterai.in/api/v1/guard", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_SOTERAI_API_KEY"
  },
  body: JSON.stringify({
    text: "Verify PAN ABCDE1234F and UPI rahul@okaxis before refund."
  })
});

// Verdict: { action: "redact", cleanedText: "Verify PAN [REDACTED_PAN] and UPI [REDACTED_UPI] before refund." }`;

const INDIA_FAQS = [
  {
    q: 'How do Indian businesses prevent Aadhaar, PAN, and GSTIN leaks into ChatGPT or LLM APIs?',
    a: 'Place an inline AI security command layer before every LLM request and RAG pipeline. SoterAI scans prompts and replies, replaces detected Aadhaar-like numbers, PAN, GSTIN, UPI IDs, and IFSC codes with redaction tokens, and logs the decision without exposing raw PII.',
  },
  {
    q: 'Does SoterAI validate the Aadhaar Verhoeff checksum?',
    a: 'Not yet. Our current Aadhaar-like rule matches the 12-digit format and does not run Verhoeff checksum validation, which means it can occasionally match other 12-digit numeric sequences and does not reliably catch partially masked numbers. We document this gap openly and track it on our limitations page.',
  },
  {
    q: 'Can SoterAI be self-hosted inside India for DPDP Act data residency?',
    a: 'Yes. SoterAI can be self-hosted using Docker, PostgreSQL, and Redis on any Indian cloud region (such as Mumbai or Hyderabad) or on-premises infrastructure so prompts stay inside your chosen boundary.',
  },
  {
    q: 'Does SoterAI also protect developer secrets in VS Code and Cursor?',
    a: 'Yes. SoterAI IDE Guard v1.3.1 runs 100% locally in VS Code and Open VSX editors, masking .env secrets on disk with [SOTERAI_PROTECTED_*] placeholders while injecting real credentials into your app in memory.',
  },
] as const;

const indiaSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'AI Security for India: Aadhaar, PAN, GSTIN PII Redaction & DPDP Controls',
    description:
      'Detect and redact Indian identifiers (Aadhaar, PAN, GSTIN, UPI, IFSC) in AI prompts and agent workflows with self-hostable DPDP controls.',
    url: `${SITE_URL}/ai-security-india`,
    dateModified: '2026-12-09',
    datePublished: '2026-07-22',
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: INDIA_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  },
];

export default function AiSecurityIndiaPage() {
  return (
    <SaRoot>
      <JsonLd data={indiaSchemas} />

      <main className="bg-[#F8F5EE] text-[#14110F]">
        <section className="relative overflow-hidden border-b border-[#E5DDD0] bg-[#F8F5EE]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_55%_55%_at_80%_0%,rgba(200,75,23,0.09),transparent_70%)]"
          />

          <div className="container-page relative pt-6 pb-16 lg:pt-10 lg:pb-20">
            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
              <div>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5E574E]">
                  <span className="h-2 w-2 rounded-full bg-[#C84B17]" aria-hidden="true" />
                  <span>AI Security for India &middot; DPDP Ready</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Updated December 9, 2026</span>
                </div>

                <h1 className="mt-5 font-display text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[#14110F] sm:text-5xl">
                  Redact Aadhaar, PAN, GSTIN &amp; UPI{' '}
                  <span className="text-[#C84B17]">before prompts reach any LLM.</span>
                </h1>

                <p className="mt-5 max-w-2xl font-sans text-base leading-7 text-[#4A443D] sm:text-[17px]">
                  <strong>Direct answer:</strong> SoterAI sits between your users, AI agents, and LLM providers to detect and redact Indian personal identifiers (Aadhaar-like numbers, PAN, GSTIN, UPI IDs, IFSC codes, and Indian mobile numbers), block prompt injection, and support India&rsquo;s{' '}
                  <strong className="font-semibold text-[#14110F]">DPDP Act</strong> with self-hostable deployment and honest, documented detection limits.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/playground"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C84B17] px-6 py-3 font-sans text-sm font-semibold text-white shadow-[0_2px_8px_rgba(200,75,23,0.25)] transition-colors hover:bg-[#A93D10]"
                  >
                    Test Indian PII redaction live
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/blog/pii-detection-indian-businesses-aadhaar-pan-gstin-compliance"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D4C9B8] bg-[#FFFDF9] px-6 py-3 font-sans text-sm font-semibold text-[#14110F] transition-colors hover:border-[#14110F] hover:bg-[#F5F0E7]"
                  >
                    Read full DPDP compliance guide
                  </Link>
                </div>

                <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#5E574E]">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#C84B17]" aria-hidden="true" />
                    6 Native Indian Identifiers
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#C84B17]" aria-hidden="true" />
                    Self-Hostable in India VPC
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#C84B17]" aria-hidden="true" />
                    English, Hindi &amp; Hinglish
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#2A2520] bg-[#14110F] p-5 text-[#F4F0E8] shadow-[0_24px_60px_-20px_rgba(20,17,15,0.45)] sm:p-6">
                <div className="flex items-center justify-between border-b border-[#2A2520] pb-3">
                  <span className="inline-flex items-center gap-2 font-mono text-xs text-[#F29A6F]">
                    <Terminal size={14} aria-hidden="true" />
                    POST /api/v1/guard
                  </span>
                  <span className="rounded-full border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4ADE80]">
                    Inline Redaction
                  </span>
                </div>
                <pre className="mt-4 overflow-x-auto rounded-xl border border-[#2A2520] bg-[#1C1916] p-4 font-mono text-[11.5px] leading-5 text-[#E5DFD5]">
                  <code>{INDIA_API_EXAMPLE}</code>
                </pre>
                <p className="mt-3 font-mono text-[11px] text-[#A39B90]">
                  Use sample test values in the public playground &mdash; self-host for production customer traffic.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="india-identifiers" className="border-b border-[#E5DDD0] bg-[#FFFDF9] py-16 lg:py-20">
          <div className="container-page">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C84B17]">
                Indian PII Detection Matrix
              </p>
              <h2 id="india-identifiers" className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F] sm:text-4xl">
                Supported Indian identifiers &mdash; with honest limits
              </h2>
              <p className="mt-3 font-sans text-[15px] leading-6 text-[#5E574E]">
                Global guardrail tools typically miss Indian formats like PAN, GSTIN, IFSC, and UPI VPAs. Below is our exact coverage and every known gap verified from our engine.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9]">
              <table className="w-full min-w-[44rem] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5DDD0] bg-[#F8F5EE] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5E574E]">
                    <th className="px-5 py-3.5">Identifier</th>
                    <th className="px-5 py-3.5">Format</th>
                    <th className="px-5 py-3.5">Redaction Token</th>
                    <th className="px-5 py-3.5">Verification &amp; Known Limit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DF] font-sans text-sm">
                  {INDIA_IDENTIFIERS.map((row) => (
                    <tr key={row.name} className="align-top transition-colors hover:bg-[#F8F5EE]/60">
                      <td className="px-5 py-4 font-semibold text-[#14110F]">{row.name}</td>
                      <td className="px-5 py-4 font-mono text-xs text-[#4A443D]">{row.format}</td>
                      <td className="px-5 py-4">
                        <code className="rounded bg-[#EFE9DF] px-2 py-0.5 font-mono text-xs font-semibold text-[#C84B17]">
                          {row.token}
                        </code>
                      </td>
                      <td className="px-5 py-4 leading-6 text-[#5E574E]">
                        <strong className="font-semibold text-[#14110F]">{row.status}.</strong> {row.honestLimit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6">
              <Callout kind="limit" title="Honest Aadhaar checksum disclosure">
                Our Aadhaar-like detector matches the 12-digit format and does not run Verhoeff checksum validation yet. It can trigger on some 12-digit card or IBAN sequences, and partially masked numbers are not reliably named. See{' '}
                <Link href="/benchmarks" className="sa-link">benchmarks &amp; limits</Link> and{' '}
                <Link href="/limitations" className="sa-link">known limitations</Link>.
              </Callout>
            </div>
          </div>
        </section>

        <section aria-labelledby="dpdp-controls" className="border-b border-[#E5DDD0] bg-[#F8F5EE] py-16 lg:py-20">
          <div className="container-page">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C84B17]">
                DPDP Act Engineering Controls
              </p>
              <h2 id="dpdp-controls" className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F]">
                Practical AI guardrails for Indian enterprises &amp; startups
              </h2>
            </div>

            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {DPDP_CONTROLS.map((item, index) => (
                <li key={item.title} className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#14110F]">
                    {index === 0 ? (
                      <Lock size={16} className="shrink-0 text-[#C84B17]" aria-hidden="true" />
                    ) : index === 1 ? (
                      <Server size={16} className="shrink-0 text-[#C84B17]" aria-hidden="true" />
                    ) : index === 2 ? (
                      <ShieldCheck size={16} className="shrink-0 text-[#C84B17]" aria-hidden="true" />
                    ) : (
                      <ShieldAlert size={16} className="shrink-0 text-[#C84B17]" aria-hidden="true" />
                    )}
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm leading-6 text-[#5E574E]">{item.copy}</p>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/extensions/ide"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#14110F] px-5 py-2.5 font-sans text-sm font-semibold text-[#F4F0E8] transition-colors hover:bg-[#C84B17]"
              >
                Protect developer secrets with IDE Guard v1.3.1
              </Link>
              <Link
                href="/comparison"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D4C9B8] bg-[#FFFDF9] px-5 py-2.5 font-sans text-sm font-semibold text-[#14110F] transition-colors hover:border-[#14110F]"
              >
                Compare LLM guardrail options
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="india-faq" className="bg-[#FFFDF9] py-16 lg:py-20">
          <div className="container-page max-w-4xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C84B17]">
              Frequently Asked Questions
            </p>
            <h2 id="india-faq" className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F]">
              India PII redaction &amp; DPDP compliance
            </h2>

            <dl className="mt-8 divide-y divide-[#E5DDD0] border-y border-[#E5DDD0]">
              {INDIA_FAQS.map((item) => (
                <div key={item.q} className="py-6">
                  <dt className="font-display text-lg font-semibold text-[#14110F]">{item.q}</dt>
                  <dd className="mt-2 font-sans text-sm leading-7 text-[#4A443D]">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
    </SaRoot>
  );
}
