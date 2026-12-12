import type { Metadata } from 'next';
import Link from 'next/link';
import { PLAYGROUND_CTA_LABEL } from '@/lib/marketing/cta';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { DataTable, SaLinkButton, StatusBadge, type Status } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { SITE_URL, breadcrumbList } from '@/lib/seo/schema';
import '@/components/sa/enterprise-pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'Integrations: n8n, Make, Zapier, SDKs, IDE & Edge',
  description:
    'Connect SoterAI across n8n (n8n-nodes-soterai), Make, Zapier, JS/Python/Next.js SDKs, VS Code & Open VSX IDE Guard, and Microsoft Edge Browser Guard.',
  path: '/integrations',
});

interface Row {
  name: string;
  href: string;
  status: Status | null;
  does: string;
  note: string;
}

const WORKFLOWS: Row[] = [
  {
    name: 'n8n',
    href: '/integrations/n8n',
    status: 'Beta',
    does: 'Official community node that routes prompts and replies into Safe and Flagged branches inside n8n.',
    note: 'Package n8n-nodes-soterai (v3). Supports zero-key local engine or Cloud API.',
  },
  {
    name: 'Make',
    href: '/integrations/make',
    status: 'Beta',
    does: 'Calls the SoterAI API from a Make scenario through the HTTP module before and after AI steps.',
    note: 'HTTP integration guide, not a native Make app.',
  },
  {
    name: 'Zapier',
    href: '/integrations/zapier',
    status: 'Beta',
    does: 'Checks input prompts and model outputs inside a Zapier AI workflow.',
    note: 'HTTP integration guide, not a native Zapier app.',
  },
];

const CODE: Row[] = [
  {
    name: 'REST API',
    href: '/docs/rest-api',
    status: 'Stable',
    does: 'Works from any backend language or platform that can send an authenticated HTTPS request.',
    note: 'Needs an API key.',
  },
  {
    name: 'JavaScript and TypeScript SDK',
    href: '/docs/js',
    status: 'Stable',
    does: 'Check input, check output, redact PII, and enforce block decisions. Compatible with LangChain.',
    note: 'Package @soterai/core.',
  },
  {
    name: 'Python SDK',
    href: '/docs/python',
    status: 'Stable',
    does: 'Provides a protect_chat helper that wraps LLM calls with pre- and post-generation checks.',
    note: 'Package soter.',
  },
  {
    name: 'Next.js and the Vercel AI SDK',
    href: '/docs/nextjs',
    status: 'Stable',
    does: 'Server-side route middleware for Next.js applications calling LLMs.',
    note: 'Streaming latency is not separately benchmarked.',
  },
  {
    name: 'FastAPI',
    href: '/docs/fastapi',
    status: 'Stable',
    does: 'Python middleware for FastAPI services exposing AI endpoints.',
    note: 'See docs for current version requirements.',
  },
  {
    name: 'Express',
    href: '/docs/express',
    status: 'Stable',
    does: 'Node.js middleware for Express routes calling external or local models.',
    note: 'See docs for current version requirements.',
  },
  {
    name: 'WordPress',
    href: '/docs/wordpress',
    status: null,
    does: 'Plugin integration for WordPress sites running AI assistants.',
    note: 'No formal maturity rating published. Review docs before production reliance.',
  },
];

const EDITORS: Row[] = [
  {
    name: 'IDE Guard',
    href: '/extensions/ide',
    status: 'Beta',
    does: 'Masks .env secrets on disk and injects real values in memory across VS Code and Open VSX editors.',
    note: 'v1.3.1 on VS Code Marketplace & Open VSX (VS Code, Cursor, Windsurf, Kiro, Antigravity, VSCodium).',
  },
  {
    name: 'Browser Guard',
    href: '/extensions/browser',
    status: 'Beta',
    does: 'Local-first prompt inspection, PII redaction preview, and policy visibility in Microsoft Edge.',
    note: 'Available and tested on Microsoft Edge only.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Do all SoterAI integrations enforce the same detection rules?',
    a: 'Yes. Whether you integrate through the REST API, JavaScript/Python SDKs, n8n, IDE Guard, or Microsoft Edge Browser Guard, policies and detection categories follow one unified security contract.',
  },
  {
    q: 'Which integrations are production-ready (Stable) vs Beta?',
    a: 'The REST API, JavaScript/TypeScript SDK (@soterai/core), Python SDK (soter), and Next.js/FastAPI/Express middleware are Stable. IDE Guard, Microsoft Edge Browser Guard, and n8n/Make/Zapier workflow integrations are Beta.',
  },
  {
    q: 'Can I use SoterAI with n8n without an API key?',
    a: 'Yes. The n8n-nodes-soterai v3 community node includes a zero-key local detection engine for prompt injection and India PII redaction, and also supports SoterAI Cloud API mode when you need centralized audit logs.',
  },
  {
    q: 'Which browsers and IDEs are currently supported?',
    a: 'Browser Guard is available for Microsoft Edge only. IDE Guard v1.3.1 is published on both VS Code Marketplace and Open VSX for VS Code, Cursor, Windsurf, Kiro, Antigravity IDE, and VSCodium.',
  },
];

const integrationSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'SoterAI Security Integrations',
    url: `${SITE_URL}/integrations`,
    itemListElement: [...WORKFLOWS, ...CODE, ...EDITORS].map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: `${SITE_URL}${item.href}`,
    })),
  },
  faqJsonLd(FAQS),
  breadcrumbList([
    { name: 'Home', path: '/' },
    { name: 'Integrations', path: '/integrations' },
  ]),
];

function table(caption: string, rows: Row[]) {
  return (
    <DataTable
      caption={caption}
      columns={[
        { key: 'name', header: 'Integration' },
        { key: 'status', header: 'Status' },
        { key: 'does', header: 'What it does' },
        { key: 'note', header: 'Scope & package' },
      ]}
      rows={rows.map((r) => ({
        name: (
          <Link className="sa-link" href={r.href}>
            {r.name}
          </Link>
        ),
        status: r.status ? <StatusBadge status={r.status} /> : 'Not rated',
        does: r.does,
        note: r.note,
      }))}
    />
  );
}

export default function IntegrationsPage() {
  return (
    <SaRoot>
      <JsonLd data={integrationSchemas} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-7) var(--sa-space-9)' }}>
        <nav className="ep-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">SoterAI</Link>
          <span aria-hidden="true">/</span>
          <span>Integrations</span>
        </nav>

        <header className="ep-hero">
          <div>
            <div className="ep-eyebrow-row">
              <span className="ep-pill ep-pill--accent">Integrations Hub</span>
              <span className="ep-pill">One Policy · Every Surface</span>
            </div>
            <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-2)' }}>
              Put the check where your team already works.
            </h1>
            <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
              Enforce one AI security engine across backend SDKs, n8n/Make/Zapier workflows, VS Code &amp; Open VSX
              editors, and Microsoft Edge. Every integration lists its real maturity status and known scope boundary.
            </p>
            <div className="sa-hero__actions">
              <SaLinkButton href="/docs/quickstart" large>
                Open the quickstart →
              </SaLinkButton>
              <SaLinkButton href="/playground" variant="secondary">
                {PLAYGROUND_CTA_LABEL}
              </SaLinkButton>
            </div>

            <div className="ep-kpis" aria-label="Integration coverage summary">
              <div className="ep-kpi">
                <span className="ep-kpi__value">Stable API &amp; SDKs</span>
                <span className="ep-kpi__label">REST, @soterai/core, Python, Next.js, FastAPI &amp; Express</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Workflows &amp; IDEs</span>
                <span className="ep-kpi__label">n8n-nodes-soterai, Make, Zapier &amp; IDE Guard v1.3.1</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Microsoft Edge</span>
                <span className="ep-kpi__label">Local-first Browser Guard for supported AI web tools</span>
              </div>
            </div>
          </div>

          <aside className="ep-console" aria-label="Unified SoterAI policy routing overview">
            <div className="ep-console__bar">
              <span className="ep-console__title">
                <span className="ep-console__dot" aria-hidden="true" />
                Unified Enforcement Matrix
              </span>
              <span className="ep-pill ep-pill--allow">ACTIVE</span>
            </div>
            <div className="ep-console__body">
              <div className="ep-console__block">
                <div className="ep-console__label">Connected Surfaces</div>
                <pre className="ep-console__code">
{`[Stable] REST API / @soterai/core / soter (Python)
[Beta]   n8n-nodes-soterai · Make · Zapier
[Beta]   IDE Guard v1.3.1 (VS Code & Open VSX)
[Beta]   Browser Guard (Microsoft Edge)`}
                </pre>
              </div>
              <div className="ep-console__meta">
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">Local-First Options</div>
                  <div className="ep-console__meta-val">IDE · Edge · n8n Local</div>
                </div>
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">Audit Evidence</div>
                  <div className="ep-console__meta-val">Redacted Metadata</div>
                </div>
              </div>
            </div>
            <div className="ep-console__foot">
              <span>Zero vendor lock-in</span>
              <span>Any LLM provider</span>
            </div>
          </aside>
        </header>

        <section className="sa-section" aria-labelledby="featured-surfaces">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Fastest Paths</p>
            <h2 className="sa-h2" id="featured-surfaces" style={{ marginTop: 'var(--sa-space-2)' }}>
              Start with our flagship integrations
            </h2>
          </div>
          <ul className="ep-grid-3">
            <li className="ep-card ep-card--featured">
              <div className="ep-card__top">
                <span className="ep-card__index">01 · EDITORS</span>
                <StatusBadge status="Beta" />
              </div>
              <h3 className="ep-card__title">IDE Guard v1.3.1</h3>
              <p className="ep-card__body">
                Keep <code style={{ fontFamily: 'var(--sa-font-mono)' }}>.env</code> secrets masked on disk while
                hydrating local apps in memory across VS Code, Cursor, Windsurf, Kiro, Antigravity &amp; VSCodium.
              </p>
              <div className="ep-card__footer">
                <span>VS Code + Open VSX</span>
                <Link href="/extensions/ide" className="ep-card__link">
                  Install IDE Guard →
                </Link>
              </div>
            </li>
            <li className="ep-card">
              <div className="ep-card__top">
                <span className="ep-card__index">02 · WORKFLOWS</span>
                <StatusBadge status="Beta" />
              </div>
              <h3 className="ep-card__title">n8n Community Node</h3>
              <p className="ep-card__body">
                Drop <code style={{ fontFamily: 'var(--sa-font-mono)' }}>n8n-nodes-soterai</code> before your AI
                Agent to block prompt injection and redact PAN/UPI locally or via Cloud API.
              </p>
              <div className="ep-card__footer">
                <span>Safe / Flagged routing</span>
                <Link href="/integrations/n8n" className="ep-card__link">
                  View n8n guide →
                </Link>
              </div>
            </li>
            <li className="ep-card">
              <div className="ep-card__top">
                <span className="ep-card__index">03 · BROWSER</span>
                <StatusBadge status="Beta" />
              </div>
              <h3 className="ep-card__title">Browser Guard (Edge)</h3>
              <p className="ep-card__body">
                Inspect prompts, preview secret and PII redaction, and review cached org policy locally inside
                Microsoft Edge before submitting to AI web tools.
              </p>
              <div className="ep-card__footer">
                <span>Microsoft Edge only</span>
                <Link href="/extensions/browser" className="ep-card__link">
                  Install for Edge →
                </Link>
              </div>
            </li>
          </ul>
        </section>

        <section className="sa-section" aria-labelledby="workflows">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Automation</p>
            <h2 className="sa-h2" id="workflows" style={{ marginTop: 'var(--sa-space-2)' }}>
              Automation workflows
            </h2>
            <p className="sa-body sa-muted" style={{ marginTop: 'var(--sa-space-2)' }}>
              Guard steps for teams building with n8n, Make, or Zapier. Interfaces may evolve while in Beta.
            </p>
          </div>
          {table('Automation workflow integrations and their status', WORKFLOWS)}
        </section>

        <section className="sa-section" aria-labelledby="code">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Application Layer</p>
            <h2 className="sa-h2" id="code" style={{ marginTop: 'var(--sa-space-2)' }}>
              Code, SDKs and frameworks
            </h2>
          </div>
          {table('SDK and framework integrations and their status', CODE)}
        </section>

        <section className="sa-section" aria-labelledby="editors">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Workstations</p>
            <h2 className="sa-h2" id="editors" style={{ marginTop: 'var(--sa-space-2)' }}>
              Editors and browsers
            </h2>
          </div>
          {table('Editor and browser extensions and their status', EDITORS)}
        </section>

        <section className="sa-section" aria-labelledby="faq">
          <div className="sa-section__head">
            <p className="sa-eyebrow">FAQ</p>
            <h2 className="sa-h2" id="faq" style={{ marginTop: 'var(--sa-space-2)' }}>
              Frequently asked questions
            </h2>
          </div>
          <Faq items={FAQS} />
        </section>

        <section className="ep-closing" aria-labelledby="missing">
          <div className="ep-closing__copy">
            <p className="sa-eyebrow">Custom Stack</p>
            <h2 className="sa-h2" id="missing" style={{ marginTop: 'var(--sa-space-2)' }}>
              Not on the list?
            </h2>
            <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
              Any service that can send HTTPS requests can call the{' '}
              <Link className="sa-link" href="/docs/rest-api">
                REST API
              </Link>
              . Review maturity definitions on the{' '}
              <Link className="sa-link" href="/limitations">
                limits page
              </Link>
              .
            </p>
          </div>
          <div className="ep-closing__actions">
            <SaLinkButton href="/docs/rest-api" large>
              Read REST API docs →
            </SaLinkButton>
            <SaLinkButton href="/contact" variant="secondary">
              Request an integration
            </SaLinkButton>
          </div>
        </section>
      </main>
    </SaRoot>
  );
}
