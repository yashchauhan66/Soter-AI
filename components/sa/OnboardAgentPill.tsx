'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Sparkles, Terminal, X } from 'lucide-react';

type AgentTab = 'prompt' | 'claude' | 'codex' | 'gemini' | 'cursor' | 'antigravity' | 'windsurf';

const REMOTE_MCP_URL = 'https://soterai.in/api/mcp';
const AGENT_SETUP_PROMPT_URL = 'https://soterai.in/agent-setup/prompt.md';
const UNIVERSAL_AGENT_PROMPT = `Read the SoterAI setup guide at ${AGENT_SETUP_PROMPT_URL} and help me configure SoterAI for my project step by step. Ask before running any commands or editing files.`;

const AGENT_TABS: Array<{
  id: AgentTab;
  label: string;
  subtitle: string;
  commandLabel: string;
  code: string;
  deepLink?: { label: string; href: string };
}> = [
  {
    id: 'prompt',
    label: 'Auto-Setup Prompt',
    subtitle:
      'Works in Claude (Code & Web), ChatGPT / Codex, Gemini (CLI & Web), Cursor, Antigravity, and Windsurf. Your assistant reads the setup guide and walks you through IDE .env Guard, RAG/LLM SDK, MCP Audit, n8n, or Self-Hosted setup.',
    commandLabel: 'Paste into your AI agent',
    code: UNIVERSAL_AGENT_PROMPT,
    deepLink: {
      label: 'View prompt.md',
      href: AGENT_SETUP_PROMPT_URL,
    },
  },
  {
    id: 'claude',
    label: 'Claude Code',
    subtitle: 'Connect Claude Code directly to SoterAI Remote MCP (Streamable HTTP) in one command.',
    commandLabel: 'Terminal command',
    code: `claude mcp add --transport http soterai ${REMOTE_MCP_URL}`,
  },
  {
    id: 'codex',
    label: 'Codex CLI',
    subtitle: 'Register SoterAI Remote MCP in OpenAI Codex CLI so your agent can guard prompts & audit MCP configs.',
    commandLabel: 'Terminal command',
    code: `codex mcp add soterai --url ${REMOTE_MCP_URL}`,
  },
  {
    id: 'gemini',
    label: 'Gemini CLI',
    subtitle: 'Add SoterAI Remote MCP to Google Gemini CLI (~/.gemini/settings.json).',
    commandLabel: '~/.gemini/settings.json',
    code: `{
  "mcpServers": {
    "soterai": {
      "httpUrl": "${REMOTE_MCP_URL}"
    }
  }
}`,
  },
  {
    id: 'cursor',
    label: 'Cursor',
    subtitle: 'Add SoterAI to Cursor ~/.cursor/mcp.json (or install via 1-click deep link).',
    commandLabel: 'mcp.json snippet',
    code: `{
  "mcpServers": {
    "soterai": {
      "url": "${REMOTE_MCP_URL}"
    }
  }
}`,
    deepLink: {
      label: 'Open in Cursor',
      href: `cursor://anysphere.cursor-deeplink/mcp/install?name=soterai&config=${encodeURIComponent(
        JSON.stringify({ url: REMOTE_MCP_URL })
      )}`,
    },
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    subtitle: 'Add SoterAI Remote MCP in Google Antigravity (MCP Servers -> Manage MCP Servers -> View raw config: mcp_config.json).',
    commandLabel: 'mcp_config.json',
    code: `{
  "mcpServers": {
    "soterai": {
      "serverUrl": "${REMOTE_MCP_URL}"
    }
  }
}`,
  },
  {
    id: 'windsurf',
    label: 'Windsurf / VS Code',
    subtitle: 'Works with Windsurf, VS Code Copilot MCP, and Claude Desktop via remote HTTP or npx @soterai/mcp-server.',
    commandLabel: 'mcp.json (Remote HTTP)',
    code: `{
  "mcpServers": {
    "soterai": {
      "url": "${REMOTE_MCP_URL}",
      "headers": {
        "x-soterai-api-key": "OPTIONAL_FREE_KEY_FROM_SOTERAI_IN"
      }
    }
  }
}`,
  },
];

function ClaudeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5L13.6 8.6L18.7 4.9L15.6 10.3L21.5 12L15.6 13.7L18.7 19.1L13.6 15.4L12 21.5L10.4 15.4L5.3 19.1L8.4 13.7L2.5 12L8.4 10.3L5.3 4.9L10.4 8.6L12 2.5Z"
        fill="#D97757"
      />
    </svg>
  );
}

function GeminiIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5C13.1 7.6 16.4 10.9 21.5 12C16.4 13.1 13.1 16.4 12 21.5C10.9 16.4 7.6 13.1 2.5 12C7.6 10.9 10.9 7.6 12 2.5Z"
        fill="#2563EB"
      />
    </svg>
  );
}

function CodexIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="#18181B" />
      <path d="M8 9.5L11.2 12L8 14.5" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 14.5H16.5" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

function CursorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12,2 21,7.2 21,16.8 12,22 3,16.8 3,7.2" fill="#18181B" />
      <polygon points="12,2 21,7.2 12,12.2 3,7.2" fill="#52525B" />
      <polygon points="12,12.2 21,7.2 21,16.8 12,22" fill="#27272A" />
      <polygon points="12,4.5 18.5,8.2 12,12 12,19.5 12,12 5.5,8.2" fill="#FFFFFF" fillOpacity="0.92" />
    </svg>
  );
}

function AntigravityIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="#18181B" />
      <path d="M12 6.2L17.2 17.4H14.5L12 11.7L9.5 17.4H6.8L12 6.2Z" fill="#60A5FA" />
      <circle cx="12" cy="15.2" r="1.4" fill="#F59E0B" />
    </svg>
  );
}

function IdeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#18181B" />
      <rect x="6" y="6" width="12" height="5" rx="1" fill="#E4E4E7" />
      <rect x="6" y="13" width="12" height="5" rx="1" fill="#71717A" />
    </svg>
  );
}

export function OnboardAgentPill({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AgentTab>('prompt');
  const [copied, setCopied] = useState(false);

  const current = AGENT_TABS.find((t) => t.id === activeTab) ?? AGENT_TABS[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2.5 rounded-full border border-[#E2DDD5] bg-white px-4 py-2 text-[13.5px] font-medium text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:border-[#B23B0B]/50 hover:shadow-[0_4px_14px_rgba(178,59,11,0.10)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B23B0B] ${className}`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>Onboard your agent to SoterAI</span>
        <span className="inline-flex items-center gap-1.5" aria-hidden="true">
          <ClaudeIcon />
          <CodexIcon />
          <GeminiIcon />
          <CursorIcon />
          <AntigravityIcon />
          <IdeIcon />
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="soterai-onboard-agent-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] text-[#14110F] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE3D8] px-6 py-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B23B0B]">
                  Autonomous Agent Onboarding · Remote MCP
                </p>
                <h2 id="soterai-onboard-agent-title" className="mt-1 text-lg font-semibold text-[#14110F]">
                  Onboard your AI agent to SoterAI
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-[#5E574E] hover:bg-[#F3EDE3] hover:text-[#14110F]"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose your AI agent">
                {AGENT_TABS.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setCopied(false);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#14110F] bg-[#14110F] text-white'
                          : 'border-[#DDD5C7] bg-white text-[#4A443D] hover:border-[#14110F]'
                      }`}
                    >
                      {tab.id === 'prompt' && <Sparkles size={13} className={selected ? 'text-[#F59E0B]' : 'text-[#B23B0B]'} />}
                      {tab.id === 'claude' && <ClaudeIcon />}
                      {tab.id === 'codex' && <CodexIcon />}
                      {tab.id === 'gemini' && <GeminiIcon />}
                      {tab.id === 'cursor' && <CursorIcon />}
                      {tab.id === 'antigravity' && <AntigravityIcon />}
                      {tab.id === 'windsurf' && <IdeIcon />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4A443D]">{current.subtitle}</p>

              <div className="mt-3 overflow-hidden rounded-xl border border-[#2A2622] bg-[#161412] text-[#F5F2EB]">
                <div className="flex items-center justify-between border-b border-[#2A2622] px-3.5 py-2 text-[11px] font-mono text-[#A8A095]">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal size={12} />
                    {current.commandLabel}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md border border-[#3B352F] bg-[#221F1C] px-2.5 py-1 text-[11px] font-medium text-[#F5F2EB] hover:border-[#B23B0B]"
                  >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words p-3.5 font-mono text-xs leading-6 text-[#FAF7F2]">
                  <code>{current.code}</code>
                </pre>
              </div>

              <div className="mt-4 rounded-xl border border-[#EAE3D8] bg-[#F7F3EC] p-3.5 text-xs text-[#4A443D]">
                <p className="font-semibold text-[#14110F]">What your agent sets up automatically (interactive menu):</p>
                <ul className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <li>1. IDE &amp; .env Secret Vault (Cursor / VS Code / Antigravity)</li>
                  <li>2. LLM &amp; RAG Guard SDK (Node / Python / Go / LangChain)</li>
                  <li>3. MCP Config Audit &amp; Tool Allowlists</li>
                  <li>4. n8n AI Agent Security Node &amp; Self-Hosted VPC</li>
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {current.deepLink && (
                    <a
                      href={current.deepLink.href}
                      target={current.deepLink.href.startsWith('http') ? '_blank' : undefined}
                      rel={current.deepLink.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#B23B0B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#993209]"
                    >
                      {current.deepLink.label}
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <Link
                    href="/signup"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C9B8] bg-white px-4 py-2 text-xs font-semibold text-[#14110F] hover:border-[#14110F]"
                  >
                    Get free API key (higher limits)
                  </Link>
                </div>
                <Link
                  href="/mcp-security"
                  onClick={() => setOpen(false)}
                  className="text-xs font-medium text-[#B23B0B] underline-offset-2 hover:underline"
                >
                  Full MCP docs →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
