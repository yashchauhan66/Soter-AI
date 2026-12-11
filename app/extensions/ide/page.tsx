import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Layers,
  Package,
  ShieldCheck,
} from 'lucide-react';
import {
  Badge,
  Card,
  CardHeader,
  MetaList,
  cardButtonClass,
} from '@/components/cards/CardPrimitives';
import { IdeIcon } from '@/components/cards/IdeIcons';
import {
  CommandTabs,
  CopyField,
  ManualStepsDisclosure,
} from '@/components/cards/InteractiveCardControls';
import { IdeDiskMemoryDiagram } from '@/components/marketing/ArchitectureDiagram';
import { Callout, StatusBadge } from '@/components/sa/primitives';
import { SaRoot } from '@/components/sa/SaRoot';
import { JsonLd } from '@/components/seo/JsonLd';
import { SURFACES } from '@/lib/sa/surfaces';
import { buildMetadata, faqPageLd } from '@/lib/seo/metadata';
import {
  DIRECT_VSIX_URL,
  EDITOR_OPTIONS,
  EXTENSION_ID,
  EXTENSION_LICENSE,
  EXTENSION_PUBLISHER,
  EXTENSION_RELEASED_DATE,
  EXTENSION_SHA256,
  EXTENSION_VERSION,
  EXTENSION_VSIX_FILENAME,
  EXTENSION_VSIX_SIZE,
  ISSUE_URL,
  OPEN_VSX_URL,
  VSCODE_MARKETPLACE_URL,
  VSIX_SHA256_URL,
  type EditorOption,
} from './extensionData';
import './ide-extension.css';
import { IdeCapabilitiesBand } from './IdeCapabilitiesBand';
import { IdeHeroDemo } from './IdeHeroDemo';
import { DEPLOYMENT_CONTROLS, HERO_METRICS } from './idePageContent';
import { OpenIdeButton } from './OpenIdeButton';

const mcpSurface = SURFACES.find((surface) => surface.href === '/mcp-security')!;

export const metadata: Metadata = buildMetadata({
  title: 'SoterAI IDE Guard: Local AI Secret Vault',
  description:
    'Install SoterAI IDE Guard v1.3.1 in one click for VS Code, Cursor, Windsurf, Kiro, Antigravity & VSCodium. Keep .env secrets masked on disk.',
  path: '/extensions/ide',
});

const applicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'SoterAI IDE Guard',
  applicationCategory: 'DeveloperApplication',
  applicationSubCategory: 'SecurityApplication',
  operatingSystem: 'Windows, macOS, Linux',
  softwareVersion: EXTENSION_VERSION,
  datePublished: '2026-12-09',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  downloadUrl: VSCODE_MARKETPLACE_URL,
  installUrl: [VSCODE_MARKETPLACE_URL, OPEN_VSX_URL],
  softwareRequirements:
    'Visual Studio Code 1.85.0 or a compatible desktop editor. Runtime coverage is scoped to VS Code; other editor runtimes are untested.',
  description:
    'Local-first AI security and zero-secret vaulting extension for VS Code and Open VSX editors. Keeps .env secrets masked on disk while hydrating apps in memory.',
};

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to protect .env secrets locally with SoterAI IDE Guard',
  description:
    'Install SoterAI IDE Guard, vault local .env credentials into OS-encrypted storage, and launch your local server with in-memory secret hydration.',
  step: [
    {
      '@type': 'HowToStep',
      position: 1,
      name: 'Install SoterAI IDE Guard v' + EXTENSION_VERSION,
      text: 'Click your editor button on soterai.in/extensions/ide, run code --install-extension soterai.soterai-ide-guard, or sideload the verified VSIX package.',
    },
    {
      '@type': 'HowToStep',
      position: 2,
      name: 'Vault .env and config secrets locally',
      text: 'Open the SoterAI Control Panel to move credentials into OS-encrypted AES-256-GCM storage and replace disk values with [SOTERAI_PROTECTED_*] placeholders.',
    },
    {
      '@type': 'HowToStep',
      position: 3,
      name: 'Launch your app with the soterai CLI',
      text: 'Run soterai app, soterai smooth, or soterai strict so your local process receives decrypted secrets in memory while workspace files remain masked on disk.',
    },
  ],
};

