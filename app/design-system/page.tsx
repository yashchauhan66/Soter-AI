import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CodeBlock } from '@/components/sa/CodeBlock';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { PricingPlans } from '@/components/sa/PricingPlans';
import { Playground } from '@/components/sa/Playground';
import {
  Callout,
  DataTable,
  Metric,
  SaButton,
  SaLinkButton,
  Stamp,
  StatusBadge,
} from '@/components/sa/primitives';
import { ReviewDocument, ReviewNotes, VerdictLegend, AfterView } from '@/components/sa/ReviewView';
import { SaRoot } from '@/components/sa/SaRoot';
import { Tabs } from '@/components/sa/Tabs';
import { BILLING_NOTE, PLANS, PLANS_STATEMENT } from '@/lib/sa/pricing';
import { NUMBERS_WITH_LIMITS } from '@/lib/sa/claims';
import { buildReview, type AnalyzeResult } from '@/lib/sa/review';
import { DesignSystemInteractive } from './DesignSystemShowcase';

export const metadata: Metadata = {
  title: 'Design system preview',
  robots: { index: false, follow: false },
};

const SAMPLE_TEXT = 'Contact jane.doe@example.com or +1 415 555 0132.';
const SAMPLE_RESULT: AnalyzeResult = {
  allowed: true,
  action: 'ALLOW_WITH_REDACTION',
  riskScore: 33,
  reason: 'Allowed after sensitive values were redacted: Email address, Phone number.',
  latencyMs: 14,
  redactedText: 'Contact [REDACTED_EMAIL] or [REDACTED_PHONE].',
  findings: [
    {
      label: 'Email address',
      severity: 'MEDIUM',
      score: 25,
      start: 8,
      end: 28,
      redactionToken: '[REDACTED_EMAIL]',
      message: 'An email address was detected.',
    },
    {
      label: 'Phone number',
      severity: 'MEDIUM',
      score: 25,
      start: 32,
      end: 47,
      redactionToken: '[REDACTED_PHONE]',
      message: 'A phone number was detected.',
    },
  ],
};

const FAQ_SAMPLE: FaqItem[] = [
  {
    q: 'What is a command layer?',
    a: 'A command layer decides, for every prompt, reply and agent action, whether to allow, redact, block or hold it for approval, and keeps the record.',
  },
  {
    q: 'Does it guarantee security?',
    a: 'No. It lowers risk and it misses things. On 26 blind test cases it caught 16.',
  },
];

const SNIPPET_CURL = `curl -X POST https://soterai.in/api/guard/analyze \\
  -H "Content-Type: application/json" \\
  -d '{"text":"Contact jane.doe@example.com","direction":"INPUT"}'`;

const SNIPPET_NODE = `const res = await fetch("https://soterai.in/api/guard/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text: prompt, direction: "INPUT" }),
});
const verdict = await res.json();`;

