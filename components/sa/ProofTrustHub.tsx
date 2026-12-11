import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import './proof-trust.css';

export type ProofTrustRoute =
  | '/benchmarks'
  | '/benchmark/methodology'
  | '/comparison'
  | '/case-studies'
  | '/trust'
  | '/compliance/owasp-llm-top-10'
  | '/limitations'
  | '/changelog';

const PROOF_LINKS: Array<{ href: ProofTrustRoute; label: string }> = [
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/benchmark/methodology', label: 'Dataset & method' },
  { href: '/comparison', label: 'Compare' },
  { href: '/case-studies', label: 'Threat scenarios' },
];

const TRUST_LINKS: Array<{ href: ProofTrustRoute; label: string }> = [
  { href: '/trust', label: 'Trust center' },
  { href: '/compliance/owasp-llm-top-10', label: 'OWASP LLM Top 10' },
  { href: '/limitations', label: 'Known limitations' },
  { href: '/changelog', label: 'Changelog' },
];

export function ProofTrustNav({ active }: { active: ProofTrustRoute }) {
  return (
    <nav className="pt-hub-nav" aria-label="Proof and Trust navigation">
      <div className="pt-hub-group">
        <span className="pt-hub-label">Proof</span>
        {PROOF_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="pt-hub-pill"
            aria-current={active === item.href ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="pt-hub-group">
        <span className="pt-hub-label">Trust</span>
        {TRUST_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="pt-hub-pill"
            aria-current={active === item.href ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function ProofTrustCta({
  eyebrow = 'Verify in your own environment',
  title = 'Test SoterAI on your own prompts, agents, and repositories.',
  description = 'Run live checks in the playground without creating an account, install IDE Guard v1.3.1 in your editor, or review self-hosted deployment options with our team.',
  secondaryHref = '/enterprise',
  secondaryLabel = 'Enterprise architecture',
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <aside className="pt-closing" aria-label="Next steps">
      <div>
        <p className="pt-closing__eyebrow">{eyebrow}</p>
        <h2 className="pt-closing__title">{title}</h2>
        <p className="pt-closing__desc">{description}</p>
      </div>
      <div className="pt-closing__actions">
        <Link href="/playground" className="pt-closing__btn-primary">
          Try live playground <ArrowRight size={15} aria-hidden="true" />
        </Link>
        <Link href="/extensions/ide" className="pt-closing__btn-secondary">
          Install IDE Guard
        </Link>
        <Link href={secondaryHref} className="pt-closing__btn-secondary">
          {secondaryLabel}
        </Link>
      </div>
    </aside>
  );
}
