import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bot,
  Code2,
  Eye,
  FileCheck2,
  Globe2,
  KeyRound,
  Lock,
  MessageSquareWarning,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
} from 'lucide-react';
import { PLAYGROUND_CTA_LABEL } from '@/lib/marketing/cta';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { HeroDemo } from '@/components/sa/HeroDemo';
import { HomeIntro } from '@/components/sa/HomeIntro';
import { OnboardAgentPill } from '@/components/sa/OnboardAgentPill';
import '@/components/sa/home-refresh.css';
import { DataTable, SaLinkButton, StatusBadge } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { NUMBERS_WITH_LIMITS, BLIND_RECALL, LATENCY_SENTENCE } from '@/lib/sa/claims';
import { SURFACES } from '@/lib/sa/surfaces';
import { safeJsonLd } from '@/lib/seo/jsonLd';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'AI Security Command Layer for LLMs and Agents | SoterAI',
  description:
    'Check prompts and AI replies, redact secrets and personal data, flag prompt injection, and hold risky agent actions. Try it free, no signup.',
  path: '/',
  ogTitle: 'Detect prompt injection. Redact sensitive data. | SoterAI',
  ogDescription:
    'The AI security command layer. It checks prompts and replies, redacts secrets and personal data, flags prompt injection, and holds risky agent actions for approval.',
});

const siteUrl = 'https://soterai.in';

const FAQ: FaqItem[] = [
  {
    q: 'What is a command layer?',
    a: 'A command layer decides, for every prompt, reply and agent action, whether to allow, redact, block or hold it for approval, and keeps the record.',
  },
  {
    q: 'Does it guarantee security?',
    a: `No. It lowers risk and it misses things. On ${BLIND_RECALL.of} blind test cases it caught ${BLIND_RECALL.caught}.`,
  },
  {
    q: 'How fast is it?',
    a: `${LATENCY_SENTENCE} See the method on the benchmarks page.`,
  },
  {
    q: 'Does my text stay private?',
    a: 'The public playground sends your text to our server for analysis and is rate limited. Use sample data. To keep text on your own systems, self-host with Docker, Postgres and Redis.',
  },
  {
    q: 'Which languages and data types does it cover?',
    a: 'It finds email, phone numbers, card-like numbers, IBAN-like identifiers, SSN-like identifiers, common API keys, and Indian identifiers such as PAN and UPI IDs. In a smoke test, one instruction override in each of ten non-English languages was flagged. The known gaps are listed on this page.',
  },
  {
    q: 'How is SoterAI deployed and operated?',
    a: 'SoterAI is available as a hosted API and public playground, or self-hosted in your own infrastructure with Docker, Postgres and Redis. Every public benchmark and known limitation is documented openly.',
  },
];

const ECOSYSTEM_ITEMS = [
  'OpenAI',
  'Anthropic Claude',
  'Google Gemini',
  'VS Code',
  'Cursor',
  'Windsurf',
  'Kiro',
  'Antigravity',
  'MCP Servers',
  'n8n & Make',
  'Self-Hosted Docker',
] as const;

const COMMAND_LAYERS = [
  {
    step: '01 · INPUT GUARD',
    word: 'See',
    title: 'Inspect prompts before the model reads them',
    copy: 'Detect direct and indirect prompt injection, jailbreak overrides, encoded payloads, and leaked secrets before any request leaves your infrastructure.',
    verdicts: ['BLOCK', 'REWRITE', 'REDACT'],
    href: '/playground',
    cta: 'Test input guard',
    icon: Eye,
  },
  {
    step: '02 · OUTPUT GUARD',
    word: 'Say',
    title: 'Redact secrets & PII before users see replies',
    copy: 'Scrub API keys, credentials, card numbers, and India DPDP identifiers (PAN, UPI, GSTIN, Aadhaar-like) from model outputs and RAG chunks automatically.',
    verdicts: ['REDACT', 'ALLOW', 'AUDIT'],
    href: '/ai-user-security',
    cta: 'Explore team controls',
    icon: MessageSquareWarning,
  },
  {
    step: '03 · AGENT & MCP FIREWALL',
    word: 'Do',
    title: 'Gate risky tool calls with human approval',
    copy: 'Enforce least-privilege MCP tool allowlists, classify action reversibility, hold destructive calls for approval, and log HMAC-signed evidence.',
    verdicts: ['HOLD', 'DENY', 'SIGNED LOG'],
    href: '/mcp-security',
    cta: 'Inspect MCP & agent guard',
    icon: Bot,
  },
] as const;

