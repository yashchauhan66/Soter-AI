import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { ProofTrustCta, ProofTrustNav } from '@/components/sa/ProofTrustHub';
import { SaLinkButton } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'Product & Security Changelog | Release History',
  description:
    'Dated release notes for SoterAI runtime guardrails, IDE Guard v1.3.1 (VS Code, Cursor, Windsurf, Kiro & Antigravity), and platform security updates.',
  path: '/changelog',
});

interface ReleaseEntry {
  version: string;
  date: string;
  surface: string;
  badgeKind: 'direct' | 'accent' | 'partial' | 'shared';
  title: string;
  summary: string;
  items: string[];
  link?: { href: string; label: string };
}

const RELEASES: ReleaseEntry[] = [
  {
    version: 'Platform · Dec 2026',
    date: 'December 2026',
    surface: 'Web Platform & Trust Hub',
    badgeKind: 'accent',
    title: 'Enterprise Warm Precision redesign, Google OAuth & WCAG AA parity',
    summary:
      'Upgraded the homepage, IDE Guard documentation, and the full Proof & Trust hub with verified telemetry, dark/light WCAG AA contrast parity, and one-click Google sign-in.',
    items: [
      'Redesigned homepage and all 8 Proof & Trust pages with unified Warm Precision light & dark themes (0 axe-core violations).',
      'Added Sign in with Google OAuth on /signin and /signup with centered, non-scrolling auth layout.',
      'Published structured OWASP LLM Top 10 (2025) control mapping, 4-stage threat walkthroughs, and reproducible benchmark methodology.',
      'Expanded SEO/GEO structured data (SoftwareApplication, Dataset, TechArticle, FAQPage, SearchAction) and noindex on auth routes.',
    ],
    link: { href: '/trust', label: 'Inspect Trust Center' },
  },
  {
    version: 'IDE Guard v1.3.1',
    date: 'December 2026',
    surface: 'IDE Extension',
    badgeKind: 'direct',
    title: 'Polyglot secret hydration, Open VSX release & direct IDE install',
    summary:
      'Expanded IDE Guard beyond .env files to support polyglot enterprise stacks and published v1.3.1 across VS Code Marketplace and Open VSX for Cursor, Windsurf, Kiro, and Antigravity.',
    items: [
      'Added polyglot config hydration for .env*, Spring application.properties, and .NET appsettings.json alongside LiveScanner alerts.',
      'Published v1.3.1 to Open VSX and VS Code Marketplace with one-click URI installers on /extensions/ide.',
      'Improved strict IPC and Smooth / App-only mode parity across Node.js, Python, Go, Java, and .NET workspaces.',
      'Published complete step-by-step IDE Guard documentation on /docs/ide-guard.',
    ],
    link: { href: '/extensions/ide', label: 'Install IDE Guard v1.3.1' },
  },
  {
    version: 'IDE Guard v1.3.0',
    date: 'November 2026',
    surface: 'IDE Extension',
    badgeKind: 'direct',
    title: 'Watch / Auto-Restart, persistent terminal lifecycle & mode CLI commands',
    summary:
      'Eliminated manual terminal restarts when switching modes or reloading editor windows, and introduced automatic watch/restart across languages.',
    items: [
      'Added language-agnostic Watch / Auto-Restart in Run Local App so backend servers reload automatically on file changes.',
      'Added automatic mode-switching terminal handoff and clean Ctrl+C recovery with mode-specific CLI restart commands.',
      'Hardened workspace reload persistence so masked disk state and runtime RAM hydration survive window reloads cleanly.',
    ],
    link: { href: '/docs/ide-guard', label: 'Read IDE Guard docs' },
  },
  {
    version: 'Phase 8',
    date: 'June 14, 2026',
    surface: 'Launch Operations',
    badgeKind: 'shared',
    title: 'Launch operations, onboarding & detection feedback loop',
    summary:
      'Operationalized beta, agency, and enterprise onboarding with structured incident handling and detection feedback reviews.',
    items: [
      'Beta, agency, and enterprise onboarding workflows.',
      'Support and incident response operations.',
      'Detection feedback review pipeline for false-positive and false-negative triage.',
      'Billing lifecycle monitoring and launch readiness documentation.',
    ],
  },
  {
    version: 'Phase 7',
    date: 'June 14, 2026',
    surface: 'Core Platform',
    badgeKind: 'shared',
    title: 'Production readiness & self-hosted deployment',
    summary:
      'Completed foundational enterprise runtime controls, self-hosted Docker packaging, and baseline performance benchmarking.',
    items: [
      'Enterprise policy controls, RBAC, and HMAC-signed audit log exports.',
      'Self-hosted Docker deployment option for VPC and air-gapped teams.',
      'CPU-only local latency benchmarking and precision-first release gating.',
    ],
  },
];

