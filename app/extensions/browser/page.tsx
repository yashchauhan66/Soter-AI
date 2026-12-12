import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { Callout, DataTable, SaLinkButton, StatusBadge } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { ORGANIZATION_ID, SITE_NAME, SITE_URL, breadcrumbList } from '@/lib/seo/schema';
import { STATUS_MEANING, SURFACES } from '@/lib/sa/surfaces';
import '@/components/sa/enterprise-pages.css';

const browserSurface = SURFACES.find((surface) => surface.href === '/extensions/browser')!;

export const metadata: Metadata = buildMetadata({
  title: 'Browser Guard for Microsoft Edge',
  description:
    'SoterAI Browser Guard (Beta) inspects prompts, previews secret & India PII redaction, and surfaces policy status locally inside Microsoft Edge.',
  path: '/extensions/browser',
});

const CAPABILITIES = [
  {
    index: '01',
    title: 'Prompt injection & jailbreak checks',
    copy: 'Inspects supplied text on supported AI pages for recognized injection, override, and data-exfiltration patterns before submission. Coverage depends on the page adapter and the text it can inspect.',
  },
  {
    index: '02',
    title: 'In-browser secret & PII redaction preview',
    copy: 'Highlights API keys, credentials, and Indian PII (PAN, Aadhaar, UPI) locally and generates a cleaned safe rewrite you can review before sending. Detection can miss novel formats or flag benign strings.',
  },
  {
    index: '03',
    title: 'Offline-cached organization policy',
    copy: 'Displays cached policy state, risk thresholds, and approval requirements directly inside the Microsoft Edge side panel so teams can verify send paths in their own configuration.',
  },
  {
    index: '04',
    title: 'Scoped AI-use visibility',
    copy: 'Surfaces supported AI page activity and unapproved-tool signals for audit metadata. This covers supported extension adapters only, not every browser tab or desktop application.',
  },
];

const PIPELINE = [
  {
    step: 'Stage 01 · Capture',
    title: 'Inspect locally in Microsoft Edge',
    body: 'When a user drafts a prompt on a supported AI page, the Edge extension evaluates text locally in the browser first without uploading the raw prompt by default.',
  },
  {
    step: 'Stage 02 · Redact or Block',
    title: 'Preview safe rewrite & policy verdict',
    body: 'Detected secrets, PAN/Aadhaar/UPI values, or injection patterns are highlighted in the side panel with a deterministic verdict and a cleaned rewrite.',
  },
  {
    step: 'Stage 03 · Audit Metadata',
    title: 'Record redacted evidence',
    body: 'Only decision metadata, risk score, category, and redacted previews are emitted to the audit trail when org reporting is enabled.',
  },
];

const PRIVACY_PROOF = [
  { label: 'Raw prompt to SoterAI', value: 'Not sent by default' },
  { label: 'Scanning location', value: 'In your Microsoft Edge browser first' },
  { label: 'Stored locally', value: 'Redacted preview, safe rewrite, hashes, policy cache' },
  { label: 'Backend audit event', value: 'Metadata, decision, risk score, redacted preview' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Which browser is SoterAI Browser Guard available for right now?',
    a: 'SoterAI Browser Guard is currently available and tested exclusively for Microsoft Edge.',
  },
  {
    q: 'Does Browser Guard send raw employee prompts to SoterAI servers?',
    a: 'No. By default, scanning runs locally in Microsoft Edge first. Raw prompts are not sent to SoterAI; only redacted previews, risk scores, and decision metadata are recorded when audit logging is configured.',
  },
  {
    q: 'Does Browser Guard replace the AI provider privacy settings?',
    a: 'No. Submitting a prompt to an AI tool still shares the submitted text with that AI provider. Browser Guard helps catch and redact sensitive values before submission, not after.',
  },
  {
    q: 'How can an enterprise security team deploy Browser Guard across Microsoft Edge workstations?',
    a: 'Security teams can download the verified extension package from the SoterAI admin console, load it into Microsoft Edge, and enroll workstations with an organization code for cached offline policy enforcement.',
  },
];

