import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, ShieldCheck, Terminal } from 'lucide-react';
import { PLAYGROUND_CTA_LABEL } from '@/lib/marketing/cta';
import { buttonClass } from './buttonStyles';

const TELEMETRY = [
  { value: '98.40%', label: 'Regression recall' },
  { value: '0.00%', label: 'Benign FP' },
  { value: '9.3 ms', label: 'p50 analyzer' },
  { value: 'Self-host', label: 'Docker or Cloud' },
] as const;

export function HomeIntro() {
  return (
    <div className="soter-home__intro">
      <Link href="/extensions/ide" className="soter-home__release-pill">
        <span className="soter-home__release-dot" aria-hidden="true" />
        <span>IDE Guard v1.3.1</span>
        <span className="soter-home__release-sep" aria-hidden="true">·</span>
        <span>VS Code, Cursor, Windsurf, Kiro &amp; Antigravity</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </Link>

      <h1 className="sa-h1 soter-home__title" id="hero-title">
        Detect prompt injection.{' '}
        <span>Redact sensitive data.</span>
      </h1>

      <p className="soter-home__lead" data-home-summary="true">
        The AI security command layer for LLMs, RAG pipelines, IDEs, and autonomous agents. Inspect prompts and replies,
        redact secrets and PII, and hold risky tool calls for approval with a verifiable audit trail.
      </p>

      <div className="sa-hero__actions soter-home__actions">
        <Link href="/playground" className={buttonClass({ large: true })}>
          {PLAYGROUND_CTA_LABEL} <span aria-hidden="true">↗</span>
        </Link>
        <Link href="/extensions/ide" className={buttonClass({ variant: 'secondary', large: true })}>
          <Terminal size={16} aria-hidden="true" />
          Install IDE Guard
        </Link>
        <Link href="/signup" className={buttonClass({ variant: 'ghost', large: true })}>
          Create a free account
        </Link>
      </div>

      <dl className="soter-home__telemetry" aria-label="Measured product metrics">
        {TELEMETRY.map((item) => (
          <div key={item.label} className="soter-home__telemetry-item">
            <dt>{item.value}</dt>
            <dd>{item.label}</dd>
          </div>
        ))}
      </dl>

      <p className="soter-home__privacy">
        <ShieldCheck size={14} aria-hidden="true" className="soter-home__privacy-icon" />
        <span>
          Public playground runs on our server and is rate limited — Use sample data, not real secrets. <Link href="/playground" className="underline">Paste your own text in the playground.</Link> Self-host with Docker, Postgres &amp; Redis for full data residency.
        </span>
      </p>

      <nav className="soter-home__audiences" aria-label="Choose your starting point">
        <Link href="/docs/quickstart">
          <CheckCircle2 size={14} aria-hidden="true" />
          For developers <span aria-hidden="true">→</span>
        </Link>
        <Link href="/ai-user-security">
          <CheckCircle2 size={14} aria-hidden="true" />
          For security teams <span aria-hidden="true">→</span>
        </Link>
        <Link href="/enterprise">
          <CheckCircle2 size={14} aria-hidden="true" />
          Enterprise pilots <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </div>
  );
}
