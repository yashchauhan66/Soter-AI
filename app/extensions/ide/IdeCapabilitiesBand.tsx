import Image from 'next/image';
import {
  CheckCircle2,
  Code2,
  Cpu,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Badge } from '@/components/cards/CardPrimitives';
import { EXTENSION_VERSION } from './extensionData';
import {
  CORE_CAPABILITIES,
  POLYGLOT_GROUPS,
  PROTECTION_MODES,
} from './idePageContent';

const CAPABILITY_ICONS = {
  lock: Lock,
  terminal: Terminal,
  refresh: RefreshCw,
  key: KeyRound,
  code: Code2,
  shield: ShieldCheck,
} as const;

export function IdeCapabilitiesBand() {
  return (
    <>
      <section
        id="modes"
        aria-labelledby="modes-heading"
        className="ide-section--obsidian py-16 lg:py-24"
      >
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="ide-eyebrow ide-eyebrow--dark">Runtime Protection Modes</span>
              <h2 id="modes-heading" className="ide-heading ide-heading--dark">
                Three runtime modes from one CLI — pick the isolation level your workflow needs
              </h2>
              <p className="ide-subcopy ide-subcopy--dark">
                Switch modes from the SoterAI Control Panel or straight from your terminal. Every mode keeps credentials masked on disk and survives{' '}
                <code className="rounded border border-[#32323a] bg-[#0d0d10] px-1.5 py-0.5 font-mono text-[12px] text-[#fdba74]">
                  Developer: Reload Window
                </code>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[#cfcbc2]">
              <span className="rounded-md border border-[#32323a] bg-[#1b1b20] px-2.5 py-1">
                soterai status
              </span>
              <span className="rounded-md border border-[#32323a] bg-[#1b1b20] px-2.5 py-1">
                soterai run
              </span>
              <span className="rounded-md border border-[#32323a] bg-[#1b1b20] px-2.5 py-1">
                soterai stop
              </span>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PROTECTION_MODES.map((mode) => (
              <article
                key={mode.name}
                className={
                  mode.highlight
                    ? 'ide-mode-card ide-mode-card--primary'
                    : 'ide-mode-card'
                }
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="ide-mode-cmd">{mode.command}</code>
                    <span
                      className={
                        mode.highlight
                          ? 'ide-mode-badge ide-mode-badge--primary'
                          : 'ide-mode-badge'
                      }
                    >
                      {mode.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-[family-name:var(--sa-font-display)] text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-white">
                    {mode.name}
                  </h3>
                  <p className="mt-2 font-sans text-[13.5px] font-medium leading-[1.5] text-[#FDBA74]">
                    {mode.whenToUse}
                  </p>
                  <p className="mt-2.5 font-sans text-[14px] leading-[1.6] text-[#D4D1CA]">
                    {mode.summary}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-[#2c2c34] pt-4 font-sans text-[13.5px] leading-[1.55] text-[#E4E4E7]">
                  {mode.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#86EFAC]"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="ide-matrix-wrap" tabIndex={0} role="region" aria-label="Runtime protection modes comparison table">
            <table className="ide-matrix">
              <caption className="sr-only">
                Comparison of SoterAI IDE Guard App-Only, Smooth, and Strict runtime modes
              </caption>
              <thead>
                <tr>
                  <th scope="col">Mode / CLI</th>
                  <th scope="col">On-Disk .env</th>
                  <th scope="col">File Watch</th>
                  <th scope="col">Secret Isolation</th>
                  <th scope="col">Reload Window</th>
                  <th scope="col">Best For</th>
                </tr>
              </thead>
              <tbody>
                {PROTECTION_MODES.map((mode) => (
                  <tr key={mode.command}>
                    <td>
                      <div className="font-semibold text-white">{mode.name}</div>
                      <code className="font-mono text-[12px] text-[#FDBA74]">{mode.command}</code>
                    </td>
                    <td>{mode.matrix.diskMasked}</td>
                    <td>{mode.matrix.autoWatch}</td>
                    <td>{mode.matrix.isolation}</td>
                    <td>{mode.matrix.reloadSafe}</td>
                    <td>{mode.matrix.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="ide-section py-16 lg:py-24"
      >
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="ide-eyebrow">Core Engineering Capabilities</span>
            <h2 id="capabilities-heading" className="ide-heading">
              Local secret protection engineered for daily polyglot development
            </h2>
            <p className="ide-subcopy">
              Every vault operation, file watcher, and preflight check executes locally on your machine — keeping hot reload, database connections, and multi-language toolchains fast.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CORE_CAPABILITIES.map((item) => {
              const Icon = CAPABILITY_ICONS[item.icon];
              return (
                <li key={item.title} className="ide-cap-card">
                  <div className="flex items-center justify-between gap-3">
                    <span className="ide-cap-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <Badge variant="neutral" className="font-mono text-[11px]">
                      {item.tag}
                    </Badge>
                  </div>
                  <h3 className="mt-4 font-sans text-[17px] font-semibold leading-[1.35] tracking-[-0.015em] text-[var(--ec-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-[14px] leading-[1.65] text-[var(--ec-text-muted)]">
                    {item.copy}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="ide-polyglot-panel">
            <div className="flex flex-col justify-between gap-3 border-b border-[rgb(var(--sa-hairline))] pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <span className="ide-cap-icon !h-8 !w-8" aria-hidden="true">
                  <Cpu size={16} />
                </span>
                <div>
                  <h3 className="font-sans text-[15.5px] font-semibold text-[var(--ec-text)]">
                    12+ Supported Languages &amp; Config Formats
                  </h3>
                  <p className="font-sans text-[13px] text-[var(--ec-text-muted)]">
                    Auto-hydrates <code className="font-mono">.env*</code>, Spring{' '}
                    <code className="font-mono">application.properties</code> / YAML, and ASP.NET{' '}
                    <code className="font-mono">appsettings.json</code>.
                  </p>
                </div>
              </div>
              <Badge variant="success">Polyglot auto-watch</Badge>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {POLYGLOT_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="rounded-lg border border-[rgb(var(--sa-hairline))] bg-[rgb(var(--sa-paper))] p-3.5"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[rgb(var(--sa-brand))]">
                    {group.category}
                  </p>
                  <ul className="mt-2.5 space-y-1.5 font-sans text-[13px] text-[var(--ec-text)]">
                    {group.stacks.map((stack) => (
                      <li key={stack} className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[rgb(var(--sa-brand))]"
                        />
                        <span>{stack}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="first-scan"
        aria-labelledby="first-scan-heading"
        className="ide-section--sunken py-16 lg:py-24"
      >
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12">
            <div>
              <span className="ide-eyebrow">Quick Setup</span>
              <h2 id="first-scan-heading" className="ide-heading">
                From install to a protected workspace in three steps
              </h2>
              <p className="ide-subcopy">
                No cloud account, no proxy certificates, and no edits to your existing git workflow.
              </p>

              <ol className="mt-7 space-y-5">
                <li className="flex gap-3.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--sa-hairline))] bg-[rgb(var(--sa-surface))] font-mono text-[12.5px] font-bold text-[rgb(var(--sa-brand))] shadow-sm">
                    01
                  </span>
                  <div>
                    <h3 className="font-sans text-[15.5px] font-semibold text-[var(--ec-text)]">
                      Install v{EXTENSION_VERSION} in your editor
                    </h3>
                    <p className="mt-1 font-sans text-[14px] leading-[1.6] text-[var(--ec-text-muted)]">
                      Use a one-click protocol link above, run the CLI command, or sideload the verified VSIX package. Public runtime coverage is scoped to VS Code.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--sa-hairline))] bg-[rgb(var(--sa-surface))] font-mono text-[12.5px] font-bold text-[rgb(var(--sa-brand))] shadow-sm">
                    02
                  </span>
                  <div>
                    <h3 className="font-sans text-[15.5px] font-semibold text-[var(--ec-text)]">
                      Vault .env files and scan your workspace
                    </h3>
                    <p className="mt-1 font-sans text-[14px] leading-[1.6] text-[var(--ec-text-muted)]">
                      Open the SoterAI Control Panel to move credentials into OS-encrypted AES-256-GCM storage, replacing on-disk values with safe placeholders.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--sa-hairline))] bg-[rgb(var(--sa-surface))] font-mono text-[12.5px] font-bold text-[rgb(var(--sa-brand))] shadow-sm">
                    03
                  </span>
                  <div>
                    <h3 className="font-sans text-[15.5px] font-semibold text-[var(--ec-text)]">
                      Launch with the soterai CLI
                    </h3>
                    <p className="mt-1 font-sans text-[14px] leading-[1.6] text-[var(--ec-text-muted)]">
                      Start your server with{' '}
                      <code className="rounded border border-[var(--ec-border)] bg-[var(--ec-card)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ec-text)]">
                        soterai app
                      </code>
                      ,{' '}
                      <code className="rounded border border-[var(--ec-border)] bg-[var(--ec-card)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ec-text)]">
                        soterai smooth
                      </code>
                      , or{' '}
                      <code className="rounded border border-[var(--ec-border)] bg-[var(--ec-card)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ec-text)]">
                        soterai strict
                      </code>{' '}
                      so your app gets real secrets in RAM while disk stays masked.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <figure className="ide-shot-frame">
              <div className="ide-shot-frame__bar">
                <div className="flex items-center gap-2">
                  <span className="ide-window__dots" aria-hidden="true">
                    <span className="ide-window__dot bg-[#EF4444]" />
                    <span className="ide-window__dot bg-[#F59E0B]" />
                    <span className="ide-window__dot bg-[#22C55E]" />
                  </span>
                  <span>SoterAI Control Panel · v{EXTENSION_VERSION}</span>
                </div>
                <span className="ide-window__pill-live">Local-first</span>
              </div>
              <div className="p-2.5 sm:p-3">
                <Image
                  src="/marketplace/screenshots/control-panel-protection.png"
                  alt="SoterAI IDE Guard control panel showing active workspace protection, secret vault status, and scan controls"
                  width={1200}
                  height={760}
                  className="h-auto w-full rounded-[8px] border border-[#2a2a32]"
                />
              </div>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