const TOKEN_SWATCHES = [
  { name: '--bg', role: 'Page canvas', light: '#FAF7F2', dark: '#14110E', varName: 'var(--bg)' },
  { name: '--surface', role: 'Raised card', light: '#FFFFFF', dark: '#1C1814', varName: 'var(--surface)' },
  { name: '--surface-2', role: 'Sunken well / header', light: '#F3EEE6', dark: '#26211B', varName: 'var(--surface-2)' },
  { name: '--border', role: 'Hairline divider', light: '#E7E0D4', dark: '#3A332B', varName: 'var(--border)' },
  { name: '--text', role: 'Primary ink', light: '#1A1814', dark: '#F2EDE4', varName: 'var(--text)' },
  { name: '--text-muted', role: 'Secondary copy', light: '#5E574D', dark: '#B3A99B', varName: 'var(--text-muted)' },
  { name: '--accent', role: 'Signal / links / focus', light: '#B8481F', dark: '#E0663A', varName: 'var(--accent)' },
  { name: '--accent-soft', role: 'Soft highlight', light: '#F6E3D9', dark: '#3A1F14', varName: 'var(--accent-soft)' },
  { name: '--success', role: 'Allow verdict', light: '#1F7A4D', dark: '#4ADE80', varName: 'var(--success)' },
  { name: '--warning', role: 'Redact / Review', light: '#A15C00', dark: '#FBBF24', varName: 'var(--warning)' },
  { name: '--danger', role: 'Block verdict', light: '#B3261E', dark: '#FB7185', varName: 'var(--danger)' },
  { name: '--info', role: 'Rewrite / Info', light: '#0B5CAD', dark: '#7DD3FC', varName: 'var(--info)' },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      style={{ padding: 'var(--sa-space-7) 0', borderTop: '1px solid rgb(var(--sa-hairline))' }}
    >
      <h2 className="sa-h2" id={id} style={{ marginBottom: 'var(--sa-space-5)' }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SA_PREVIEW !== '1') notFound();

  const model = buildReview(SAMPLE_TEXT, SAMPLE_RESULT);

  return (
    <SaRoot>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ_SAMPLE)) }} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-7)' }}>
        <p className="sa-eyebrow">SoterAI design system · Warm Precision</p>
        <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
          Decide what your AI can see, say and do.
        </h1>
        <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)', marginBottom: 'var(--sa-space-6)' }}>
          Living reference for SoterAI tokens, typography, light and dark themes, and every reusable component.
        </p>

        <Section id="tokens" title="Color, spacing & motion tokens">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOKEN_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3"
              >
                <span
                  aria-hidden="true"
                  className="h-10 w-10 shrink-0 rounded-[6px] border border-[var(--border)]"
                  style={{ background: swatch.varName }}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-semibold text-[var(--text)]">{swatch.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{swatch.role}</p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {swatch.light} / {swatch.dark}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Radii
              </p>
              <p className="mt-1 font-mono text-sm text-[var(--text)]">sm 6px · md 10px · lg 14px</p>
            </div>
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Spacing scale
              </p>
              <p className="mt-1 font-mono text-sm text-[var(--text)]">4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96px</p>
            </div>
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Motion
              </p>
              <p className="mt-1 font-mono text-sm text-[var(--text)]">150–250ms ease-out · respects reduced-motion</p>
            </div>
          </div>
        </Section>

        <Section id="typography" title="Typography scale">
          <div className="space-y-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <div>
              <p className="sa-label">H1 · Newsreader display serif</p>
              <p className="sa-h1 mt-1">Inspect every prompt before it leaves.</p>
            </div>
            <div>
              <p className="sa-label">H2 · Newsreader section serif</p>
              <p className="sa-h2 mt-1">Open evidence, misses included.</p>
            </div>
            <div>
              <p className="sa-label">H3 · Inter UI heading</p>
              <p className="sa-h3 mt-1">Three deployment surfaces, one policy engine</p>
            </div>
            <div>
              <p className="sa-label">Body · Inter 16/26 (66ch measure)</p>
              <p className="sa-body mt-1">
                SoterAI checks prompts, model replies, and agent tool calls before sensitive data leaks or unsafe
                actions run.
              </p>
            </div>
            <div>
              <p className="sa-label">Mono · JetBrains Mono (tabular numbers)</p>
              <p className="sa-num mt-1">16 / 26 blind cases caught · 20 ms median engine latency</p>
            </div>
          </div>
        </Section>

        <Section id="buttons" title="Buttons">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sa-space-3)', alignItems: 'center' }}>
            <SaButton>Try it live</SaButton>
            <SaButton variant="secondary">Create a free account</SaButton>
            <SaButton variant="ghost">Read docs</SaButton>
            <SaButton disabled>Disabled</SaButton>
            <SaButton loading loadingLabel="Analyzing">
              Analyze
            </SaButton>
            <SaButton large>Large primary</SaButton>
            <SaLinkButton href="/playground" variant="secondary">
              Link button
            </SaLinkButton>
          </div>
        </Section>

        <Section id="interactive" title="Interactive primitives & states">
          <DesignSystemInteractive />
        </Section>

        <Section id="verdicts" title="Verdicts and Review Mode">
          <div style={{ display: 'grid', gap: 'var(--sa-space-5)' }}>
            <VerdictLegend />
            <div style={{ display: 'flex', gap: 'var(--sa-space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusBadge status="Stable" />
              <StatusBadge status="Beta" />
              <StatusBadge status="Labs" />
            </div>
            <div className="sa-review sa-review--with-notes">
              <div className="sa-stack">
                <ReviewDocument model={model} idPrefix="demo" />
                <AfterView result={SAMPLE_RESULT} verdict={model.verdict} />
                <Stamp verdict={model.verdict} risk={model.riskScore} />
              </div>
              <ReviewNotes model={model} idPrefix="demo" />
            </div>
          </div>
        </Section>

        <Section id="callouts" title="Callouts & tables">
          <div className="sa-stack">
            <Callout kind="note">Plain information the reader may want.</Callout>
            <Callout kind="limit">What a number or a claim does not tell you.</Callout>
            <Callout kind="error">Something failed, and the page says what to do next.</Callout>
          </div>
          <div style={{ marginTop: 'var(--sa-space-5)' }}>
            <DataTable
              caption="Every number comes with the test it came from"
              columns={[
                { key: 'number', header: 'Number', numeric: true },
                { key: 'test', header: 'Test' },
                { key: 'limit', header: 'Why not to over-trust it' },
              ]}
              rows={NUMBERS_WITH_LIMITS.map((n) => ({
                number: n.blocked ? `${n.number} (not published yet)` : n.number,
                test: n.test,
                limit: n.blocked ?? n.limit,
              }))}
            />
          </div>
          <div style={{ display: 'flex', gap: 'var(--sa-space-6)', flexWrap: 'wrap', marginTop: 'var(--sa-space-5)' }}>
            <Metric value="20 ms" label="median engine time, 7 live calls" />
            <Metric value="16 of 26" label="blind cases caught" />
          </div>
        </Section>

        <Section id="tabs" title="Code tabs & FAQ">
          <Tabs
            label="Language integration tabs"
            items={[
              { id: 'curl', label: 'cURL', content: <CodeBlock label="cURL" language="bash" code={SNIPPET_CURL} /> },
              { id: 'node', label: 'Node.js', content: <CodeBlock label="Node.js" language="ts" code={SNIPPET_NODE} /> },
            ]}
          />
          <div style={{ marginTop: 'var(--sa-space-6)' }}>
            <Faq items={FAQ_SAMPLE} />
          </div>
        </Section>

        <Section id="pricing" title="Plans">
          <p className="sa-lede" style={{ marginBottom: 'var(--sa-space-5)' }}>
            {PLANS_STATEMENT}
          </p>
          <PricingPlans plans={PLANS} />
          <div style={{ marginTop: 'var(--sa-space-5)' }}>
            <Callout kind="note" title="Billing">
              {BILLING_NOTE}
            </Callout>
          </div>
        </Section>

        <Section id="playground" title="Live playground">
          <Playground initialPresetId="personal-data" />
        </Section>
      </main>
    </SaRoot>
  );
}
