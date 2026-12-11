'use client';

import { useId, useState } from 'react';
import { Lock, ShieldCheck, Terminal } from 'lucide-react';
import { MASKED_ENV_SAMPLE } from './idePageContent';

type ModeId = 'app' | 'smooth' | 'strict';

const DEMO_MODES: Record<
  ModeId,
  {
    label: string;
    paneTitle: string;
    statusPill: string;
    lines: Array<{ text: string; tone?: 'cmd' | 'ok' | 'muted' | 'warn' }>;
    footerRight: string;
  }
> = {
  app: {
    label: 'soterai app',
    paneTitle: 'App Process Memory · Isolated Runtime',
    statusPill: 'Hydrated in RAM',
    lines: [
      { text: '$ soterai app', tone: 'cmd' },
      { text: '✓ Vault unlocked locally (AES-256-GCM · OS Keychain)', tone: 'ok' },
      { text: '? Hydrated 3 secrets into app process memory only', tone: 'ok' },
      { text: '✓ Auto-watch active · DotenvOverrideGuard enabled', tone: 'muted' },
      { text: '✓ Server listening on http://localhost:4000 · Disk 100% masked', tone: 'muted' },
    ],
    footerRight: 'AI agents & regular shells see 0 raw keys',
  },
  smooth: {
    label: 'soterai smooth',
    paneTitle: 'Protected Interactive Terminal · Auto-Redaction',
    statusPill: 'Redaction Active',
    lines: [
      { text: '$ soterai smooth', tone: 'cmd' },
      { text: '$ npm run dev', tone: 'cmd' },
      { text: '✓ Hydrated 3 secrets for dev command · output redactor armed', tone: 'ok' },
      { text: '? stdout intercepted: STRIPE_SECRET_KEY=[REDACTED_BY_SOTERAI]', tone: 'warn' },
      { text: '✓ Ctrl+C frees terminal · run soterai smooth anytime', tone: 'muted' },
    ],
    footerRight: 'Zero changes to existing package.json scripts',
  },
  strict: {
    label: 'soterai strict',
    paneTitle: 'Cooperative IPC Broker · Named Pipe / Unix Socket',
    statusPill: 'Strict IPC Active',
    lines: [
      { text: '$ soterai strict', tone: 'cmd' },
      { text: '? Parent shell environment contains 0 plaintext credentials', tone: 'ok' },
      { text: '? Scoped per-window IPC pipe bound (Node.js / Python broker)', tone: 'ok' },
      { text: '✓ On-demand secret resolution verified · zero privilege escalation', tone: 'muted' },
      { text: '? Survives Developer: Reload Window without dropping shield', tone: 'muted' },
    ],
    footerRight: 'Highest isolation for regulated repositories',
  },
};

const MODE_ORDER: ModeId[] = ['app', 'smooth', 'strict'];

export function IdeHeroDemo() {
  const [active, setActive] = useState<ModeId>('app');
  const baseId = useId();
  const current = DEMO_MODES[active];

  return (
    <div className="ide-window min-w-0" aria-label="Interactive SoterAI IDE Guard Disk versus Memory preview">
      <div className="ide-window__chrome">
        <div className="flex items-center gap-2.5">
          <span className="ide-window__dots" aria-hidden="true">
            <span className="ide-window__dot bg-[#EF4444]" />
            <span className="ide-window__dot bg-[#F59E0B]" />
            <span className="ide-window__dot bg-[#22C55E]" />
          </span>
          <span className="font-mono text-[11.5px] font-semibold text-[#E4E4E7]">
            SoterAI IDE Guard
          </span>
        </div>

        <div role="tablist" aria-label="Preview IDE Guard runtime modes" className="ide-window__tabs">
          {MODE_ORDER.map((modeId) => {
            const mode = DEMO_MODES[modeId];
            const isSelected = active === modeId;
            return (
              <button
                key={modeId}
                id={`${baseId}-tab-${modeId}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${modeId}`}
                onClick={() => setActive(modeId)}
                className="ide-window__tab"
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${baseId}-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="ide-window__body"
      >
        <div className="ide-window__pane">
          <div className="ide-window__pane-head">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4F4F5]">
              <Lock size={12} aria-hidden="true" className="text-[#F29A6F]" />
              .env · On Disk (Visible to AI Assistants &amp; Git)
            </span>
            <span className="ide-window__pill-masked">0 raw secrets on disk</span>
          </div>
          <pre tabIndex={0} className="ide-window__code">
            <code>{MASKED_ENV_SAMPLE}</code>
          </pre>
        </div>

        <div className="ide-window__pane">
          <div className="ide-window__pane-head">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4F4F5]">
              <Terminal size={12} aria-hidden="true" className="text-[#86EFAC]" />
              {current.paneTitle}
            </span>
            <span className="ide-window__pill-live">
              <ShieldCheck size={12} aria-hidden="true" />
              {current.statusPill}
            </span>
          </div>
          <div className="ide-window__code space-y-1">
            {current.lines.map((line) => (
              <div
                key={line.text}
                className={
                  line.tone === 'cmd'
                    ? 'font-semibold text-[#FFFFFF]'
                    : line.tone === 'ok'
                      ? 'text-[#86EFAC]'
                      : line.tone === 'warn'
                        ? 'text-[#FDBA74]'
                        : 'text-[#C4C4CF]'
                }
              >
                {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ide-window__foot">
        <span>AES-256-GCM OS Vault · Local-only</span>
        <span className="text-[#E4E4E7]">{current.footerRight}</span>
      </div>
    </div>
  );
}