const IDE_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How does SoterAI IDE Guard protect .env secrets without breaking my local app?',
    a: 'IDE Guard uses a Disk vs. Memory architecture. On disk, real secret values in .env files are replaced with [SOTERAI_PROTECTED_*] placeholders so AI coding assistants and local MCP servers never see raw credentials. When you launch your server through SoterAI, real secrets are decrypted in RAM and injected only into your app process.',
  },
  {
    q: 'Which editors support one-click installation of IDE Guard?',
    a: 'IDE Guard provides one-click protocol links and CLI install commands for VS Code, Cursor, Windsurf, Kiro, Antigravity, and VSCodium via VS Marketplace, Open VSX Registry, and direct VSIX download with SHA-256 verification. Public runtime verification is currently scoped to VS Code.',
  },
  {
    q: 'What is the difference between App-Only, Smooth, and Strict mode?',
    a: 'App-Only (soterai app) injects decrypted secrets strictly into your target app with auto-restart on file save. Smooth (soterai smooth) opens a protected interactive terminal where standard dev commands receive secrets in memory with automatic output redaction. Strict (soterai strict) isolates secrets over cooperative IPC (Named Pipes / Unix sockets) for Node.js and Python, plus strict launch for other stacks.',
  },
  {
    q: 'Does IDE Guard upload my source code or .env secrets to external servers?',
    a: 'No. Secret vaulting, .env masking, live scanning, and in-memory secret injection run locally on your machine using AES-256-GCM encryption.',
  },
  {
    q: 'Which programming languages and frameworks work with IDE Guard?',
    a: 'IDE Guard supports 12+ languages including Node.js, TypeScript, Python, Go, Rust, Java, Kotlin, C#/.NET, PHP, Ruby, Elixir, Dart, Swift, and frameworks such as Next.js, Vite, Express, FastAPI, Django, and Spring Boot.',
  },
  {
    q: 'Does protection keep running if I reload my editor window?',
    a: 'Yes. The mode-aware soterai CLI (soterai app, soterai smooth, soterai strict) restores its workspace runtime cleanly across Developer: Reload Window without dropping secret masking on disk.',
  },
];

const QUICK_NAV = [
  { href: '#editors', label: '1-Click Editor Install' },
  { href: '#direct-vsix', label: 'Offline VSIX & SHA-256' },
  { href: '#modes', label: 'Protection Modes' },
  { href: '#capabilities', label: 'Capabilities & Stacks' },
  { href: '#disk-memory-arch', label: 'Architecture' },
  { href: '#teams', label: 'Enterprise Governance' },
  { href: '#ide-faq', label: 'FAQ' },
] as const;

function getEditorProtocol(editor: EditorOption): string {
  return editor.deepLink.split(':')[0] + ':';
}

function getEditorInstallLine(editor: EditorOption): string {
  const protocol = getEditorProtocol(editor);
  return `Launches ${editor.name} via ${protocol} and installs directly from ${editor.listingLabel}.`;
}

