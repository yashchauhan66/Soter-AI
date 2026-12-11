import React from 'react';

/**
 * Editorial SVG architecture diagrams styled in SoterAI's warm cream / ivory / obsidian / terracotta palette.
 * Zero external image dependencies, crisp at every DPI, responsive on mobile viewports.
 */
export function CommandLayerDiagram() {
  return (
    <figure
      className="my-6 overflow-hidden rounded-2xl border border-[#E4DDD0] bg-[#FFFDF9] p-4 shadow-sm sm:p-6"
      aria-label="SoterAI runtime AI security command layer architecture diagram"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
          Runtime Architecture · SoterAI Command Layer
        </span>
        <span className="font-mono text-[11px] text-[#6B655D]">
          Single Policy · Deterministic Verdict · HMAC Audit Record
        </span>
      </div>
      <div className="w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sa-accent)] rounded-lg" tabIndex={0} role="region" aria-label="Command interception layer architecture diagram">
        <svg
          viewBox="0 0 920 260"
          role="img"
          aria-labelledby="cmd-diagram-title cmd-diagram-desc"
          className="h-auto w-full min-w-[640px]"
        >
          <title id="cmd-diagram-title">SoterAI AI Security Command Layer Flow</title>
          <desc id="cmd-diagram-desc">
            Requests from AI apps, coding IDEs, browsers, and autonomous agents pass through the SoterAI Command Layer
            for prompt injection checks, secret and India PII redaction, RAG quarantine, and tool-call approval before
            reaching LLMs, external tools, and signed audit logs.
          </desc>
          <defs>
            <marker id="sa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B23B0B" />
            </marker>
            <marker id="sa-arrow-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#14110F" />
            </marker>
          </defs>

          {/* Column 1: Entry Surfaces */}
          <rect x="12" y="20" width="215" height="220" rx="14" fill="#F8F5EE" stroke="#E4DDD0" strokeWidth="1.5" />
          <text x="28" y="46" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#6B655D">1. AI SURFACES</text>
          <rect x="26" y="60" width="187" height="36" rx="8" fill="#FFFDF9" stroke="#E4DDD0" />
          <text x="38" y="83" fontFamily="sans-serif" fontSize="12.5" fontWeight="600" fill="#14110F">Apps, Chatbots &amp; RAG</text>
          <rect x="26" y="104" width="187" height="36" rx="8" fill="#FFFDF9" stroke="#E4DDD0" />
          <text x="38" y="127" fontFamily="sans-serif" fontSize="12.5" fontWeight="600" fill="#14110F">IDE Guard v1.3.1 (Local)</text>
          <rect x="26" y="148" width="187" height="36" rx="8" fill="#FFFDF9" stroke="#E4DDD0" />
          <text x="38" y="171" fontFamily="sans-serif" fontSize="12.5" fontWeight="600" fill="#14110F">Browser &amp; Workflow Guards</text>
          <rect x="26" y="192" width="187" height="36" rx="8" fill="#FFFDF9" stroke="#E4DDD0" />
          <text x="38" y="215" fontFamily="sans-serif" fontSize="12.5" fontWeight="600" fill="#14110F">MCP &amp; Agent Tool Calls</text>

          {/* Arrow 1 -> 2 */}
          <line x1="227" y1="130" x2="279" y2="130" stroke="#B23B0B" strokeWidth="2.2" markerEnd="url(#sa-arrow)" />

          {/* Column 2: SoterAI Command Layer (Obsidian centerpiece) */}
          <rect x="286" y="14" width="338" height="232" rx="16" fill="#14110F" stroke="#2D2926" strokeWidth="1.5" />
          <text x="306" y="42" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#E68A5C">2. SOTERAI COMMAND LAYER</text>

          <rect x="304" y="56" width="146" height="58" rx="10" fill="#211D1A" stroke="#3B342E" />
          <text x="316" y="77" fontFamily="sans-serif" fontSize="12" fontWeight="700" fill="#FFFDF9">Prompt &amp; Jailbreak</text>
          <text x="316" y="96" fontFamily="monospace" fontSize="10.5" fill="#B8AFA3">Direct + Indirect</text>

          <rect x="460" y="56" width="146" height="58" rx="10" fill="#211D1A" stroke="#3B342E" />
          <text x="472" y="77" fontFamily="sans-serif" fontSize="12" fontWeight="700" fill="#FFFDF9">PII &amp; Secret DLP</text>
          <text x="472" y="96" fontFamily="monospace" fontSize="10.5" fill="#B8AFA3">Keys + India PII</text>

          <rect x="304" y="124" width="146" height="58" rx="10" fill="#211D1A" stroke="#3B342E" />
          <text x="316" y="145" fontFamily="sans-serif" fontSize="12" fontWeight="700" fill="#FFFDF9">RAG &amp; Output Gate</text>
          <text x="316" y="164" fontFamily="monospace" fontSize="10.5" fill="#B8AFA3">Quarantine + ACL</text>

          <rect x="460" y="124" width="146" height="58" rx="10" fill="#211D1A" stroke="#3B342E" />
          <text x="472" y="145" fontFamily="sans-serif" fontSize="12" fontWeight="700" fill="#FFFDF9">Agent Approval</text>
          <text x="472" y="164" fontFamily="monospace" fontSize="10.5" fill="#B8AFA3">Hold / Rollback</text>

          {/* Verdict Pills */}
          <rect x="304" y="196" width="70" height="28" rx="6" fill="#166534" />
          <text x="339" y="214" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="700" fill="#FFFFFF">ALLOW</text>
          <rect x="382" y="196" width="72" height="28" rx="6" fill="#92400E" />
          <text x="418" y="214" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="700" fill="#FFFFFF">REDACT</text>
          <rect x="462" y="196" width="68" height="28" rx="6" fill="#BE123C" />
          <text x="496" y="214" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="700" fill="#FFFFFF">BLOCK</text>
          <rect x="538" y="196" width="68" height="28" rx="6" fill="#5B5750" />
          <text x="572" y="214" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="700" fill="#FFFFFF">HOLD</text>

          {/* Arrow 2 -> 3 */}
          <line x1="624" y1="85" x2="676" y2="85" stroke="#14110F" strokeWidth="2.2" markerEnd="url(#sa-arrow-dark)" />
          <line x1="624" y1="185" x2="676" y2="185" stroke="#B23B0B" strokeWidth="2.2" markerEnd="url(#sa-arrow)" />

          {/* Column 3: Protected Destinations */}
          <rect x="684" y="20" width="224" height="110" rx="14" fill="#F8F5EE" stroke="#E4DDD0" strokeWidth="1.5" />
          <text x="700" y="46" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#166534">3. PROTECTED TARGETS</text>
          <text x="700" y="74" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#14110F">LLMs &amp; Model APIs</text>
          <text x="700" y="96" fontFamily="sans-serif" fontSize="12" fill="#4A453E">Sanitized prompts &amp; tool calls</text>
          <text x="700" y="114" fontFamily="sans-serif" fontSize="12" fill="#4A453E">Zero raw secrets or unapproved ops</text>

          <rect x="684" y="144" width="224" height="96" rx="14" fill="#FFF5EE" stroke="#E6C7B2" strokeWidth="1.5" />
          <text x="700" y="170" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#B23B0B">4. VERIFIABLE RECORD</text>
          <text x="700" y="196" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#14110F">HMAC-Signed Audit Logs</text>
          <text x="700" y="218" fontFamily="sans-serif" fontSize="12" fill="#4A453E">JSONL / CSV export &amp; SIEM delivery</text>
        </svg>
      </div>
    </figure>
  );
}