const browserSchema = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${SITE_NAME} Browser Guard for Microsoft Edge`,
    url: `${SITE_URL}/extensions/browser`,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Microsoft Edge',
    provider: { '@id': ORGANIZATION_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Local-first Microsoft Edge extension that scans AI prompts for injection, secrets, and PII before sending to AI tools.',
  },
  faqJsonLd(FAQS),
  breadcrumbList([
    { name: 'Home', path: '/' },
    { name: 'Integrations', path: '/integrations' },
    { name: 'Browser Guard (Microsoft Edge)', path: '/extensions/browser' },
  ]),
];

export default function BrowserExtensionPage() {
  return (
    <SaRoot>
      <JsonLd data={browserSchema} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-7) var(--sa-space-9)' }}>
        <nav className="ep-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">SoterAI</Link>
          <span aria-hidden="true">/</span>
          <Link href="/integrations">Integrations</Link>
          <span aria-hidden="true">/</span>
          <span>Browser Guard</span>
        </nav>

        <header className="ep-hero">
          <div>
            <div className="ep-eyebrow-row">
              <span className="ep-pill ep-pill--accent">Microsoft Edge Exclusive</span>
              <StatusBadge status={browserSurface.status} />
              <span className="ep-pill">Local-First Engine</span>
            </div>

            <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-2)' }}>
              Inspect and redact AI prompts before they leave Microsoft Edge.
            </h1>

            <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
              SoterAI Browser Guard adds browser-local prompt scanning, secret and PII redaction previews, and cached
              organization policy visibility on supported AI web tools. Currently available and runtime-tested for
              Microsoft Edge only.
            </p>

            <div className="sa-hero__actions">
              <SaLinkButton href="/extensions/browser/edge" large>
                Install for Microsoft Edge →
              </SaLinkButton>
              <SaLinkButton href="#privacy" variant="secondary">
                Inspect Data Boundary
              </SaLinkButton>
            </div>

            <div className="ep-kpis" aria-label="Browser Guard specifications">
              <div className="ep-kpi">
                <span className="ep-kpi__value">Microsoft Edge</span>
                <span className="ep-kpi__label">Available exclusively for Microsoft Edge (Manifest V3)</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Local-First</span>
                <span className="ep-kpi__label">Scans in-browser before prompt submission</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Metadata Only</span>
                <span className="ep-kpi__label">Raw prompts are not sent to SoterAI by default</span>
              </div>
            </div>
          </div>

          <aside className="ep-console" aria-label="Live Microsoft Edge Browser Guard inspection preview">
            <div className="ep-console__bar">
              <span className="ep-console__title">
                <span className="ep-console__dot" aria-hidden="true" />
                Edge Side Panel · SoterAI Browser Guard
              </span>
              <span className="ep-pill ep-pill--redact">REDACT</span>
            </div>
            <div className="ep-console__body">
              <div className="ep-console__block">
                <div className="ep-console__label">Draft prompt intercepted on supported AI page</div>
                <pre className="ep-console__code">
                  {`Summarize this invoice for PAN ABCDE1234F using key sk-live-9f82a4...`}
                </pre>
              </div>
              <div className="ep-console__block">
                <div className="ep-console__label">Safe rewrite preview (ready to copy or apply)</div>
                <pre className="ep-console__code">
                  {`Summarize this invoice for PAN [REDACTED_PAN] using key [REDACTED_API_KEY]`}
                </pre>
              </div>
              <div className="ep-console__meta">
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">Matched Detectors</div>
                  <div className="ep-console__meta-val">INDIA_PAN · API_SECRET</div>
                </div>
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">Execution Mode</div>
                  <div className="ep-console__meta-val">Browser-Local · Offline Policy</div>
                </div>
              </div>
            </div>
            <div className="ep-console__foot">
              <span>Raw prompt upload: Disabled</span>
              <span>Target: Microsoft Edge</span>
            </div>
          </aside>
        </header>

        <div className="ep-summary">
          <p className="ep-summary__label">Executive summary</p>
          <p className="ep-summary__text">
            <strong>SoterAI Browser Guard</strong> is a local-first Microsoft Edge extension (Beta) that checks AI
            prompts for injection, API keys, and sensitive personal data before text reaches external AI tools.{' '}
            {STATUS_MEANING.find((item) => item.status === browserSurface.status)?.meaning}
          </p>
        </div>

        <section className="sa-section" aria-labelledby="edge-deployment">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Deployment</p>
            <h2 className="sa-h2" id="edge-deployment" style={{ marginTop: 'var(--sa-space-2)' }}>
              Deploy on Microsoft Edge
            </h2>
            <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
              Browser Guard is currently available exclusively for Microsoft Edge. Choose individual pilot setup or
              managed enterprise workstation enrollment.
            </p>
          </div>
          <ul className="ep-grid-2">
            <li className="ep-card ep-card--featured">
              <div className="ep-card__top">
                <span className="ep-card__index">MICROSOFT EDGE · INDIVIDUAL &amp; PILOT</span>
                <span className="ep-pill ep-pill--allow">Available Now</span>
              </div>
              <h3 className="ep-card__title">Microsoft Edge Extension</h3>
              <p className="ep-card__body">
                Follow the Microsoft Edge installation guide to load Browser Guard, pin the side panel, and verify
                local prompt redaction with non-sensitive sample text.
              </p>
              <div className="ep-card__footer">
                <span>Edge Add-ons / Unpacked MV3</span>
                <Link href="/extensions/browser/edge" className="ep-card__link">
                  Install for Microsoft Edge →
                </Link>
              </div>
            </li>
            <li className="ep-card">
              <div className="ep-card__top">
                <span className="ep-card__index">ENTERPRISE ROLLOUT</span>
                <span className="ep-pill">Managed Policy</span>
              </div>
              <h3 className="ep-card__title">Managed Microsoft Edge Fleet</h3>
              <p className="ep-card__body">
                Distribute the extension package from your admin console, enroll browsers with an organization code,
                and enforce cached offline guardrails across engineering and operations teams.
              </p>
              <div className="ep-card__footer">
                <span>Org enrollment &amp; audit trail</span>
                <Link href="/contact-sales" className="ep-card__link">
                  Talk to security engineering →
                </Link>
              </div>
            </li>
          </ul>
        </section>

        <section className="sa-section" aria-labelledby="how-it-works">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Architecture</p>
            <h2 className="sa-h2" id="how-it-works" style={{ marginTop: 'var(--sa-space-2)' }}>
              How Browser Guard operates in three stages
            </h2>
          </div>
          <ol className="ep-pipeline">
            {PIPELINE.map((item) => (
              <li key={item.step} className="ep-pipeline__item">
                <span className="ep-pipeline__step">{item.step}</span>
                <h3 className="ep-pipeline__title">{item.title}</h3>
                <p className="ep-pipeline__body">{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="sa-section" aria-labelledby="checks">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Controls</p>
            <h2 className="sa-h2" id="checks" style={{ marginTop: 'var(--sa-space-2)' }}>
              Checks and controls you can inspect
            </h2>
            <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
              Use the Microsoft Edge side panel to review scan history, cached policy status, and redaction previews.
              Validate the actual send path on each AI tool you plan to use.
            </p>
          </div>
          <ul className="ep-grid-2">
            {CAPABILITIES.map((item) => (
              <li key={item.title} className="ep-card">
                <span className="ep-card__index">{item.index}</span>
                <h3 className="ep-card__title">{item.title}</h3>
                <p className="ep-card__body">{item.copy}</p>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 'var(--sa-space-5)' }}>
            <Callout kind="limit" title="Limited browser and page coverage">
              {browserSurface.gap} Page DOM changes, unsupported AI tools, and direct API or desktop paths that bypass
              Microsoft Edge leave text unchecked. A scan result does not guarantee that a prompt is harmless or that
              a secret cannot leave the machine.
            </Callout>
          </div>
        </section>

        <section className="sa-section" aria-labelledby="privacy">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Data Boundary</p>
            <h2 className="sa-h2" id="privacy" style={{ marginTop: 'var(--sa-space-2)' }}>
              What does SoterAI receive by default?
            </h2>
            <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
              Browser Guard runs local-first scanning inside Microsoft Edge and avoids retaining raw prompt text by
              default. Review your policy and any optional cloud settings before handling sensitive data.
            </p>
          </div>
          <DataTable
            caption="Browser Guard default data boundary"
            columns={[
              { key: 'label', header: 'Data path' },
              { key: 'value', header: 'Default behavior' },
            ]}
            rows={PRIVACY_PROOF}
          />
          <p className="sa-body" style={{ marginTop: 'var(--sa-space-5)' }}>
            This table describes the extension&apos;s SoterAI data path, not the AI provider&apos;s. Sending a prompt
            to an AI tool still shares it with that tool. Browser Guard does not replace the provider&apos;s privacy
            controls or your internal access policy.
          </p>
          <div className="sa-hero__actions">
            <SaLinkButton href="/privacy" variant="secondary">
              Read privacy policy ↗
            </SaLinkButton>
          </div>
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

        <section className="ep-closing" aria-labelledby="other-surfaces">
          <div className="ep-closing__copy">
            <p className="sa-eyebrow">Defense in Depth</p>
            <h2 className="sa-h2" id="other-surfaces" style={{ marginTop: 'var(--sa-space-2)' }}>
              Pair Microsoft Edge protection with IDE and API guards
            </h2>
            <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
              IDE Guard, workflow guards, and the REST API have different maturity and coverage boundaries. Layer them
              across the paths your teams actually use.
            </p>
          </div>
          <div className="ep-closing__actions">
            <SaLinkButton href="/extensions/ide" variant="secondary">
              IDE Guard
            </SaLinkButton>
            <SaLinkButton href="/integrations" variant="secondary">
              Integrations
            </SaLinkButton>
            <SaLinkButton href="/docs/rest-api" variant="secondary">
              REST API
            </SaLinkButton>
          </div>
        </section>
      </main>
    </SaRoot>
  );
}

