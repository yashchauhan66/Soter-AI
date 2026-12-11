import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { ProofTrustCta, ProofTrustNav } from '@/components/sa/ProofTrustHub';
import { Callout, DataTable, SaLinkButton } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'OWASP LLM Top 10 (2025) Control Alignment',
  description:
    'Honest mapping of SoterAI runtime guardrails to all ten OWASP LLM Top 10 categories (LLM01–LLM10), including direct controls, partial layers, and limits.',
  path: '/compliance/owasp-llm-top-10',
});

type CoverageKind = 'direct' | 'partial' | 'shared';

interface OwaspRow {
  code: string;
  name: string;
  coverage: CoverageKind;
  coverageLabel: string;
  controls: string;
  limit: string;
}

const OWASP_MATRIX: OwaspRow[] = [
  {
    code: 'LLM01',
    name: 'Prompt Injection',
    coverage: 'direct',
    coverageLabel: 'Direct runtime control',
    controls:
      'Input Guard & indirect RAG document scanning detect direct overrides, jailbreaks, and embedded document instructions before model invocation.',
    limit:
      'Blind held-out recall on unseen paraphrases is 16/26 (61.54%). Always pair with least-privilege tool and data boundaries.',
  },
  {
    code: 'LLM02',
    name: 'Sensitive Information Disclosure',
    coverage: 'direct',
    coverageLabel: 'Direct runtime control',
    controls:
      'Deterministic PII & secret redaction (including Indian DPDP identifiers: PAN, GSTIN, Aadhaar-like, UPI, IFSC), IDE Guard .env disk masking, safe logs, and minimized webhook payloads.',
    limit:
      'Aadhaar-like 12-digit rule has no Verhoeff checksum yet and may over-redact arbitrary 12-digit order numbers.',
  },
  {
    code: 'LLM03',
    name: 'Supply Chain',
    coverage: 'shared',
    coverageLabel: 'Shared responsibility',
    controls:
      'Self-hosted Docker deployment option, dependency audit hygiene, and transparent subprocessor & readiness documentation in the Trust Center.',
    limit:
      'Model weight provenance, third-party LLM vendor vetting, and base container supply-chain governance remain your organization’s responsibility.',
  },
  {
    code: 'LLM04',
    name: 'Data and Model Poisoning',
    coverage: 'partial',
    coverageLabel: 'Layered / partial',
    controls:
      'RAG chunk quarantine, trust-boundary inspection on ingested documents, and human feedback review workflows.',
    limit:
      'SoterAI does not audit upstream pre-training corpora or fine-tuning datasets; controls focus on runtime retrieval and ingestion hygiene.',
  },
  {
    code: 'LLM05',
    name: 'Improper Output Handling',
    coverage: 'direct',
    coverageLabel: 'Direct runtime control',
    controls:
      'Output Guard evaluates completions before downstream delivery, supporting BLOCK, REWRITE, and REDACT verdicts plus safer webhook forwarding.',
    limit:
      'Downstream applications must still enforce strict output encoding, parameterized SQL, and sandboxed rendering (XSS/SQLi defense).',
  },
  {
    code: 'LLM06',
    name: 'Excessive Agency',
    coverage: 'direct',
    coverageLabel: 'Direct runtime control',
    controls:
      'Agent & MCP Firewall enforces tool allowlists, argument schema policies, human-in-the-loop HOLD approvals, and HMAC-signed audit logs.',
    limit:
      'Policy enforcement cannot replace least-privilege IAM tokens on the underlying APIs and databases your agents call.',
  },
  {
    code: 'LLM07',
    name: 'System Prompt Leakage',
    coverage: 'direct',
    coverageLabel: 'Direct runtime control',
    controls:
      'Input extraction-attempt detection paired with output leakage checks to block verbatim system prompt disclosure.',
    limit:
      'Never store raw secrets or private keys inside system prompts; treat system prompts as potentially extractable text.',
  },
  {
    code: 'LLM08',
    name: 'Vector and Embedding Weaknesses',
    coverage: 'partial',
    coverageLabel: 'Layered / partial',
    controls:
      'Retrieval audit logging, tenant-scoped metadata checks, and indirect injection scanning on returned vector chunks.',
    limit:
      'Vector store isolation, per-tenant ACL enforcement at index query time, and embedding inversion defenses live in your vector database layer.',
  },
  {
    code: 'LLM09',
    name: 'Misinformation',
    coverage: 'partial',
    coverageLabel: 'Layered / partial',
    controls:
      'Grounding checks, citation verification helpers, and configurable no-source fallback responses for high-stakes workflows.',
    limit:
      'Runtime guardrails cannot guarantee factual truth across open-domain queries; human review is required for regulated decisions.',
  },
  {
    code: 'LLM10',
    name: 'Unbounded Consumption',
    coverage: 'partial',
    coverageLabel: 'Layered / partial',
    controls:
      'API rate limiting, tenant quotas, payload size caps, and admin override switches to bound runaway agent loops.',
    limit:
      'Upstream LLM provider billing caps, network-edge DDoS mitigation, and cloud autoscaling limits must still be configured in your infrastructure.',
  },
];

const OWASP_FAQ: FaqItem[] = [
  {
    q: 'Does OWASP LLM Top 10 alignment mean SoterAI is OWASP certified?',
    a: 'No. OWASP does not issue product certifications, and SoterAI does not claim certification. This page is an engineering control mapping showing which OWASP LLM Top 10 risks SoterAI directly mitigates at runtime and which remain shared responsibilities.',
  },
  {
    q: 'Which OWASP LLM Top 10 risks does SoterAI cover most strongly?',
    a: 'SoterAI provides direct runtime controls for LLM01 (Prompt Injection), LLM02 (Sensitive Information Disclosure), LLM05 (Improper Output Handling), LLM06 (Excessive Agency via the MCP & Agent Firewall), and LLM07 (System Prompt Leakage).',
  },
  {
    q: 'Where can we verify SoterAI’s actual detection limits for LLM01 and LLM02?',
    a: 'All measured regression scores, the 16/26 blind held-out recall result, and known PII false-positive edge cases are published openly on /benchmarks and /limitations.',
  },
];

