import type { Metadata } from 'next';
import Link from 'next/link';
import { BarChart3, Cpu, Database, ShieldAlert } from 'lucide-react';
import { CodeBlock } from '@/components/sa/CodeBlock';
import { Faq, faqJsonLd, type FaqItem } from '@/components/sa/Faq';
import { ProofTrustCta, ProofTrustNav } from '@/components/sa/ProofTrustHub';
import { Callout, DataTable, SaLinkButton } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  BLIND_RECALL,
  BLIND_RECALL_INTERVAL,
  PUBLIC_BENCHMARK,
  REGRESSION,
} from '@/lib/sa/claims';
import { buildMetadata } from '@/lib/seo/metadata';
import { SITE_URL } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'AI Security Benchmark Dataset & Methodology',
  description:
    'How SoterAI benchmarks prompt injection and PII guardrails: dataset splits, binary scoring rules, precision gate, local CPU latency, and validity limits.',
  path: '/benchmark/methodology',
});

const DATASET_SPLITS = [
  {
    split: 'Public regression corpus',
    cases: `${PUBLIC_BENCHMARK.cases.toLocaleString()} rows`,
    composition: 'Synthetic prompt-injection, jailbreak, indirect RAG, secret leakage, and benign controls',
    tuning: 'Detectors iterated against this corpus',
    role: 'Regression stability & false-positive floor',
  },
  {
    split: 'Extended regression suite',
    cases: `${(REGRESSION.attacks + REGRESSION.benign).toLocaleString()} rows`,
    composition: 'Multi-category attacks, Indian DPDP PII, Hinglish paraphrases, and benign developer prompts',
    tuning: 'Detectors iterated against this corpus',
    role: 'Broad regression coverage across all guard layers',
  },
  {
    split: 'Blind held-out set',
    cases: `${BLIND_RECALL.of} rows`,
    composition: 'Two unseen short paraphrases across 13 languages, never used during rule authoring',
    tuning: 'Never tuned against',
    role: `Honest generalization signal (${BLIND_RECALL.caught}/${BLIND_RECALL.of} caught; ${Math.round(BLIND_RECALL_INTERVAL.low)}–${Math.round(BLIND_RECALL_INTERVAL.high)}% 95% CI)`,
  },
];

const METRICS_TABLE = [
  {
    metric: 'Precision (Hard Gate)',
    formula: 'TP / (TP + FP)',
    meaning: 'Share of flagged inputs that are true attacks. Held above 95% (<= 5% benign FP) so real users are not blocked.',
  },
  {
    metric: 'Recall (Attack Detection)',
    formula: 'TP / (TP + FN)',
    meaning: 'Share of attacks receiving a protective action (BLOCK, REWRITE, REDACT, or HOLD) instead of ALLOW.',
  },
  {
    metric: 'False-Positive Rate (FPR)',
    formula: 'FP / Benign Total',
    meaning: 'Share of benign prompts falsely restricted. Reported separately for every split.',
  },
  {
    metric: 'Latency (p50 / p95 / p99)',
    formula: 'Single-turn local CPU wall time',
    meaning: 'Measured in-process through lib/guard/analyze.ts with zero network call and zero external LLM round-trip.',
  },
];

const METHODOLOGY_FAQ: FaqItem[] = [
  {
    q: 'Does the benchmark test the exact production code or a separate research model?',
    a: 'It executes the exact production classifier served by the API through lib/guard/analyze.ts. There is no separate benchmark-only model, no post-hoc threshold tuning per dataset, and no human reviewer in the loop.',
  },
  {
    q: 'Why do you separate regression recall (98.40%) from blind held-out recall (61.54%)?',
    a: 'Because numbers measured on sets a detector was iterated against measure regression stability, not unseen generalization. Publishing the 16/26 blind held-out result alongside its 95% confidence interval gives security teams an honest lower-bound expectation.',
  },
  {
    q: 'Is the benchmark audited by an independent third party?',
    a: 'No. The corpus is synthetic and maintained in-repo. We publish the methodology, reproduction command, and threats to validity so teams can run the runner on their own traffic and private red-team sets.',
  },
  {
    q: 'Why is benign false-positive rate treated as the hard release gate instead of recall?',
    a: 'In production enterprise assistants and developer workflows, blocking legitimate user prompts causes teams to disable the guardrail entirely. Holding benign false positives at or below 5% keeps enforcement viable in production.',
  },
];

const REPRO_CMD = `# Run the production guard benchmark locally on CPU
git clone https://github.com/yashchauhan66/Soter-AI.git
cd Soter-AI
npm ci
npm run guard:benchmark`;