const CHANGELOG_FAQ: FaqItem[] = [
  {
    q: 'How are resolved detection gaps tracked between Known Limitations and Changelog?',
    a: 'When a published gap on /limitations is fixed and verified against the benchmark suite, the fix is recorded here with its release date and removed from the active limitations table.',
  },
  {
    q: 'How do I update SoterAI IDE Guard to the latest version (v1.3.1)?',
    a: 'Visit /extensions/ide for one-click installation into VS Code, Cursor, Windsurf, Kiro, or Antigravity, or update directly from the Extensions view via VS Code Marketplace or Open VSX.',
  },
  {
    q: 'Are breaking API changes announced here?',
    a: 'Yes. Any schema change to /api/v1/guard, SDK exports, or IDE Guard mode behavior is documented with migration notes in this changelog before rollout.',
  },
];

export default function ChangelogPage() {
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/changelog#webpage`,
        name: 'SoterAI Product & Security Changelog',
        description:
          'Dated release history for SoterAI runtime guardrails, IDE Guard v1.3.1, and enterprise platform updates.',
        url: `${SITE_URL}/changelog`,
        inLanguage: 'en',
        publisher: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
      },
      faqJsonLd(CHANGELOG_FAQ),
    ],
  };

  return (
    <SaRoot>
      <JsonLd data={pageJsonLd} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-6) var(--sa-space-9)' }}>
        <ProofTrustNav active="/changelog" />

        <header>
          <p className="sa-eyebrow">Trust · Release History</p>
          <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
            Changelog: what changed, and when.
          </h1>
          <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
            Dated product, security, and IDE Guard updates across the SoterAI platform. When a
            documented gap on <Link className="sa-link" href="/limitations">Known limitations</Link>{' '}
            is fixed, it moves here.
          </p>

          <div className="pt-kpi-grid" aria-label="Latest release summary">
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Latest IDE Guard</span>
              <span className="pt-kpi-value">v1.3.1</span>
              <span className="pt-kpi-note">VS Code Marketplace &amp; Open VSX</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Supported Editors</span>
              <span className="pt-kpi-value">5+ IDEs</span>
              <span className="pt-kpi-note">VS Code, Cursor, Windsurf, Kiro, Antigravity</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Runtime Engine</span>
              <span className="pt-kpi-value">9.3 ms p50</span>
              <span className="pt-kpi-note">Local CPU analyzer, zero extra LLM hop</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Auditability</span>
              <span className="pt-kpi-value">Dated log</span>
              <span className="pt-kpi-note">Every release linked to live docs &amp; limits</span>
            </div>
          </div>

          <div className="sa-actions" style={{ marginTop: 'var(--sa-space-5)' }}>
            <SaLinkButton href="/extensions/ide" variant="primary">
              Get IDE Guard v1.3.1
            </SaLinkButton>
            <SaLinkButton href="/limitations" variant="secondary">
              See current known limitations
            </SaLinkButton>
          </div>
        </header>

        <section className="sa-section" aria-labelledby="release-timeline-heading">
          <h2 id="release-timeline-heading" className="sa-h2">
            Release timeline
          </h2>
          <div className="pt-timeline">
            {RELEASES.map((release) => (
              <article key={release.version} className="pt-release">
                <div className="pt-scenario__meta" style={{ marginBottom: '0.65rem' }}>
                  <span className={`pt-badge pt-badge--${release.badgeKind}`}>
                    {release.version}
                  </span>
                  <span className="pt-badge pt-badge--shared">{release.surface}</span>
                  <time
                    style={{
                      fontFamily: 'var(--sa-font-mono)',
                      fontSize: '0.75rem',
                      color: 'rgb(var(--sa-muted))',
                    }}
                  >
                    {release.date}
                  </time>
                </div>

                <h3 className="sa-h3" style={{ margin: 0 }}>
                  {release.title}
                </h3>
                <p className="sa-body" style={{ marginTop: '0.45rem' }}>
                  {release.summary}
                </p>

                <ul className="pt-release__list">
                  {release.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                {release.link ? (
                  <p style={{ marginTop: '0.85rem', marginBottom: 0 }}>
                    <Link className="sa-link" href={release.link.href} style={{ fontWeight: 600 }}>
                      {release.link.label} &rarr;
                    </Link>
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="sa-section" aria-labelledby="changelog-faq-heading">
          <h2 id="changelog-faq-heading" className="sa-h2">
            Release &amp; versioning FAQ
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <Faq items={CHANGELOG_FAQ} />
          </div>
        </section>

        <ProofTrustCta
          eyebrow="Stay current"
          title="Upgrade to IDE Guard v1.3.1 or test the latest runtime engine."
          description="Install directly from VS Code Marketplace or Open VSX, or run your own prompts through the live SoterAI playground."
        />
      </main>
    </SaRoot>
  );
}