const ENTERPRISE_PILLARS = [
  {
    title: 'OWASP LLM Top 10 aligned',
    copy: 'Mapped controls for LLM01?LLM10 including prompt injection, sensitive data disclosure, RAG poisoning, and excessive agency.',
    icon: ShieldCheck,
  },
  {
    title: 'HMAC-signed audit evidence',
    copy: 'Export tamper-evident JSONL and CSV decision logs directly to your SIEM, compliance vault, or security review workflow.',
    icon: FileCheck2,
  },
  {
    title: 'SSO, SCIM v2 & RBAC',
    copy: 'Tenant isolation, role-based policy management, hashed API tokens, and enterprise identity provisioning.',
    icon: Lock,
  },
  {
    title: 'Self-hostable data residency',
    copy: 'Run the full gateway inside your own VPC using Docker, Postgres, and Redis so sensitive prompts never leave your perimeter.',
    icon: Server,
  },
] as const;

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/#webpage`,
      url: siteUrl,
      name: 'AI Security Command Layer for LLMs and Agents',
      description: 'Check prompts and AI replies, redact secrets and personal data, flag prompt injection, and hold risky agent actions.',
      isPartOf: { '@id': `${siteUrl}#website` },
      about: { '@id': `${siteUrl}#organization` },
      inLanguage: 'en',
      breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl }] },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'SoterAI',
      url: siteUrl,
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Web, Windows, macOS, Linux, Docker',
      provider: { '@id': `${siteUrl}#organization` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description:
        'AI security command layer for prompt injection detection, secret and PII redaction, IDE secret masking, and MCP agent tool-call authorization.',
    },
    faqJsonLd(FAQ),
  ].map((node) => {
    const { ['@context']: _ctx, ...rest } = node as Record<string, unknown>;
    return rest;
  }),
};

