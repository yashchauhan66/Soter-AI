import type { EditorIconName } from './extensionData';

export const EDITOR_BADGES: Record<EditorIconName, { code: string; accent: string }> = {
  code: { code: 'VS', accent: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/25' },
  cursor: { code: 'CR', accent: 'bg-[#09090B]/10 text-[#09090B] border-[#09090B]/20' },
  windsurf: { code: 'WS', accent: 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/25' },
  kiro: { code: 'KR', accent: 'bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/25' },
  antigravity: { code: 'AG', accent: 'bg-[#B23B0B]/10 text-[#B23B0B] border-[#B23B0B]/25' },
  vscodium: { code: 'VC', accent: 'bg-[#0369A1]/10 text-[#0369A1] border-[#0369A1]/25' },
};

export const HERO_METRICS = [
  { value: 'AES-256-GCM', label: 'Local OS-encrypted vault' },
  { value: '12+ Stacks', label: 'Polyglot auto-watch & run' },
  { value: '3 Modes', label: 'App, Smooth & Strict CLI' },
  { value: '0 Bytes', label: 'Secret upload to cloud' },
] as const;

export const CORE_CAPABILITIES = [
  {
    icon: 'lock',
    tag: 'OS Vault',
    title: 'Zero-Secret Disk Vaulting',
    copy: 'Replaces real credentials in .env*, Spring application.properties / YAML, and ASP.NET appsettings.json with safe [SOTERAI_PROTECTED_*] placeholders on disk while keeping real values encrypted in your OS vault.',
  },
  {
    icon: 'terminal',
    tag: 'Mode CLI',
    title: 'Mode-Aware Terminal CLI (soterai)',
    copy: 'Run soterai app, soterai smooth, soterai strict, soterai run, soterai stop, and soterai status directly in your terminal — survives Developer: Reload Window without dropping protection.',
  },
  {
    icon: 'refresh',
    tag: 'Auto-Watch',
    title: 'Polyglot Watch & Auto-Restart',
    copy: 'Built-in nodemon-style file watch and smart launch detection across Node/TS, Python, Go, Rust, Java, Kotlin, C#/.NET, Ruby, PHP, Elixir, Dart, and Swift.',
  },
  {
    icon: 'key',
    tag: 'Live Guard',
    title: 'Paste-to-Vault Interceptor',
    copy: 'Catches API keys, tokens, and connection strings the instant they are pasted or typed across 12+ languages and moves them into the local vault before AI agents index them.',
  },
  {
    icon: 'code',
    tag: 'Loader Guard',
    title: 'DotenvOverrideGuard',
    copy: 'Stops dotenv, python-dotenv, dotenvy, DotNetEnv, and Java/Kotlin env loaders from overwriting injected in-memory secrets with masked disk placeholders.',
  },
  {
    icon: 'shield',
    tag: 'Preflight',
    title: 'Prompt, Command & MCP Preflight',
    copy: 'Inspects prompts, selections, git diffs, risky shell commands, and MCP tool configurations locally so you review findings and redacted copies before sharing context.',
  },
] as const;

export const PROTECTION_MODES = [
  {
    name: 'App-Only Mode',
    command: 'soterai app',
    badge: 'Recommended Default',
    highlight: true,
    whenToUse: 'Best for daily backend and API development alongside AI coding assistants.',
    summary:
      'Runs your local backend or worker with real secrets hydrated strictly in process memory, while regular terminals and AI coding agents only ever see [SOTERAI_PROTECTED_*] placeholders.',
    points: [
      'Built-in file watch & automatic restart across 12+ languages',
      'Zero raw secrets exposed in workspace files or agent terminals',
      'Auto-detects package.json, Python, Go, Rust, Maven, Gradle, .NET & more',
    ],
    matrix: {
      diskMasked: '100% masked',
      autoWatch: 'Built-in (12+ stacks)',
      isolation: 'App process RAM only',
      reloadSafe: 'Yes (auto-restores)',
      bestFor: 'Full-stack & backend servers',
    },
  },
  {
    name: 'Smooth Mode',
    command: 'soterai smooth',
    badge: 'Zero-Friction Dev',
    highlight: false,
    whenToUse: 'Best when running ad-hoc scripts, tests, migrations, or custom runners.',
    summary:
      'Keep typing your normal dev commands (npm run dev, python manage.py runserver, cargo run, go run .) inside protected terminals with automatic secret hydration and output redaction.',
    points: [
      'Drop-in workflow — no changes to your existing run scripts',
      'Automatic terminal output redaction prevents accidental leaks',
      'Re-run commands cleanly after Ctrl+C without reopening extension UI',
    ],
    matrix: {
      diskMasked: '100% masked',
      autoWatch: 'Uses your dev runner',
      isolation: 'Protected terminal + redaction',
      reloadSafe: 'Yes (mode-aware CLI)',
      bestFor: 'Custom scripts, tests & migrations',
    },
  },
  {
    name: 'Strict Mode',
    command: 'soterai strict',
    badge: 'Maximum Isolation',
    highlight: false,
    whenToUse: 'Best for regulated repositories needing zero parent-shell env exposure.',
    summary:
      'Cooperative IPC runtime broker over OS Named Pipes / Unix Domain Sockets for Node.js and Python, plus isolated strict launch for every other stack.',
    points: [
      'Node.js & Python Cooperative IPC secret resolution at runtime',
      'No plaintext secrets exported to parent shell environments',
      'Scoped per-window loopback token with zero privilege escalation',
    ],
    matrix: {
      diskMasked: '100% masked',
      autoWatch: 'Supported on strict launch',
      isolation: 'OS Named Pipe / Unix Socket IPC',
      reloadSafe: 'Yes (per-window token)',
      bestFor: 'High-assurance Node.js & Python',
    },
  },
] as const;

export const DEPLOYMENT_CONTROLS = [
  {
    title: 'Workspace Policy',
    copy: 'Apply workspace policy across extension-managed paths and test rules in your own VS Code configuration before team rollout.',
  },
  {
    title: 'Workspace Trust Aware',
    copy: 'Local scans stay available while cloud sync and remote escalation remain disabled inside restricted workspaces.',
  },
  {
    title: 'Redacted Local Evidence',
    copy: 'Inspect redacted decisions, SHA-256 hashes, timestamps, and policy state locally — verify exports before sharing.',
  },
  {
    title: 'Optional Loopback Broker',
    copy: 'Explicitly routed OpenAI- and Anthropic-compatible requests can pass through the authenticated loopback broker. Direct traffic that bypasses it is not checked.',
  },
] as const;

export const POLYGLOT_GROUPS = [
  {
    category: 'JS & TypeScript',
    stacks: ['Node.js', 'Next.js', 'Vite', 'Express', 'NestJS'],
  },
  {
    category: 'Python',
    stacks: ['FastAPI', 'Django', 'Flask', 'Uvicorn / Pytest'],
  },
  {
    category: 'Systems & Cloud',
    stacks: ['Go', 'Rust (Cargo)', 'Docker Compose'],
  },
  {
    category: 'Enterprise JVM & .NET',
    stacks: ['Java (Maven / Gradle)', 'Kotlin / Spring Boot', 'C# / .NET / F#'],
  },
  {
    category: 'Web & Mobile',
    stacks: ['Ruby / Rails', 'PHP / Laravel', 'Elixir', 'Dart & Swift'],
  },
] as const;

export const POLYGLOT_STACKS = [
  'Node.js / TypeScript',
  'Python (FastAPI / Django / Flask)',
  'Go',
  'Rust',
  'Java & Kotlin (Maven / Gradle)',
  'C# / .NET / F#',
  'Ruby / Rails',
  'PHP',
  'Elixir',
  'Dart & Swift',
] as const;

export const MASKED_ENV_SAMPLE = [
  'DATABASE_URL=[SOTERAI_PROTECTED_DATABASE_URL]',
  'STRIPE_SECRET_KEY=[SOTERAI_PROTECTED_STRIPE_SECRET_KEY]',
  'OPENAI_API_KEY=[SOTERAI_PROTECTED_OPENAI_API_KEY]',
].join('\n');