export function IdeDiskMemoryDiagram() {
  return (
    <figure
      className="my-6 overflow-hidden rounded-2xl border border-[#E4DDD0] bg-[#FFFDF9] p-4 shadow-sm sm:p-6"
      aria-label="SoterAI IDE Guard Disk vs Memory secret protection architecture diagram"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B23B0B]">
          IDE Guard v1.3.1 · Disk vs. Memory Isolation
        </span>
        <span className="font-mono text-[11px] text-[#6B655D]">
          100% Local AES-256-GCM · Zero Cloud Upload
        </span>
      </div>
      <div className="w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sa-accent)] rounded-lg" tabIndex={0} role="region" aria-label="IDE disk and process memory isolation diagram">
        <svg
          viewBox="0 0 920 220"
          role="img"
          aria-labelledby="ide-diagram-title ide-diagram-desc"
          className="h-auto w-full min-w-[640px]"
        >
          <title id="ide-diagram-title">IDE Guard Disk versus Memory Secret Vaulting</title>
          <desc id="ide-diagram-desc">
            On disk, .env files only hold SOTERAI_PROTECTED placeholders so AI coding assistants and Git never see raw
            credentials. At runtime, SoterAI decrypts secrets in RAM and injects them only into the running app process.
          </desc>
          <defs>
            <marker id="ide-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#166534" />
            </marker>
            <marker id="ide-arrow-brand" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B23B0B" />
            </marker>
          </defs>

          {/* Box 1: Disk */}
          <rect x="12" y="18" width="278" height="184" rx="14" fill="#F8F5EE" stroke="#E4DDD0" strokeWidth="1.5" />
          <text x="30" y="44" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#B23B0B">ON DISK (AI &amp; GIT SAFE)</text>
          <rect x="28" y="58" width="246" height="84" rx="10" fill="#14110F" />
          <text x="40" y="82" fontFamily="monospace" fontSize="11" fill="#A8A095"># .env (saved on disk)</text>
          <text x="40" y="104" fontFamily="monospace" fontSize="11" fill="#FDBA74">DB_URL=[SOTERAI_PROTECTED_1]</text>
          <text x="40" y="124" fontFamily="monospace" fontSize="11" fill="#FDBA74">API_KEY=[SOTERAI_PROTECTED_2]</text>
          <text x="30" y="166" fontFamily="sans-serif" fontSize="12" fill="#4A453E">Copilot, Cursor, Windsurf &amp; MCP</text>
          <text x="30" y="184" fontFamily="sans-serif" fontSize="12" fontWeight="600" fill="#14110F">only ever read placeholders.</text>

          {/* Arrow 1 -> 2 */}
          <line x1="290" y1="110" x2="342" y2="110" stroke="#B23B0B" strokeWidth="2.2" markerEnd="url(#ide-arrow-brand)" />

          {/* Box 2: Local Encrypted Vault */}
          <rect x="350" y="18" width="236" height="184" rx="14" fill="#14110F" stroke="#2D2926" strokeWidth="1.5" />
          <text x="368" y="44" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#E68A5C">LOCAL AES-256-GCM VAULT</text>
          <text x="368" y="76" fontFamily="sans-serif" fontSize="13.5" fontWeight="700" fill="#FFFDF9">soterai app / smooth / strict</text>
          <text x="368" y="102" fontFamily="sans-serif" fontSize="12" fill="#D5CEC3">Decrypts secrets strictly in RAM</text>
          <text x="368" y="122" fontFamily="sans-serif" fontSize="12" fill="#D5CEC3">DotenvOverrideGuard protects</text>
          <text x="368" y="140" fontFamily="sans-serif" fontSize="12" fill="#D5CEC3">child env vars from disk overwrite.</text>
          <rect x="368" y="158" width="200" height="26" rx="6" fill="#211D1A" stroke="#3B342E" />
          <text x="468" y="175" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fill="#86EFAC">12+ Languages · Auto-Watch</text>

          {/* Arrow 2 -> 3 */}
          <line x1="586" y1="110" x2="638" y2="110" stroke="#166534" strokeWidth="2.2" markerEnd="url(#ide-arrow-green)" />

          {/* Box 3: Running Local App */}
          <rect x="646" y="18" width="262" height="184" rx="14" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1.5" />
          <text x="664" y="44" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#166534">IN MEMORY (RUNNING APP)</text>
          <rect x="662" y="58" width="230" height="84" rx="10" fill="#FFFFFF" stroke="#DCFCE7" />
          <text x="674" y="82" fontFamily="monospace" fontSize="11" fill="#166534">process.env / os.environ</text>
          <text x="674" y="104" fontFamily="monospace" fontSize="11" fill="#14110F">DB_URL=postgres://real...</text>
          <text x="674" y="124" fontFamily="monospace" fontSize="11" fill="#14110F">API_KEY=sk-live-real...</text>
          <text x="664" y="166" fontFamily="sans-serif" fontSize="12" fill="#166534">Your server connects normally.</text>
          <text x="664" y="184" fontFamily="sans-serif" fontSize="12" fontWeight="600" fill="#14110F">Disk remains 100% masked.</text>
        </svg>
      </div>
    </figure>
  );
}
