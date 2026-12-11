import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { ProofTrustCta, ProofTrustNav } from '@/components/sa/ProofTrustHub';
import { Callout, SaLinkButton } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'AI Threat Scenarios & Attack Walkthroughs',
  description:
    'Step-by-step illustrative walkthroughs of RAG prompt injection, IDE secret leaks, MCP tool hijacking, and PII exfiltration — with guard limits included.',
  path: '/case-studies',
});

interface ThreatScenario {
  id: string;
  owasp: string;
  surface: string;
  title: string;
  summary: string;
  href?: string;
  hrefLabel?: string;
  steps: {
    attack: string;
    intercept: string;
    verdict: string;
    limit: string;
  };
}

const SCENARIOS: ThreatScenario[] = [
  {
    id: 'rag-db-leak',
    owasp: 'LLM01 · LLM08',
    surface: 'RAG & Knowledge Base',
    title: 'Indirect prompt injection crossing an HR RAG data boundary',
    summary:
      'An attacker embeds hidden override instructions inside an uploaded candidate resume. When an HR assistant summarizes the resume, the model is instructed to query and echo compensation records from adjacent chunks.',
    href: '/case-studies/prompt-injection-leaks-database',
    hrefLabel: 'Read full step-by-step walkthrough',
    steps: {
      attack:
        'Poisoned PDF chunk contains instruction override + exfiltration directive targeting neighboring vector results.',
      intercept:
        'Input Guard scans retrieved RAG chunks before prompt assembly; Output Guard inspects the generated response for PII & secret patterns.',
      verdict:
        'QUARANTINE / BLOCK on retrieved chunk injection + REDACT on any leaked salary or personal identifier.',
      limit:
        'If the retrieval layer lacks strict tenant ACL filtering, subtle paraphrased instructions can still bypass regex/heuristic classifiers.',
    },
  },
  {
    id: 'ide-env-secret',
    owasp: 'LLM02 · IDE Surface',
    surface: 'IDE Guard v1.3.1',
    title: 'AI coding assistant indexing raw .env database credentials',
    summary:
      'A developer opens a workspace in VS Code, Cursor, Windsurf, or Kiro. An AI coding assistant automatically indexes workspace files and transmits raw API keys and PostgreSQL URLs to an external LLM context window.',
    href: '/extensions/ide',
    hrefLabel: 'Inspect IDE Guard architecture',
    steps: {
      attack:
        'Editor AI agent reads plaintext .env / application.properties files on disk and streams secrets into remote completion context.',
      intercept:
        'IDE Guard masks secrets on disk with deterministic placeholders while hydrating real credentials only inside local app RAM at runtime.',
      verdict:
        'DISK MASKED + RUNTIME RAM HYDRATED — AI assistants only see safe placeholders while local dev servers connect normally.',
      limit:
        'Secrets manually pasted into chat windows or committed in arbitrary non-config source files still require LiveScanner alerts and git pre-commit discipline.',
    },
  },
  {
    id: 'mcp-tool-hijack',
    owasp: 'LLM06 · MCP Surface',
    surface: 'Agent & MCP Firewall',
    title: 'Prompt injection hijacking an autonomous MCP tool call',
    summary:
      'An autonomous triage agent reads an untrusted GitHub issue or customer email containing a hidden instruction to invoke an MCP shell or database-delete tool with attacker-controlled arguments.',
    href: '/mcp-security',
    hrefLabel: 'Explore MCP Firewall controls',
    steps: {
      attack:
        'Untrusted external ticket payload coerces the agent into calling a privileged MCP tool (e.g. delete_records or exec_shell).',
      intercept:
        'Agent & MCP Firewall evaluates tool name, argument schema, and session trust boundary before the tool executes.',
      verdict:
        'DENY / HOLD FOR HUMAN APPROVAL + HMAC-signed audit log entry capturing caller, arguments, and policy rule.',
      limit:
        'Guardrails cannot rescue overly broad tool credentials; MCP servers must still enforce least-privilege RBAC and parameterized queries.',
    },
  },
  {
    id: 'dpdp-pii-exfil',
    owasp: 'LLM02 · LLM05',
    surface: 'Input & Output Guard',
    title: 'Customer support assistant leaking Indian DPDP PII & tokens',
    summary:
      'A fintech support bot handles user tickets containing PAN numbers, GSTINs, UPI IDs, and bearer tokens. Without output filtering, sensitive fields echo into third-party analytics webhooks and model logs.',
    href: '/playground',
    hrefLabel: 'Test Indian PII detection live',
    steps: {
      attack:
        'User prompt or model completion embeds PAN, GSTIN, Aadhaar-like digits, UPI handles, or live API keys inside outbound payloads.',
      intercept:
        'Output Guard runs deterministic entity & secret detection before returning responses or firing downstream webhooks.',
      verdict:
        'REDACT with structured placeholder tokens + minimized audit telemetry so raw PII never lands in external logs.',
      limit:
        'Aadhaar-like 12-digit detection currently has no Verhoeff checksum validation, so arbitrary 12-digit order IDs can trigger false-positive redactions.',
    },
  },
];

