import type { Metadata } from 'next';
import Link from 'next/link';
import { PLAYGROUND_CTA_LABEL } from '@/lib/marketing/cta';
import { SaLinkButton } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { safeJsonLd } from '@/lib/seo/jsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbList, ORGANIZATION_ID, SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'About SoterAI: The AI Security Command Layer',
  description:
    'Learn what SoterAI builds, how the AI security command layer works across APIs, IDEs, browsers and agents, and where every control boundary sits.',
  path: '/about',
});

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  url: `${SITE_URL}/about`,
  name: 'About SoterAI',
  description:
    'SoterAI builds the AI security command layer for prompts, outputs, developer IDEs, and autonomous AI agents.',
  mainEntity: { '@id': ORGANIZATION_ID },
};

const PRINCIPLES: Array<{ title: string; body: string }> = [
  {
    title: 'Say what it misses',
    body: 'Every number on the site sits beside its test and its limits, and the limits page lists known gaps with dates. If a gap is fixed it moves to the changelog.',
  },
  {
    title: 'Let people try it first',
    body: 'The playground runs the real engine with no signup, and the Free plan works anywhere. You should see a verdict on your own text before you talk to anyone.',
  },
  {
    title: 'Regional depth, built for global teams',
    body: 'Engineered in India for teams anywhere, with native detection for Indian identifiers such as PAN, GSTIN, UPI IDs, IFSC codes and Aadhaar-like numbers alongside global PII and secrets.',
  },
  {
    title: 'Defense in layers, not promises',
    body: 'No single tool removes AI risk. SoterAI checks prompts, replies, developer workspaces and agent actions, and documents where each layer ends.',
  },
];

export default function AboutPage() {
  return (
    <SaRoot>
      <JsonLd
        data={breadcrumbList([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(aboutJsonLd) }} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-7) var(--sa-space-9)' }}>

        <header>
          <p className="sa-eyebrow">About SoterAI</p>
          <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
            The AI security command layer.
          </h1>
          <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
            SoterAI builds runtime security controls for LLM applications, developer IDEs, browsers and autonomous agents —
            engineered in India with transparent benchmarks, verifiable controls, and honest boundaries.
          </p>
        </header>

        <section className="sa-section" aria-labelledby="facts">
          <div className="sa-section__head">
            <h2 className="sa-h2" id="facts">
              The facts
            </h2>
          </div>
          <dl className="sa-facts">
            <div>
              <dt>Company</dt>
              <dd>SoterAI (soterai.in) — distinct from the workplace-safety platform at soter.com.</dd>
            </div>
            <div>
              <dt>Headquarters</dt>
              <dd>India</dd>
            </div>
            <div>
              <dt>Product</dt>
              <dd>
                An AI security command layer: it checks prompts and replies, redacts secrets and personal data, flags prompt injection,
                protects local IDE secrets in memory, and holds risky agent actions for approval.
              </dd>
            </div>
            <div>
              <dt>Surfaces</dt>
              <dd>
                REST API and SDKs (Stable).{' '}
                <Link className="sa-link" href="/extensions/ide">IDE Guard v1.3.1</Link> (VS Code &amp; Open VSX), Chrome and Edge extension, and n8n, Make and Zapier guards (Beta). MCP and
                agent guard (Labs). Details on the <Link className="sa-link" href="/integrations">integrations page</Link>.
              </dd>
            </div>
            <div>
              <dt>Evidence policy</dt>
              <dd>No unverified logos, fabricated metrics, or unagreed customer quotes are published anywhere on this site.</dd>
            </div>
            <div>
              <dt>Certifications</dt>
              <dd>
                Readiness controls documented openly without claiming unissued certifications. See the{' '}
                <Link className="sa-link" href="/trust">Trust Center</Link>.
              </dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                <a className="sa-link" href="mailto:support@soterai.in">support@soterai.in</a>
              </dd>
            </div>
          </dl>
        </section>

        <section className="sa-section" aria-labelledby="why">
          <div className="sa-section__head">
            <h2 className="sa-h2" id="why">
              Why it exists
            </h2>
          </div>
          <div className="sa-prose">
            <p>
              Teams ship chatbots, retrieval systems, AI coding workflows and agents faster than they add controls. The controls that production software
              expects are visible decisions, enforceable rules and a record of what happened. SoterAI puts those in one place, and
              starts with a free tier so any developer can test it without a sales call.
            </p>
            <p>
              Larger plans add team controls such as SSO, SCIM, retention settings and SIEM export. Every plan runs the same detection
              engine.
            </p>
          </div>
        </section>

        <section className="sa-section" aria-labelledby="principles">
          <div className="sa-section__head">
            <h2 className="sa-h2" id="principles">
              How it is built
            </h2>
          </div>
          <ul className="sa-rules sa-rules--2">
            {PRINCIPLES.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="sa-section" aria-labelledby="evidence">
          <div className="sa-section__head">
            <h2 className="sa-h2" id="evidence">
              Where to verify SoterAI
            </h2>
          </div>
          <ul className="sa-linklist sa-linklist--cols">
            <li><Link href="/benchmarks">Benchmarks and limits</Link></li>
            <li><Link href="/limitations">Known limitations</Link></li>
            <li><Link href="/extensions/ide">IDE Guard v1.3.1 (1-click install)</Link></li>
            <li><Link href="/docs/ide-guard">IDE Guard documentation</Link></li>
            <li><Link href="/changelog">Changelog</Link></li>
            <li><Link href="/status">Service status</Link></li>
            <li><Link href="/responsible-disclosure">Responsible disclosure</Link></li>
            <li><Link href="/compliance">Compliance mapping</Link></li>
          </ul>
        </section>

        <section className="sa-closing" aria-labelledby="closing">
          <h2 className="sa-h2" id="closing">
            Try it before you decide.
          </h2>
          <div className="sa-hero__actions">
            <SaLinkButton href="/playground" large>
              {PLAYGROUND_CTA_LABEL}
            </SaLinkButton>
            <SaLinkButton href="/extensions/ide" variant="secondary">
              Install IDE Guard v1.3.1
            </SaLinkButton>
            <SaLinkButton href="/contact-sales" variant="ghost">
              Book a security review
            </SaLinkButton>
          </div>
        </section>
      </main>
    </SaRoot>
  );
}

