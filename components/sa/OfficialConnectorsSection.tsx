"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, KeyRound, ShieldCheck, Sparkles } from "lucide-react";

const REMOTE_MCP_URL = "https://soterai.in/api/mcp";
const OPENAPI_URL = "https://soterai.in/openapi/soterai-actions.json";
const GEMINI_CONFIG = `{
  "mcpServers": {
    "soterai": {
      "httpUrl": "https://soterai.in/api/mcp"
    }
  }
}`;

interface CopyFieldProps {
  label: string;
  value: string;
  mono?: boolean;
}

function CopyField({ label, value, mono = true }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5E574E]">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-full border border-[#D4C9B8] bg-[#FFFDF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#14110F] transition-colors hover:border-[#B23B0B] hover:text-[#B23B0B]"
        >
          {copied ? <Check size={11} className="text-emerald-700" aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        tabIndex={0}
        className={`mt-1.5 overflow-x-auto rounded-xl border border-[#2A2520] bg-[#14110F] px-3.5 py-2.5 text-[11.5px] leading-5 text-[#F4F0E8] ${
          mono ? "font-mono" : "font-sans"
        }`}
      >
        <code>{value}</code>
      </pre>
    </div>
  );
}

export function OfficialConnectorsSection() {
  return (
    <section
      id="official-connectors"
      aria-labelledby="official-connectors-heading"
      className="border-b border-[#E5DDD0] bg-[#F8F5EE] py-16 lg:py-20"
    >
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
              <Sparkles size={13} aria-hidden="true" />
              Official Remote MCP &amp; OpenAPI 3.1 Connectors
            </p>
            <h2
              id="official-connectors-heading"
              className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#14110F] sm:text-4xl"
            >
              Connect SoterAI directly to Claude, ChatGPT &amp; Gemini
            </h2>
            <p className="mt-3 font-sans text-[15px] leading-6 text-[#5E574E]">
              One hosted endpoint backed by <strong className="font-semibold text-[#14110F]">OAuth 2.1 + PKCE (S256)</strong>,{' '}
              <strong className="font-semibold text-[#14110F]">Dynamic Client Registration (RFC 7591)</strong>, and{' '}
              <strong className="font-semibold text-[#14110F]">OpenAPI 3.1</strong>. Every tool is read-only and non-destructive, and works out of the box with free public rate limits or your SoterAI project policies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5E574E]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-1.5">
              <KeyRound size={12} className="text-[#B23B0B]" aria-hidden="true" />
              OAuth 2.1 + PKCE
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-1.5">
              <ShieldCheck size={12} className="text-[#B23B0B]" aria-hidden="true" />
              Read-Only Safe Tools
            </span>
          </div>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-3">
          {/* Claude */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-[0_1px_3px_rgba(20,17,15,0.04)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#E6C7B2] bg-[#FEF2EC] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">
                  Anthropic Claude
                </span>
                <span className="font-mono text-[11px] text-[#5E574E]">Remote MCP + OAuth</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#14110F]">
                Claude Web &amp; Desktop Connector
              </h3>
              <p className="mt-2 font-sans text-sm leading-6 text-[#5E574E]">
                Open <strong className="font-semibold text-[#14110F]">Settings &rarr; Connectors &rarr; Add custom connector</strong>, paste the URL below, and click <strong className="font-semibold text-[#14110F]">Connect</strong>. Claude auto-discovers OAuth 2.1 + DCR.
              </p>
              <CopyField label="Remote MCP Server URL" value={REMOTE_MCP_URL} />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE9DF] pt-4">
              <span className="font-mono text-[11px] text-[#5E574E]">4 tools &middot; S256 PKCE</span>
              <a
                href="https://claude.ai/settings/connectors"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#B23B0B] hover:underline"
              >
                Open Claude Connectors
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* ChatGPT */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-[0_1px_3px_rgba(20,17,15,0.04)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#E5DDD0] bg-[#F8F5EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#14110F]">
                  OpenAI ChatGPT
                </span>
                <span className="font-mono text-[11px] text-[#5E574E]">MCP + GPT Actions</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#14110F]">
                ChatGPT Connectors &amp; Custom GPTs
              </h3>
              <p className="mt-2 font-sans text-sm leading-6 text-[#5E574E]">
                Add <code className="rounded bg-[#EFE9DF] px-1 py-0.5 font-mono text-[12px]">/api/mcp</code> in <strong className="font-semibold text-[#14110F]">Settings &rarr; Connectors</strong> with OAuth, or import our OpenAPI 3.1 schema directly into a Custom GPT Action.
              </p>
              <CopyField label="OpenAPI 3.1 Actions Schema URL" value={OPENAPI_URL} />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE9DF] pt-4">
              <span className="font-mono text-[11px] text-[#5E574E]">OpenAPI 3.1.0 &middot; No key needed</span>
              <a
                href="https://chatgpt.com/gpts/editor"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#B23B0B] hover:underline"
              >
                Open GPT Builder
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Gemini */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-[0_1px_3px_rgba(20,17,15,0.04)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#E5DDD0] bg-[#F8F5EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#14110F]">
                  Google Gemini
                </span>
                <span className="font-mono text-[11px] text-[#5E574E]">Gemini CLI &amp; Vertex AI</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#14110F]">
                Gemini CLI &amp; Vertex AI Agent Builder
              </h3>
              <p className="mt-2 font-sans text-sm leading-6 text-[#5E574E]">
                Drop this snippet into <code className="rounded bg-[#EFE9DF] px-1 py-0.5 font-mono text-[12px]">~/.gemini/settings.json</code> for Gemini CLI, or import our OpenAPI 3.1 URL in Vertex AI Agent Builder Tools.
              </p>
              <CopyField label="~/.gemini/settings.json" value={GEMINI_CONFIG} />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE9DF] pt-4">
              <span className="font-mono text-[11px] text-[#5E574E]">Streamable HTTP MCP</span>
              <a
                href={OPENAPI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#B23B0B] hover:underline"
              >
                View OpenAPI Spec
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>

        {/* Discovery metadata strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] px-5 py-3.5 font-mono text-[11px] text-[#5E574E]">
          <span className="font-semibold text-[#14110F]">Standards &amp; Discovery Endpoints:</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <a href="/.well-known/oauth-protected-resource" target="_blank" rel="noopener noreferrer" className="hover:text-[#B23B0B] hover:underline">
              /.well-known/oauth-protected-resource
            </a>
            <a href="/.well-known/oauth-authorization-server" target="_blank" rel="noopener noreferrer" className="hover:text-[#B23B0B] hover:underline">
              /.well-known/oauth-authorization-server
            </a>
            <a href="/openapi/soterai-actions.json" target="_blank" rel="noopener noreferrer" className="hover:text-[#B23B0B] hover:underline">
              /openapi/soterai-actions.json
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