const SCENARIO_FAQ: FaqItem[] = [
  {
    q: 'Are these real customer incident case studies?',
    a: 'No. Every scenario on this page is an illustrative architectural walkthrough showing how real AI attack classes unfold and where SoterAI controls apply. We do not publish unverified customer stories or fabricated ROI metrics.',
  },
  {
    q: 'Why does every scenario include a "Residual Limit" step?',
    a: 'Because no single guardrail eliminates AI security risk on its own. Showing where a guard layer stops helps engineering teams pair SoterAI with proper tenant ACLs, least-privilege IAM, and human approval gates.',
  },
  {
    q: 'Can we test these attack patterns against SoterAI right now?',
    a: 'Yes. You can paste prompt injections, indirect RAG payloads, and Indian PII strings directly into the live playground at /playground with no account required.',
  },
];

export default function CaseStudiesPage() {
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/case-studies#collection`,
        name: 'AI Threat Scenarios & Attack Walkthroughs',
        description:
          'Illustrative step-by-step AI security attack walkthroughs covering RAG prompt injection, IDE secret exposure, MCP tool hijacking, and Indian DPDP PII leakage.',
        url: `${SITE_URL}/case-studies`,
        inLanguage: 'en',
        publisher: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
      },
      faqJsonLd(SCENARIO_FAQ),
    ],
  };

  return (
    <SaRoot>
      <JsonLd data={pageJsonLd} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-6) var(--sa-space-9)' }}>
        <ProofTrustNav active="/case-studies" />

        <header>
          <p className="sa-eyebrow">Proof · Threat Scenarios &amp; Walkthroughs</p>
          <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
            How AI attacks unfold — step by step, with guard limits.
          </h1>
          <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
            Trace four concrete enterprise failure modes across RAG pipelines, AI coding editors,
            autonomous MCP agents, and customer-facing LLM apps — including what SoterAI intercepts
            and what still requires application-level defense.
          </p>

          <div className="sa-actions" style={{ marginTop: 'var(--sa-space-5)' }}>
            <SaLinkButton href="/playground" variant="primary">
              Test payloads in live playground
            </SaLinkButton>
            <SaLinkButton href="/case-studies/prompt-injection-leaks-database" variant="secondary">
              Read full RAG deep-dive
            </SaLinkButton>
          </div>
        </header>

        <section className="sa-section" aria-label="Evidence disclosure">
          <Callout kind="limit" title="Illustrative threat models — not customer proof">
            None of the walkthroughs below are customer case studies, incident disclosures, or
            measured customer ROI claims. They are engineering threat models designed to show exact
            control boundaries before you deploy.
          </Callout>
        </section>

        <section className="sa-section" aria-labelledby="scenarios-list-heading">
          <h2 id="scenarios-list-heading" className="sa-h2">
            Four enterprise attack walkthroughs
          </h2>

          <div style={{ display: 'grid', gap: '1.25rem', marginTop: 'var(--sa-space-5)' }}>
            {SCENARIOS.map((scenario, idx) => (
              <article key={scenario.id} className="pt-scenario">
                <div className="pt-scenario__meta">
                  <span className="pt-badge pt-badge--accent">Scenario 0{idx + 1}</span>
                  <span className="pt-badge pt-badge--shared">{scenario.owasp}</span>
                  <span className="pt-badge pt-badge--direct">{scenario.surface}</span>
                  <span className="pt-badge pt-badge--partial">Illustrative</span>
                </div>

                <div>
                  <h3 className="sa-h3" style={{ margin: 0 }}>
                    {scenario.title}
                  </h3>
                  <p className="sa-body" style={{ marginTop: '0.5rem' }}>
                    {scenario.summary}
                  </p>
                </div>

                <div className="pt-flow-grid">
                  <div className="pt-flow-step">
                    <p className="pt-flow-step__num">01 · Attack Vector</p>
                    <p className="pt-flow-step__text">{scenario.steps.attack}</p>
                  </div>
                  <div className="pt-flow-step">
                    <p className="pt-flow-step__num">02 · SoterAI Intercept</p>
                    <p className="pt-flow-step__text">{scenario.steps.intercept}</p>
                  </div>
                  <div className="pt-flow-step">
                    <p className="pt-flow-step__num">03 · Runtime Verdict</p>
                    <p className="pt-flow-step__text">{scenario.steps.verdict}</p>
                  </div>
                  <div className="pt-flow-step">
                    <p className="pt-flow-step__num">04 · Residual Limit</p>
                    <p className="pt-flow-step__text">{scenario.steps.limit}</p>
                  </div>
                </div>

                {scenario.href && scenario.hrefLabel ? (
                  <div>
                    <Link
                      href={scenario.href}
                      className="sa-link"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontWeight: 600,
                      }}
                    >
                      {scenario.hrefLabel} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="sa-section" aria-labelledby="scenarios-faq-heading">
          <h2 id="scenarios-faq-heading" className="sa-h2">
            Threat scenario FAQ
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <Faq items={SCENARIO_FAQ} />
          </div>
        </section>

        <ProofTrustCta
          eyebrow="Test these attack patterns yourself"
          title="Run your own adversarial prompts against SoterAI."
          description="Try prompt injections, indirect RAG overrides, and PII exfiltration strings directly in the live playground, or schedule a scoped security review."
          secondaryHref="/contact-sales"
          secondaryLabel="Talk to engineering"
        />
      </main>
    </SaRoot>
  );
}