export default function IdeExtensionPage() {
  const vsixVerifyTabs = [
    {
      id: 'unix',
      label: 'macOS / Linux',
      command: `shasum -a 256 ${EXTENSION_VSIX_FILENAME}`,
    },
    {
      id: 'windows',
      label: 'Windows PowerShell',
      command: `Get-FileHash .\${EXTENSION_VSIX_FILENAME} -Algorithm SHA256`,
    },
  ];

  const vsixMeta = [
    { label: 'Version', value: EXTENSION_VERSION, mono: true },
    { label: 'Size', value: EXTENSION_VSIX_SIZE },
    { label: 'Released', value: EXTENSION_RELEASED_DATE },
    { label: 'Registry', value: 'Open VSX' },
    { label: 'License', value: EXTENSION_LICENSE },
  ];

  return (
    <SaRoot>
      <JsonLd data={applicationSchema} />
      <JsonLd data={howToSchema} />
      <JsonLd data={faqPageLd(IDE_FAQS)} />

      <div className="sa-page"><main className="ide-page">
        <section className="ide-hero">
          <div className="container-page pt-10 pb-14 lg:pt-14 lg:pb-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
              <div className="min-w-0">
                <div className="ide-release-pill">
                  <span className="ide-release-dot" aria-hidden="true" />
                  <span>IDE Guard v{EXTENSION_VERSION}</span>
                  <span className="ide-release-sep" aria-hidden="true">·</span>
                  <span>{EXTENSION_RELEASED_DATE}</span>
                  <span className="ide-release-sep" aria-hidden="true">·</span>
                  <span className="ide-release-ok">Verified on VS Code</span>
                </div>

                <h1 className="ide-hero__title">
                  Keep project secrets off disk{' '}
                  <span className="ide-hero__title-accent">while AI coding tools run.</span>
                </h1>

                <p className="ide-hero__lead">
                  SoterAI IDE Guard replaces raw credentials in local environment files with safe{' '}
                  <code className="rounded border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--ec-text)]">
                    [SOTERAI_PROTECTED_*]
                  </code>{' '}
                  placeholders on disk and decrypts real values strictly into your running app process in memory.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a href="#editors" className={cardButtonClass('primary', '!px-5 !min-h-[46px]')}>
                    <span>Install in your IDE</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                  <a
                    href="#direct-vsix"
                    className={cardButtonClass('secondary', '!px-4 !min-h-[46px]')}
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Offline VSIX + SHA-256</span>
                  </a>
                  <Link
                    href="/docs/ide-guard"
                    className={cardButtonClass('tertiary', 'ml-1 inline-flex items-center gap-1.5')}
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    <span>Read documentation</span>
                  </Link>
                </div>

                <dl className="ide-kpi-strip" aria-label="SoterAI IDE Guard key specifications">
                  {HERO_METRICS.map((metric) => (
                    <div key={metric.label} className="ide-kpi-item">
                      <dt>{metric.value}</dt>
                      <dd>{metric.label}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[13px] text-[var(--ec-text-muted)]">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--ec-success)]" aria-hidden="true" />
                    No cloud account required
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--ec-success)]" aria-hidden="true" />
                    SHA-256 verified VSIX artifact
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--ec-success)]" aria-hidden="true" />
                    Zero changes to git workflow
                  </li>
                </ul>
              </div>

              <IdeHeroDemo />
            </div>
          </div>
        </section>

        <nav aria-label="IDE Guard sections" className="ide-subnav">
          <div className="container-page ide-subnav__inner">
            <div className="ide-subnav__links">
              {QUICK_NAV.map((item) => (
                <a key={item.href} href={item.href} className="ide-subnav__pill">
                  {item.label}
                </a>
              ))}
            </div>
            <span className="font-mono text-[11.5px] text-[var(--ec-text-muted)]">
              ID: <strong className="font-semibold text-[var(--ec-text)]">{EXTENSION_ID}</strong>
            </span>
          </div>
        </nav>

        <section
          id="editors"
          aria-labelledby="editors-heading"
          className="ide-section py-16 lg:py-24"
        >
          <div className="container-page">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="ide-eyebrow">One-Click Editor Install</span>
                <h2 id="editors-heading" className="ide-heading">
                  Install IDE Guard v{EXTENSION_VERSION} directly in your editor
                </h2>
                <p className="ide-subcopy">
                  Choose your IDE below to open its native extension view straight to{' '}
                  <code className="rounded border border-[var(--ec-border)] bg-[var(--ec-subtle)] px-1.5 py-0.5 font-mono text-[12.5px] text-[var(--ec-text)]">
                    {EXTENSION_ID}
                  </code>
                  , or expand manual CLI instructions for scripted provisioning.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={VSCODE_MARKETPLACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardButtonClass('secondary', '!min-h-[38px] !px-3.5 !py-1.5 !text-[13px]')}
                >
                  <span>VS Marketplace</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <a
                  href={OPEN_VSX_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardButtonClass('secondary', '!min-h-[38px] !px-3.5 !py-1.5 !text-[13px]')}
                >
                  <span>Open VSX</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>

            <ul className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {EDITOR_OPTIONS.map((editor) => {
                const isScopedVsCode = editor.name === 'Visual Studio Code';
                const isBeta = editor.status === 'registry-ready';
                return (
                  <li
                    key={editor.name}
                    data-editor={editor.name}
                    data-runtime-coverage={isScopedVsCode ? 'scoped-vs-code' : 'untested'}
                    className={
                      isScopedVsCode
                        ? 'ide-editor-card ide-editor-card--featured'
                        : 'ide-editor-card'
                    }
                  >
                    <div>
                      <CardHeader
                        icon={<IdeIcon name={editor.icon} size={20} />}
                        title={editor.name}
                        statusBadge={
                          isScopedVsCode ? (
                            <Badge variant="success">Verified</Badge>
                          ) : isBeta ? (
                            <Badge variant="neutral">Registry ready</Badge>
                          ) : (
                            <Badge variant="neutral">Beta · {editor.listingLabel}</Badge>
                          )
                        }
                      />

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="ide-protocol-chip">{getEditorProtocol(editor)}</span>
                        <span className="font-sans text-[12.5px] text-[var(--ec-text-muted)]">
                          {editor.summary}
                        </span>
                      </div>

                      <p className="mt-3 font-sans text-[13.5px] leading-[1.6] text-[var(--ec-text-muted)]">
                        {getEditorInstallLine(editor)}
                      </p>
                    </div>

                    <div className="min-w-0 space-y-2.5">
                      <OpenIdeButton
                        ideName={editor.name}
                        href={editor.deepLink}
                        altDeepLink={editor.altDeepLink}
                        fallbackCommand={editor.command}
                        downloadUrl={editor.downloadUrl}
                        listingUrl={editor.listingUrl}
                        className={cardButtonClass('primary', 'w-full')}
                      >
                        Open in {editor.name}
                      </OpenIdeButton>

                      <ManualStepsDisclosure
                        editorName={editor.name}
                        command={editor.command}
                        fallbackNode={
                          <a
                            href={editor.listingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[var(--ec-accent)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ec-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ec-subtle)]"
                          >
                            {editor.listingLabel} fallback
                          </a>
                        }
                      />

                      <p className="text-center text-xs text-[#71717A]">
                        Don&apos;t have {editor.name}?{' '}
                        <a
                          href={editor.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#09090B] underline decoration-[#D4D4D8] underline-offset-4 transition hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
                        >
                          Install {editor.name} ?
                        </a>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Card
              id="direct-vsix"
              as="section"
              aria-labelledby="direct-vsix-heading"
              className="mt-10 !p-6 sm:!p-7"
            >
              <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-9">
                <div className="min-w-0 space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="accent">Offline &amp; Air-Gapped Ready</Badge>
                      <Badge variant="neutral" className="font-mono">
                        SHA-256 Verified
                      </Badge>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-3">
                      <span className="ide-cap-icon" aria-hidden="true">
                        <Package size={19} />
                      </span>
                      <h3
                        id="direct-vsix-heading"
                        className="font-[family-name:var(--sa-font-display)] text-[22px] font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ec-text)]"
                      >
                        Direct VSIX Package &amp; Checksum Verification
                      </h3>
                      <Badge variant="neutral" className="font-mono">
                        v{EXTENSION_VERSION}
                      </Badge>
                    </div>

                    <p className="mt-2.5 font-sans text-[14.5px] leading-[1.6] text-[var(--ec-text-muted)]">
                      For locked-down corporate laptops or environments without marketplace access. Download the release package and verify its SHA-256 digest before rollout.
                    </p>
                  </div>

                  <MetaList items={vsixMeta} />

                  <div className="min-w-0 space-y-1.5">
                    <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text)]">
                      Release SHA-256 Digest
                    </p>
                    <CopyField value={EXTENSION_SHA256} label="SHA-256 checksum" truncateMiddle />
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text)]">
                      Verify Checksum Locally
                    </p>
                    <CommandTabs tabs={vsixVerifyTabs} ariaLabel="Verify VSIX checksum commands" />
                    <p className="font-sans text-[13px] text-[var(--ec-text-muted)]">
                      Confirm the hash output matches the SHA-256 digest above byte-for-byte.
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text)]">
                      Sideload via CLI
                    </p>
                    <CopyField
                      value={`code --install-extension ${EXTENSION_VSIX_FILENAME}`}
                      label="VSIX install command"
                    />
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-between rounded-[12px] border border-[var(--ec-border)] bg-[var(--ec-subtle)] p-5 sm:p-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">
                      <ShieldCheck size={14} className="text-[var(--ec-success)]" aria-hidden="true" />
                      <span>Signed Release Artifact</span>
                    </div>

                    <a
                      href={DIRECT_VSIX_URL}
                      className={cardButtonClass('primary', 'w-full flex-col !gap-0.5 !py-3.5')}
                    >
                      <span className="inline-flex items-center gap-2 text-[14.5px] font-semibold">
                        <Download size={16} aria-hidden="true" />
                        Download VSIX Package
                      </span>
                      <span className="font-mono text-[11.5px] font-normal text-white/90">
                        {EXTENSION_VSIX_SIZE} · {EXTENSION_VSIX_FILENAME}
                      </span>
                    </a>

                    <a
                      href={OPEN_VSX_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cardButtonClass('secondary', 'w-full')}
                    >
                      <span>Inspect on Open VSX Registry</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
                      <Link href="/changelog" className={cardButtonClass('tertiary')}>
                        Release notes
                      </Link>
                      <a
                        href={VSIX_SHA256_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardButtonClass('tertiary')}
                      >
                        Checksum file (.sha256)
                      </a>
                    </div>
                  </div>

                  <div className="mt-6 space-y-1 border-t border-[var(--ec-border)] pt-4 font-sans text-[12.5px] text-[var(--ec-text-muted)]">
                    <p>
                      Publisher:{' '}
                      <span className="font-mono font-medium text-[var(--ec-text)]">
                        {EXTENSION_PUBLISHER}
                      </span>
                    </p>
                    <p>
                      Minimum API:{' '}
                      <span className="font-mono font-medium text-[var(--ec-text)]">
                        VS Code ^1.85.0
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <IdeCapabilitiesBand />

        <section
          id="disk-memory-arch"
          aria-labelledby="disk-memory-arch-heading"
          className="ide-section py-16 lg:py-24"
        >
          <div className="container-page">
            <div className="max-w-3xl">
              <span className="ide-eyebrow">Security Architecture</span>
              <h2 id="disk-memory-arch-heading" className="ide-heading">
                Disk stays masked while your running app receives real secrets in memory
              </h2>
              <p className="ide-subcopy">
                AI coding assistants, terminal scrollback, git diffs, and local MCP servers read workspace files directly from disk. SoterAI keeps real credentials encrypted in your local AES-256-GCM OS vault and hydrates them only inside your target runtime process.
              </p>
            </div>
            <div className="mt-7">
              <IdeDiskMemoryDiagram />
            </div>
          </div>
        </section>

        <section
          id="teams"
          aria-labelledby="teams-heading"
          className="ide-section--sunken py-16 lg:py-24"
        >
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
              <div>
                <span className="ide-eyebrow">Enterprise Governance</span>
                <h2 id="teams-heading" className="ide-heading">
                  Plan a scoped engineering pilot
                </h2>
                <p className="ide-subcopy">
                  Evaluate workspace policy, local redacted audit evidence, and optional loopback broker controls inside your own supported editor configuration.
                </p>

                <ul className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {DEPLOYMENT_CONTROLS.map((item) => (
                    <Card key={item.title} as="li" className="!p-5">
                      <h3 className="font-sans text-[15px] font-semibold text-[var(--ec-text)]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 font-sans text-[13.5px] leading-[1.6] text-[var(--ec-text-muted)]">
                        {item.copy}
                      </p>
                    </Card>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/contact-sales" className={cardButtonClass('primary')}>
                    Talk to security engineering
                  </Link>
                  <Link href="/docs/ide-guard" className={cardButtonClass('secondary')}>
                    IDE Guard user guide
                  </Link>
                  <Link href="/trust" className={cardButtonClass('secondary')}>
                    Trust &amp; architecture
                  </Link>
                </div>
              </div>

              <div className="space-y-4">
                <aside aria-labelledby="coverage-heading">
                  <div className="flex items-center gap-2">
                    <Layers size={17} className="text-[rgb(var(--sa-brand))]" aria-hidden="true" />
                    <h2
                      id="coverage-heading"
                      className="font-[family-name:var(--sa-font-display)] text-[22px] font-medium tracking-[-0.02em] text-[var(--ec-text)]"
                    >
                      Clear coverage, including honest boundaries
                    </h2>
                  </div>
                  <div className="mt-4">
                    <Callout kind="limit" title="Detection is not universal blocking">
                      Explicit scan commands, vaulted workspace files, and supported broker routes protect managed paths. Other prompts, direct network traffic and same-user processes reading files can bypass these checks. Detection-only paths provide guidance, not enforced containment. Other editor runtimes remain untested in the current public coverage claim.
                    </Callout>
                  </div>
                </aside>

                <Callout kind="limit" title="MCP and agent guard is experimental">
                  <p className="sa-body">
                    <Link href={mcpSurface.href} className="sa-link">
                      MCP and agent guard
                    </Link>{' '}
                    <StatusBadge status={mcpSurface.status} /> &mdash; {mcpSurface.gap}
                  </p>
                </Callout>
              </div>
            </div>
          </div>
        </section>

        <section id="ide-faq" aria-labelledby="ide-faq-heading" className="ide-section py-16 lg:py-24">
          <div className="container-page">
            <span className="ide-eyebrow">Frequently Asked Questions</span>
            <h2 id="ide-faq-heading" className="ide-heading">
              IDE Guard FAQ
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {IDE_FAQS.map((item) => (
                <Card key={item.q} className="!p-5 sm:!p-6">
                  <h3 className="font-sans text-[15.5px] font-semibold leading-[1.45] text-[var(--ec-text)]">
                    {item.q}
                  </h3>
                  <p className="mt-2 font-sans text-[14px] leading-[1.65] text-[var(--ec-text-muted)]">
                    {item.a}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="release" className="bg-[rgb(var(--sa-paper))] py-14 lg:py-16">
          <div className="container-page">
            <div className="ide-closing">
              <div className="max-w-xl">
                <p className="ide-eyebrow ide-eyebrow--dark">Ready in 60 Seconds · Local-First</p>
                <h2 className="mt-2 font-[family-name:var(--sa-font-display)] text-[26px] font-medium leading-[1.2] tracking-[-0.025em] text-white sm:text-[30px]">
                  Protect your local .env secrets before your next AI coding session
                </h2>
                <p className="mt-2.5 font-sans text-[14.5px] leading-[1.6] text-[#D4D1CA]">
                  Install SoterAI IDE Guard v{EXTENSION_VERSION} in one click, verify the SHA-256 VSIX digest, or talk to security engineering about a scoped team rollout.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a href="#editors" className="ide-closing__btn-primary">
                  <span>Install IDE Guard</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
                <Link href="/docs/ide-guard" className="ide-closing__btn-secondary">
                  <span>Read User Guide</span>
                </Link>
                <Link href="/docs" className="ide-closing__btn-secondary">
                  <span>All Docs</span>
                </Link>
              </div>
            </div>

            <div className="mt-10 border-t border-[rgb(var(--sa-hairline))] pt-8">
              <h2
                id="release"
                className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--ec-text-muted)]"
              >
                Release identity and support
              </h2>

              <MetaList
                className="mt-3.5"
                items={[
                  { label: 'Extension ID', value: EXTENSION_ID, mono: true },
                  { label: 'Version', value: `v${EXTENSION_VERSION}`, mono: true },
                  { label: 'Released', value: EXTENSION_RELEASED_DATE },
                  { label: 'Minimum VS Code API', value: '^1.85.0', mono: true },
                  { label: 'License', value: EXTENSION_LICENSE },
                ]}
              />

              <nav
                aria-label="Extension help"
                className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-[14px]"
              >
                <Link href="/" className={cardButtonClass('tertiary')}>
                  Home
                </Link>
                <a href={ISSUE_URL} className={cardButtonClass('tertiary')}>
                  Report an issue
                </a>
                <Link href="/support" className={cardButtonClass('tertiary')}>
                  Support
                </Link>
                <Link href="/limitations" className={cardButtonClass('tertiary')}>
                  Known limitations
                </Link>
                <Link href="/changelog" className={cardButtonClass('tertiary')}>
                  Changelog
                </Link>
              </nav>
            </div>
          </div>
        </section>
      </main></div>
    </SaRoot>
  );
}