export default function Home() {
  const numbers = NUMBERS_WITH_LIMITS.filter((n) => !n.blocked);
  const kpiCards = [
    numbers.find((n) => n.test.startsWith('Regression run')) ?? numbers[0],
    numbers.find((n) => n.test.startsWith('Benign controls (regression')) ?? numbers[1],
    numbers.find((n) => n.test.startsWith('Analyzer latency')) ?? numbers[2],
    numbers.find((n) => n.test.startsWith('Blind held-out')) ?? numbers[3],
  ].filter(Boolean);

  return (
    <SaRoot>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(homeJsonLd) }} />

      <main className="sa-home soter-home">
        <div className="sa-page">
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--sa-space-5)', marginBottom: 'var(--sa-space-3)' }}>
            <OnboardAgentPill />
          </div>

          <section className="soter-home__hero" aria-labelledby="hero-title">
            <HomeIntro />
            <HeroDemo />
          </section>

          <section className="soter-home__ecosystem" aria-label="Supported AI models, IDEs and platforms">
            <p className="soter-home__ecosystem-label">Built for your production AI stack</p>
            <ul className="soter-home__ecosystem-list">
              {ECOSYSTEM_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="sa-section" aria-labelledby="decides">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Command architecture</p>
              <h2 className="sa-h2" id="decides">One policy layer for three decisions.</h2>
              <p className="sa-body sa-muted">
                Every prompt, model reply, and autonomous tool call passes through one deterministic policy engine before it can leak data or execute side effects.
              </p>
            </div>
            <div className="soter-home__layers">
              {COMMAND_LAYERS.map((layer) => {
                const Icon = layer.icon;
                return (
                  <article key={layer.word} className="soter-home__layer-card">
                    <div className="soter-home__layer-top">
                      <span className="soter-home__layer-step">{layer.step}</span>
                      <span className="soter-home__layer-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                    </div>
                    <div className="soter-home__layer-word">{layer.word}</div>
                    <h3 className="soter-home__layer-title">{layer.title}</h3>
                    <p className="soter-home__layer-copy">{layer.copy}</p>
                    <ul className="soter-home__verdict-row" aria-label={`${layer.word} verdicts`}>
                      {layer.verdicts.map((verdict) => (
                        <li key={verdict}>{verdict}</li>
                      ))}
                    </ul>
                    <Link className="soter-home__card-link" href={layer.href}>
                      {layer.cta} <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </article>
                );
              })}
            </div>
            <p className="sa-body sa-muted" style={{ marginTop: 'var(--sa-space-5)' }}>
              Building an AI app or agent? See{' '}
              <Link className="sa-link" href="/ai-agent-security">
                AI agent security
              </Link>
              . Setting rules for how your team uses ChatGPT and coding assistants? See{' '}
              <Link className="sa-link" href="/ai-user-security">
                AI user security
              </Link>
              .
            </p>
          </section>

          <section className="soter-home__showcase" aria-labelledby="showcase-title">
            <div className="soter-home__showcase-head">
              <div>
                <p className="soter-home__showcase-eyebrow">Two zero-friction entry points</p>
                <h2 className="soter-home__showcase-title" id="showcase-title">
                  Protect production APIs and local AI coding IDEs in minutes.
                </h2>
              </div>
              <Link href="/docs/quickstart" className="soter-home__showcase-cta">
                Read the quickstart <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="soter-home__showcase-grid">
              <div className="soter-home__code-panel">
                <div className="soter-home__code-bar">
                  <span className="soter-home__code-title">
                    <Code2 size={14} aria-hidden="true" />
                    Runtime SDK · @soterai/core
                  </span>
                  <span className="soter-home__code-badge">Stable · REST / JS / Python</span>
                </div>
                <pre tabIndex={0} className="soter-home__pre"><code>{`import { SoterClient } from "@soterai/core";

const soter = new SoterClient({ apiKey: process.env.SOTERAI_API_KEY });

const verdict = await soter.check({
  input: userPrompt,
  mode: "balanced", // monitor | balanced | strict
});

if (verdict.action === "BLOCK") throw new Error(verdict.reason);
const safePrompt = verdict.sanitizedText;`}</code></pre>
                <div className="soter-home__code-foot">
                  <span>Returns allow, redact, rewrite, block, or hold + audit ID.</span>
                  <Link href="/docs/api-contract">API contract →</Link>
                </div>
              </div>

              <div className="soter-home__code-panel">
                <div className="soter-home__code-bar">
                  <span className="soter-home__code-title">
                    <Terminal size={14} aria-hidden="true" />
                    IDE Guard v1.3.1 · Local Secret Vault
                  </span>
                  <span className="soter-home__code-badge soter-home__code-badge--brand">Free locally · Zero API key</span>
                </div>
                <pre tabIndex={0} className="soter-home__pre"><code>{`# On disk (.env) — what Copilot, Cursor & Git see:
DATABASE_URL=[SOTERAI_PROTECTED_DATABASE_URL]
OPENAI_API_KEY=[SOTERAI_PROTECTED_OPENAI_API_KEY]
STRIPE_SECRET_KEY=[SOTERAI_PROTECTED_STRIPE_SECRET_KEY]

# In RAM (your local app process only):
$ soterai smooth   # unmasks in memory, stays masked on disk`}</code></pre>
                <div className="soter-home__code-foot">
                  <span>Works in VS Code, Cursor, Windsurf, Kiro, Antigravity &amp; VSCodium.</span>
                  <Link href="/extensions/ide">1-click install →</Link>
                </div>
              </div>
            </div>
          </section>

          <section className="sa-section" aria-labelledby="numbers">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Evidence, not a guarantee</p>
              <h2 className="sa-h2" id="numbers">Every number comes with the test it came from.</h2>
              <p className="sa-body sa-muted">
                The limit sits right next to the number so security teams can evaluate SoterAI on real evidence, never marketing hype.
              </p>
            </div>

            <div className="soter-home__kpi-grid">
              {kpiCards.map((item) => (
                <article key={item.test} className="soter-home__kpi-card">
                  <p className="soter-home__kpi-num">{item.number}</p>
                  <h3 className="soter-home__kpi-test">{item.test}</h3>
                  <p className="soter-home__kpi-limit">{item.limit}</p>
                </article>
              ))}
            </div>

            <details className="sa-disclosure sa-home__evidence" style={{ marginTop: 'var(--sa-space-5)' }}>
              <summary>All measured results, test conditions &amp; limits</summary>
              <DataTable
                caption="Results, the test behind each one, and why not to over-trust it"
                columns={[
                  { key: 'number', header: 'Number', numeric: true },
                  { key: 'test', header: 'Test' },
                  { key: 'limit', header: 'Why not to over-trust it' },
                ]}
                rows={numbers.map((n) => ({ number: n.number, test: n.test, limit: n.limit }))}
              />
            </details>
            <p style={{ marginTop: 'var(--sa-space-4)' }}>
              <Link className="sa-link" href="/benchmarks">Read the full benchmark methodology and limits →</Link>
            </p>
          </section>

          <section className="sa-section sa-home__paths" aria-labelledby="paths">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Choose your starting point</p>
              <h2 className="sa-h2" id="paths">Your workflow. A clear way in.</h2>
              <p className="sa-body sa-muted">Build with the API, roll out team controls, or secure automated workflows.</p>
            </div>
            <div className="soter-home__path-grid">
              <article className="soter-home__path-card">
                <span className="soter-home__path-icon" aria-hidden="true"><Code2 size={18} /></span>
                <h3 className="sa-h3">For developers</h3>
                <p>Check the prompt before your model, redact the reply before your user, and protect local .env files in your IDE.</p>
                <Link className="soter-home__card-link" href="/docs/quickstart">Build with the API <ArrowUpRight size={14} aria-hidden="true" /></Link>
              </article>
              <article className="soter-home__path-card">
                <span className="soter-home__path-icon" aria-hidden="true"><ShieldCheck size={18} /></span>
                <h3 className="sa-h3">For security teams</h3>
                <p>Enforce consistent policies across ChatGPT, browser extensions, coding assistants, and enterprise SIEM exports.</p>
                <Link className="soter-home__card-link" href="/ai-user-security">Explore team controls <ArrowUpRight size={14} aria-hidden="true" /></Link>
              </article>
              <article className="soter-home__path-card">
                <span className="soter-home__path-icon" aria-hidden="true"><Workflow size={18} /></span>
                <h3 className="sa-h3">Automated workflows</h3>
                <p>Connect n8n, Make, Zapier, or MCP servers with maturity transparency and approval gates before side effects run.</p>
                <Link className="soter-home__card-link" href="/integrations">Browse integrations <ArrowUpRight size={14} aria-hidden="true" /></Link>
              </article>
            </div>
          </section>

          <section className="sa-section" aria-labelledby="where">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Deployment surfaces</p>
              <h2 className="sa-h2" id="where">Pick the place your team already works.</h2>
              <p className="sa-body sa-muted">
                Every integration publishes its real maturity status and known gap.{' '}
                <Link className="sa-link" href="/pricing#status">
                  What Stable, Beta and Labs mean.
                </Link>
              </p>
            </div>
            <DataTable
              caption="Where it runs, how mature it is, and what it does not do yet"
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
          </section>

          <section className="sa-section" aria-labelledby="finds">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Detection coverage</p>
              <h2 className="sa-h2" id="finds">Global identifiers and India DPDP — built in.</h2>
              <p className="sa-body sa-muted">
                Built to catch cloud credentials, global PII, and Indian regulatory identifiers out of the box, with documented gaps.
              </p>
            </div>
            <div className="soter-home__detect-grid">
              <article className="soter-home__detect-card">
                <span className="soter-home__detect-icon" aria-hidden="true"><KeyRound size={17} /></span>
                <h3 className="sa-h3">Secrets &amp; credentials</h3>
                <p className="sa-body">Detects AWS keys, GitHub tokens, OpenAI-style API keys, Stripe keys, private key headers, and bearer tokens.</p>
                <div className="soter-home__chip-row"><span>AWS</span><span>GitHub</span><span>OpenAI</span><span>Stripe</span><span>JWT</span></div>
              </article>
              <article className="soter-home__detect-card">
                <span className="soter-home__detect-icon" aria-hidden="true"><Lock size={17} /></span>
                <h3 className="sa-h3">Global personal data</h3>
                <p className="sa-body">Email addresses, international phone numbers, payment card-like numbers, IBAN-like identifiers, and SSN-like values.</p>
                <div className="soter-home__chip-row"><span>Email</span><span>Phone</span><span>Cards</span><span>IBAN</span><span>SSN</span></div>
              </article>
              <article className="soter-home__detect-card">
                <span className="soter-home__detect-icon" aria-hidden="true"><ShieldCheck size={17} /></span>
                <h3 className="sa-h3">India &amp; DPDP identifiers</h3>
                <p className="sa-body">
                  Aadhaar-like numbers, PAN, GSTIN, UPI IDs, IFSC codes, and Indian mobile numbers.{' '}
                  <Link className="sa-link" href="/ai-security-india">
                    Indian identifiers &amp; DPDP ?
                  </Link>
                </p>
                <div className="soter-home__chip-row"><span>PAN</span><span>UPI</span><span>GSTIN</span><span>IFSC</span><span>Aadhaar-like</span></div>
              </article>
              <article className="soter-home__detect-card">
                <span className="soter-home__detect-icon" aria-hidden="true"><Globe2 size={17} /></span>
                <h3 className="sa-h3">Multilingual coverage</h3>
                <p className="sa-body">
                  Smoke-tested against instruction overrides in 10 non-English languages: Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Arabic, Hindi, and Hinglish.
                </p>
                <div className="soter-home__chip-row"><span>10+ languages</span><span>Hindi</span><span>Hinglish</span></div>
              </article>
            </div>
            <div style={{ marginTop: 'var(--sa-space-5)' }} className="sa-callout sa-callout--limit">
              <p className="sa-callout__title">Known gaps</p>
              <p className="sa-callout__body">
                UK National Insurance numbers are not named. The Aadhaar-like rule can also fire on some card and IBAN
                digits, and it does not check the number&rsquo;s checksum yet. One smoke-test phrase per language is not a full multilingual benchmark.
              </p>
            </div>
          </section>

          <section className="sa-section" aria-labelledby="enterprise-ready">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Enterprise readiness</p>
              <h2 className="sa-h2" id="enterprise-ready">Designed for security review from day one.</h2>
              <p className="sa-body sa-muted">
                Defense-in-depth architecture with transparent boundaries — no unissued certifications claimed.{' '}
                <Link className="sa-link" href="/trust">Visit Trust Center →</Link>
              </p>
            </div>
            <div className="soter-home__enterprise-grid">
              {ENTERPRISE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article key={pillar.title} className="soter-home__enterprise-card">
                    <span className="soter-home__path-icon" aria-hidden="true"><Icon size={17} /></span>
                    <h3 className="sa-h3">{pillar.title}</h3>
                    <p>{pillar.copy}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="sa-section sa-home__next" aria-labelledby="pricing">
            <div className="soter-home__next-card">
              <p className="sa-eyebrow">Choose a plan</p>
              <h2 className="sa-h2" id="pricing">Free to start. Every plan runs the same detection engine.</h2>
              <p className="sa-body">Higher plans raise limits and add team controls. They do not unlock stronger detection.</p>
              <div className="sa-home__next-actions">
                <SaLinkButton href="/pricing" variant="secondary">See plans &amp; limits</SaLinkButton>
              </div>
            </div>
            <div className="soter-home__next-card">
              <p className="sa-eyebrow">Build with it</p>
              <h3 className="sa-h2">From a check to your own code.</h3>
              <p className="sa-body">Start with the API contract, install IDE Guard locally, or self-host with Docker. Clear docs for every surface.</p>
              <div className="sa-home__next-actions">
                <SaLinkButton href="/docs/quickstart">Read the quickstart</SaLinkButton>
                <Link className="sa-link" href="/docs">Browse documentation</Link>
              </div>
            </div>
          </section>

          <section className="sa-section" aria-labelledby="faq">
            <div className="sa-section__head">
              <p className="sa-eyebrow">Questions</p>
              <h2 className="sa-h2" id="faq">Straight answers before you deploy.</h2>
            </div>
            <Faq items={FAQ} />
          </section>

          <section className="soter-home__closing-banner" aria-labelledby="closing">
            <div className="soter-home__closing-copy">
              <p className="soter-home__closing-eyebrow">Start in 60 seconds</p>
              <h2 className="soter-home__closing-title" id="closing">
                Test SoterAI on prompts and secrets you already have.
              </h2>
              <p className="soter-home__closing-desc">
                Try the live gateway with no signup, install IDE Guard v1.3.1 locally for free, or schedule a scoped enterprise pilot.
              </p>
            </div>
            <div className="soter-home__closing-actions">
              <Link href="/playground" className="soter-home__closing-primary">
                {PLAYGROUND_CTA_LABEL} <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/signup" className="soter-home__closing-secondary">
                Create a free account
              </Link>
              <Link href="/contact-sales" className="soter-home__closing-ghost">
                Book a security review
              </Link>
            </div>
          </section>
        </div>
      </main>
    </SaRoot>
  );
}
