import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { PricingComparison, PricingPlans } from '@/components/sa/PricingPlans';
import { Callout, DataTable, SaLinkButton, StatusBadge } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { BILLING_NOTE, PLANS, PLANS_STATEMENT } from '@/lib/sa/pricing';
import { pricingOffersLd } from '@/lib/sa/pricing-schema';
import { STATUS_MEANING, SURFACES } from '@/lib/sa/surfaces';
import { safeJsonLd } from '@/lib/seo/jsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import '@/components/sa/enterprise-pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'AI Security Pricing: Free to Enterprise',
  description:
    'Plans from INR 0. Every plan runs the same detection engine. Start free, upgrade when you need higher check volume, longer audit retention, or team controls.',
  path: '/pricing',
  ogTitle: 'Pricing: Free, Starter, Pro, Agency, Enterprise | SoterAI',
  ogDescription: 'Every plan runs the same detection engine. Higher plans raise limits and add team controls.',
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://soterai.in';

const FAQ: FaqItem[] = [
  {
    q: 'What counts as a security check?',
    a: 'Each API call to an input, output, PII, RAG or grounding guard endpoint counts as one check. Calls made through an integration count the same way.',
  },
  {
    q: 'Are all integrations production ready?',
    a: 'No. Each surface has its own status. The API and audit evidence are Stable. Browser Guard (Microsoft Edge), IDE Guard, and the n8n, Make and Zapier nodes are Beta. MCP and agent guard is Labs.',
  },
  {
    q: 'Does SoterAI store my prompts or AI outputs?',
    a: 'Audit records store metadata such as risk scores, categories, timestamps and actions. On redaction paths the design avoids keeping raw prompts, secrets and outputs. Self-hosting keeps all of it on your own systems.',
  },
  {
    q: 'Can I pay from outside India?',
    a: 'Paid plans are billed in Indian rupees through Razorpay. Contact sales to confirm available payment methods for your country before purchasing. The Free plan does not require a payment.',
  },
  {
    q: 'Does it replace human security review?',
    a: 'No. It lowers risk and it misses things. It does not replace human review, secure design, monitoring or incident response.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/pricing#webpage`,
      url: `${siteUrl}/pricing`,
      name: 'AI Security Pricing: Free to Enterprise',
      isPartOf: { '@id': `${siteUrl}#website` },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/pricing#application`,
      name: 'SoterAI',
      applicationCategory: 'SecurityApplication',
      description:
        'The AI security command layer: checks prompts and replies, redacts secrets and personal data, and holds risky agent actions.',
      url: `${siteUrl}/pricing`,
      offers: pricingOffersLd(PLANS, siteUrl),
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl}/pricing` },
    },
    (() => {
      const { ['@context']: _ctx, ...rest } = faqJsonLd(FAQ) as Record<string, unknown>;
      return { '@id': `${siteUrl}/pricing#faq`, ...rest };
    })(),
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${siteUrl}/pricing` },
      ],
    },
  ],
};

export default function PricingPage() {
  return (
    <SaRoot>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-7) var(--sa-space-9)' }}>
        <nav className="ep-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">SoterAI</Link>
          <span aria-hidden="true">/</span>
          <span>Pricing</span>
        </nav>

        <header className="ep-hero">
          <div>
            <div className="ep-eyebrow-row">
              <span className="ep-pill ep-pill--accent">Transparent Pricing</span>
              <span className="ep-pill">Engine Parity Across Plans</span>
            </div>
            <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-2)' }}>
              Free to start. The same engine on every plan.
            </h1>
            <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
              {PLANS_STATEMENT} No plan claims complete protection, SOC 2 compliance, or unqualified enterprise
              readiness.
            </p>
            <div className="sa-hero__actions">
              <SaLinkButton href="#plans" large>
                Compare plans ↓
              </SaLinkButton>
              <SaLinkButton href="/contact-sales" variant="secondary">
                Book a security review
              </SaLinkButton>
            </div>
            <div className="ep-kpis" aria-label="Pricing principles">
              <div className="ep-kpi">
                <span className="ep-kpi__value">INR 0 Free Tier</span>
                <span className="ep-kpi__label">No credit card required to test the live engine</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Full Engine Parity</span>
                <span className="ep-kpi__label">Same injection, secret &amp; India PII detectors on every tier</span>
              </div>
              <div className="ep-kpi">
                <span className="ep-kpi__value">Verified Billing</span>
                <span className="ep-kpi__label">Server-verified Razorpay INR checkout &amp; pilot procurement</span>
              </div>
            </div>
          </div>

          <aside className="ep-console" aria-label="Free local developer tools included">
            <div className="ep-console__bar">
              <span className="ep-console__title">
                <span className="ep-console__dot" aria-hidden="true" />
                Zero-Cost Local Protection
              </span>
              <span className="ep-pill ep-pill--allow">FREE LOCALLY</span>
            </div>
            <div className="ep-console__body">
              <div className="ep-console__block">
                <div className="ep-console__label">IDE Guard v1.3.1 (VS Code &amp; Open VSX)</div>
                <pre className="ep-console__code">
{`Mask .env secrets on disk and hydrate apps in memory
across VS Code, Cursor, Windsurf, Kiro & Antigravity.
Cost: INR 0 · No API key required.`}
                </pre>
              </div>
              <div className="ep-console__meta">
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">n8n Local Engine</div>
                  <div className="ep-console__meta-val">Zero-key mode included</div>
                </div>
                <div className="ep-console__meta-item">
                  <div className="ep-console__meta-key">Edge Browser Guard</div>
                  <div className="ep-console__meta-val">Local-first Beta</div>
                </div>
              </div>
            </div>
            <div className="ep-console__foot">
              <span>Upgrade only for cloud scale &amp; org controls</span>
              <Link href="/extensions/ide" className="ep-card__link">
                Install IDE Guard →
              </Link>
            </div>
          </aside>
        </header>

        <h2 className="sa-sr-only" id="plans">
          Plans
        </h2>
        <div style={{ marginTop: 'var(--sa-space-7)' }}>
          <PricingPlans plans={PLANS} />
        </div>

        <div style={{ marginTop: 'var(--sa-space-5)' }}>
          <Callout kind="note" title="Billing">
            {BILLING_NOTE}
          </Callout>
        </div>

        <PricingComparison plans={PLANS} />

        <section className="sa-section" aria-labelledby="status-title" id="status">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Maturity Matrix</p>
            <h2 className="sa-h2" id="status-title" style={{ marginTop: 'var(--sa-space-2)' }}>
              Status of each surface
            </h2>
            <p className="sa-body sa-muted" style={{ marginTop: 'var(--sa-space-2)' }}>
              Integrations are sold and supported according to their status. Stable does not mean complete protection.
            </p>
          </div>
          <DataTable
            caption="What each surface does, its status, and its known gap"
            columns={[
              { key: 'name', header: 'Surface' },
              { key: 'status', header: 'Status' },
              { key: 'does', header: 'What it does' },
              { key: 'gap', header: 'Known gap' },
            ]}
            rows={SURFACES.map((s) => ({
              name: (
                <Link className="sa-link" href={s.href}>
                  {s.name}
                </Link>
              ),
              status: <StatusBadge status={s.status} />,
              does: s.does,
              gap: s.gap,
            }))}
          />
          <dl style={{ margin: 'var(--sa-space-5) 0 0', display: 'grid', gap: 'var(--sa-space-2)' }}>
            {STATUS_MEANING.map((m) => (
              <div
                key={m.status}
                style={{ display: 'flex', gap: 'var(--sa-space-3)', alignItems: 'baseline', flexWrap: 'wrap' }}
              >
                <dt style={{ minWidth: '5rem' }}>
                  <StatusBadge status={m.status} />
                </dt>
                <dd style={{ margin: 0, flex: 1, minWidth: '14rem' }}>{m.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="sa-section" aria-labelledby="deploy">
          <div className="sa-section__head">
            <p className="sa-eyebrow">Procurement &amp; Deployment</p>
            <h2 className="sa-h2" id="deploy" style={{ marginTop: 'var(--sa-space-2)' }}>
              Billing &amp; enterprise pilot process
            </h2>
          </div>
          <ul className="ep-grid-2">
            <li className="ep-card">
              <span className="ep-card__index">01 · BILLING</span>
              <h3 className="ep-card__title">How billing works</h3>
              <p className="ep-card__body">
                Trials expire after the configured window. Payment failures get a limited grace period. Plan activation
                and changes require a server-verified Razorpay signature.
              </p>
            </li>
            <li className="ep-card ep-card--featured">
              <span className="ep-card__index">02 · ENTERPRISE PILOT</span>
              <h3 className="ep-card__title">Need a deployment review?</h3>
              <p className="ep-card__body">
                Enterprise pricing depends on message volume, deployment model, support needs, and integration scope.
                Enterprise general availability is gated on evidence, and the Enterprise plan starts as a paid pilot.
              </p>
              <div style={{ marginTop: 'var(--sa-space-4)', display: 'flex', gap: 'var(--sa-space-3)', flexWrap: 'wrap' }}>
                <SaLinkButton href="/contact-sales" variant="secondary">
                  Book a security review
                </SaLinkButton>
                <SaLinkButton href="/enterprise/pilot" variant="ghost">
                  Join the paid pilot
                </SaLinkButton>
              </div>
            </li>
          </ul>
        </section>

        <section className="sa-section" aria-labelledby="faq">
          <div className="sa-section__head">
            <p className="sa-eyebrow">FAQ</p>
            <h2 className="sa-h2" id="faq" style={{ marginTop: 'var(--sa-space-2)' }}>
              Frequently asked questions
            </h2>
          </div>
          <Faq items={FAQ} />
        </section>
      </main>
    </SaRoot>
  );
}