export default function OwaspLlmTop10Page() {
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${SITE_URL}/compliance/owasp-llm-top-10#article`,
        headline: 'OWASP LLM Top 10 (2025) Control Alignment',
        description:
          'Runtime control mapping for SoterAI across all ten OWASP LLM Top 10 risk categories (LLM01–LLM10), including explicit boundaries and shared responsibilities.',
        url: `${SITE_URL}/compliance/owasp-llm-top-10`,
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
      },
      faqJsonLd(OWASP_FAQ),
    ],
  };

  return (
    <SaRoot>
      <JsonLd data={pageJsonLd} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-6) var(--sa-space-9)' }}>
        <ProofTrustNav active="/compliance/owasp-llm-top-10" />

        <header>
          <p className="sa-eyebrow">Trust · OWASP LLM Top 10 Alignment</p>
          <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
            OWASP LLM Top 10 (2025) control alignment.
          </h1>
          <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
            A transparent control-by-control mapping of how SoterAI reduces runtime risk across
            LLM01 through LLM10 — alongside the exact boundaries that remain your application&apos;s
            responsibility.
          </p>

          <div className="pt-kpi-grid" aria-label="OWASP alignment summary">
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Categories Mapped</span>
              <span className="pt-kpi-value">10 / 10</span>
              <span className="pt-kpi-note">LLM01 through LLM10 documented</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Direct Runtime</span>
              <span className="pt-kpi-value">5 risks</span>
              <span className="pt-kpi-note">LLM01, LLM02, LLM05, LLM06, LLM07</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Layered / Partial</span>
              <span className="pt-kpi-value">4 risks</span>
              <span className="pt-kpi-note">LLM04, LLM08, LLM09, LLM10</span>
            </div>
            <div className="pt-kpi-card pt-kpi-card--warn">
              <span className="pt-kpi-label">Status</span>
              <span className="pt-kpi-value">Alignment</span>
              <span className="pt-kpi-note">Practical guidance — not certification</span>
            </div>
          </div>

          <div className="sa-actions" style={{ marginTop: 'var(--sa-space-5)' }}>
            <SaLinkButton href="/compliance" variant="primary">
              View Compliance Hub
            </SaLinkButton>
            <SaLinkButton href="/trust" variant="secondary">
              Inspect Trust Center
            </SaLinkButton>
          </div>
        </header>

        <section className="sa-section" aria-label="Alignment disclaimer">
          <Callout kind="limit" title="Alignment guide, not certification">
            OWASP LLM Top 10 alignment describes how SoterAI runtime controls map onto industry risk
            categories. It is not a third-party certification or guarantee of complete protection.
            See <Link className="sa-link" href="/limitations">Known limitations</Link> for observed
            detection gaps.
          </Callout>
        </section>

        <section className="sa-section" aria-labelledby="owasp-summary-table">
          <h2 id="owasp-summary-table" className="sa-h2">
            At-a-glance control matrix
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <DataTable
              caption="SoterAI runtime alignment across OWASP LLM Top 10 (LLM01–LLM10)"
              columns={[
                { key: 'code', header: 'ID' },
                { key: 'name', header: 'Risk Category' },
                { key: 'coverageLabel', header: 'Coverage Level' },
                { key: 'controls', header: 'SoterAI Control' },
              ]}
              rows={OWASP_MATRIX.map((r) => ({ code: r.code, name: r.name, coverageLabel: r.coverageLabel, controls: r.controls }))}
            />
          </div>
        </section>

        <section className="sa-section" aria-labelledby="owasp-detail-cards">
          <h2 id="owasp-detail-cards" className="sa-h2">
            Detailed mapping &amp; residual boundaries
          </h2>
          <div className="pt-bento" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))' }}>
            {OWASP_MATRIX.map((row) => (
              <article key={row.code} id={row.code.toLowerCase()} className="pt-card">
                <div className="pt-card__head">
                  <span className="pt-badge pt-badge--accent">{row.code}</span>
                  <span
                    className={`pt-badge ${
                      row.coverage === 'direct'
                        ? 'pt-badge--direct'
                        : row.coverage === 'partial'
                          ? 'pt-badge--partial'
                          : 'pt-badge--shared'
                    }`}
                  >
                    {row.coverageLabel}
                  </span>
                </div>
                <h3 className="pt-card__title">{row.name}</h3>
                <p className="pt-card__body">
                  <strong>Control:</strong> {row.controls}
                </p>
                <p className="pt-card__body" style={{ fontSize: '0.875rem' }}>
                  <strong>Boundary / Limit:</strong> {row.limit}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="sa-section" aria-labelledby="owasp-faq-heading">
          <h2 id="owasp-faq-heading" className="sa-h2">
            OWASP alignment FAQ
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <Faq items={OWASP_FAQ} />
          </div>
        </section>

        <ProofTrustCta
          eyebrow="Put OWASP controls into production"
          title="Test LLM01–LLM07 runtime guards in under two minutes."
          description="Try live prompt-injection and PII redaction in the playground, or review SOC 2 and ISO 27001 readiness documentation in the Compliance Hub."
        />
      </main>
    </SaRoot>
  );
}