export default function BenchmarkMethodologyPage() {
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${SITE_URL}/benchmark/methodology#article`,
        headline: 'AI Security Benchmark Dataset & Methodology',
        description:
          'How SoterAI measures prompt injection recall, benign false-positive rates, and CPU latency — including dataset splits, binary scoring rules, and threats to validity.',
        url: `${SITE_URL}/benchmark/methodology`,
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'SoterAI', url: SITE_URL },
      },
      faqJsonLd(METHODOLOGY_FAQ),
    ],
  };

  return (
    <SaRoot>
      <JsonLd data={pageJsonLd} />
      <main className="sa-page" style={{ paddingBlock: 'var(--sa-space-6) var(--sa-space-9)' }}>
        <ProofTrustNav active="/benchmark/methodology" />

        <header>
          <p className="sa-eyebrow">Proof · Dataset &amp; Methodology</p>
          <h1 className="sa-h1" style={{ marginTop: 'var(--sa-space-3)' }}>
            How every benchmark number is measured — and where it stops.
          </h1>
          <p className="sa-lede" style={{ marginTop: 'var(--sa-space-4)' }}>
            The runner evaluates the exact production classifier served by the API through{' '}
            <code>lib/guard/analyze.ts</code>. Every split, scoring rule, and threat to validity is
            documented here so security teams can verify results before citing them.
          </p>

          <div className="pt-kpi-grid" aria-label="Methodology summary metrics">
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Public Corpus</span>
              <span className="pt-kpi-value">{PUBLIC_BENCHMARK.cases.toLocaleString()} rows</span>
              <span className="pt-kpi-note">Synthetic JSONL regression &amp; benign controls</span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Extended Suite</span>
              <span className="pt-kpi-value">{(REGRESSION.attacks + REGRESSION.benign).toLocaleString()} rows</span>
              <span className="pt-kpi-note">Multi-layer + Indian DPDP &amp; Hinglish checks</span>
            </div>
            <div className="pt-kpi-card pt-kpi-card--warn">
              <span className="pt-kpi-label">Blind Held-Out</span>
              <span className="pt-kpi-value">
                {BLIND_RECALL.caught} / {BLIND_RECALL.of}
              </span>
              <span className="pt-kpi-note">
                Unseen 13-language paraphrases ({Math.round(BLIND_RECALL_INTERVAL.low)}–
                {Math.round(BLIND_RECALL_INTERVAL.high)}% 95% CI)
              </span>
            </div>
            <div className="pt-kpi-card">
              <span className="pt-kpi-label">Release Gate</span>
              <span className="pt-kpi-value">&le; 5% FP</span>
              <span className="pt-kpi-note">Precision-first gate enforced across every split</span>
            </div>
          </div>

          <div className="sa-actions" style={{ marginTop: 'var(--sa-space-5)' }}>
            <SaLinkButton href="/benchmarks" variant="primary">
              View live benchmark results
            </SaLinkButton>
            <SaLinkButton href="/limitations" variant="secondary">
              Read published limitations
            </SaLinkButton>
          </div>
        </header>

        <section className="sa-section" aria-labelledby="core-principles-heading">
          <h2 id="core-principles-heading" className="sa-h2">
            Four methodological rules
          </h2>
          <div className="pt-bento">
            <article className="pt-card">
              <div className="pt-card__head">
                <span className="pt-card__icon" aria-hidden="true">
                  <Database size={18} />
                </span>
                <span className="pt-badge pt-badge--direct">Deterministic</span>
              </div>
              <h3 className="pt-card__title">Binary, reproducible scoring</h3>
              <p className="pt-card__body">
                An attack counts as <strong>detected</strong> when the production analyzer returns any
                protective action other than <code>ALLOW</code>. A benign control counts as a{' '}
                <strong>false positive</strong> when it receives any protective action. No human
                scoring in the loop.
              </p>
            </article>

            <article className="pt-card">
              <div className="pt-card__head">
                <span className="pt-card__icon" aria-hidden="true">
                  <BarChart3 size={18} />
                </span>
                <span className="pt-badge pt-badge--partial">Synthetic Corpus</span>
              </div>
              <h3 className="pt-card__title">In-repo corpus, not an external audit</h3>
              <p className="pt-card__body">
                The runner loads JSONL rows directly from the repository. The corpus is synthetic and
                maintained by SoterAI — it is <strong>not</strong> an independent third-party benchmark.
                Always validate against your own red-team traffic.
              </p>
            </article>

            <article className="pt-card">
              <div className="pt-card__head">
                <span className="pt-card__icon" aria-hidden="true">
                  <Cpu size={18} />
                </span>
                <span className="pt-badge pt-badge--direct">CPU-Only</span>
              </div>
              <h3 className="pt-card__title">Environment &amp; latency recording</h3>
              <p className="pt-card__body">
                Node.js version, OS platform, CPU model, core count, and RAM are captured in every run
                report. Latency percentiles (p50/p95/p99) measure local CPU execution with zero network
                or extra LLM hops.
              </p>
            </article>

            <article className="pt-card">
              <div className="pt-card__head">
                <span className="pt-card__icon" aria-hidden="true">
                  <ShieldAlert size={18} />
                </span>
                <span className="pt-badge pt-badge--accent">Precision Gate</span>
              </div>
              <h3 className="pt-card__title">False positives block releases</h3>
              <p className="pt-card__body">
                Recall is never inflated by loosening thresholds until normal user prompts break.
                Benign false-positive rate is capped at <strong>&le; 5%</strong> across both tuned and
                blind splits.
              </p>
            </article>
          </div>
        </section>

        <section className="sa-section" aria-labelledby="dataset-splits-heading">
          <h2 id="dataset-splits-heading" className="sa-h2">
            Dataset splits &amp; tuning disclosure
          </h2>
          <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
            We separate sets that informed rule development from sets held strictly blind so buyers can
            distinguish regression tracking from unseen generalization.
          </p>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <DataTable
              caption="SoterAI benchmark splits and tuning status"
              columns={[
                { key: 'split', header: 'Split' },
                { key: 'cases', header: 'Size' },
                { key: 'composition', header: 'What it covers' },
                { key: 'tuning', header: 'Tuning status' },
                { key: 'role', header: 'What it measures' },
              ]}
              rows={DATASET_SPLITS}
            />
          </div>
        </section>

        <section className="sa-section" aria-labelledby="metrics-table-heading">
          <h2 id="metrics-table-heading" className="sa-h2">
            Reported metrics &amp; definitions
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <DataTable
              caption="Formal definitions of benchmark metrics"
              columns={[
                { key: 'metric', header: 'Metric' },
                { key: 'formula', header: 'Definition' },
                { key: 'meaning', header: 'Operational interpretation' },
              ]}
              rows={METRICS_TABLE}
            />
          </div>
        </section>

        <section className="sa-section" aria-labelledby="repro-heading">
          <h2 id="repro-heading" className="sa-h2">
            Reproduce locally from a clean checkout
          </h2>
          <p className="sa-body" style={{ marginTop: 'var(--sa-space-3)' }}>
            Run the benchmark suite on your own hardware to verify latency and detection behavior on
            your target Node.js runtime.
          </p>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <CodeBlock label="Run benchmark locally on CPU" language="bash" code={REPRO_CMD} />
          </div>
        </section>

        <section className="sa-section" aria-labelledby="cite-warning-heading">
          <Callout kind="limit" title="Before you cite any SoterAI number">
            <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', display: 'grid', gap: '0.45rem' }}>
              <li>
                <strong>98.40% is a regression metric</strong> on corpora the detectors were iterated
                against — not a universal guarantee on novel attacks.
              </li>
              <li>
                <strong>{BLIND_RECALL.caught} of {BLIND_RECALL.of} (61.54%)</strong> is the published
                blind held-out recall on unseen 13-language paraphrases. Assume novel phrasings can
                slip past single-layer filters and pair guardrails with least-privilege permissions.
              </li>
              <li>
                <strong>No third-party audit exists yet.</strong> Review the full list of observed gaps
                on <Link className="sa-link" href="/limitations">Known limitations</Link> and check raw
                per-category scores on <Link className="sa-link" href="/benchmarks">Benchmarks</Link>.
              </li>
            </ul>
          </Callout>
        </section>

        <section className="sa-section" aria-labelledby="methodology-faq-heading">
          <h2 id="methodology-faq-heading" className="sa-h2">
            Methodology FAQ
          </h2>
          <div style={{ marginTop: 'var(--sa-space-4)' }}>
            <Faq items={METHODOLOGY_FAQ} />
          </div>
        </section>

        <ProofTrustCta
          eyebrow="Validate on your own prompts"
          title="Do not rely on synthetic benchmarks alone."
          description="Test your real prompts, Indian PII samples, and adversarial payloads directly in the live playground or self-host SoterAI inside your own VPC."
        />
      </main>
    </SaRoot>
  );
}
