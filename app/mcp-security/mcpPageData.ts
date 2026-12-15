export const MCP_LAST_UPDATED = 'December 9, 2026';

export const MCP_PERMISSION_MATRIX = [
  {
    surface: 'Filesystem access',
    defaultRisk: 'Inherits full OS user read/write access (including ~/.ssh, ~/.aws, and .env files)',
    scannerChecks: 'Flags broad root/home paths, write permissions, and sensitive credential paths',
    runtimeControl: 'Restrict to explicit project directories, separate read vs write, vault .env secrets on disk',
  },
  {
    surface: 'Shell & process execution',
    defaultRisk: 'Can spawn arbitrary binaries, scripts, or curl/bash payloads as your local user',
    scannerChecks: 'Detects shell-exec tools, unsafe argument interpolation, and missing timeouts',
    runtimeControl: 'Enforce strict command allowlists, parameter schemas, sandboxing, and execution timeouts',
  },
  {
    surface: 'Environment & secrets',
    defaultRisk: 'Child processes inherit parent shell environment variables and plaintext tokens',
    scannerChecks: 'Identifies hardcoded API keys, reusable production tokens, and exposed env blocks',
    runtimeControl: 'Use SoterAI IDE Guard Zero-Secret Disk Vaulting + short-lived scoped credentials',
  },
  {
    surface: 'Outbound network & APIs',
    defaultRisk: 'Unrestricted HTTP/DNS egress enables silent prompt-driven data exfiltration',
    scannerChecks: 'Surfaces external endpoints, unpinned URLs, and unconstrained fetch tools',
    runtimeControl: 'Apply domain allowlists, egress filtering, and PII/secret redaction on outbound payloads',
  },
  {
    surface: 'High-impact / write tools',
    defaultRisk: 'Prompt injection can trigger irreversible deletes, deploys, payments, or messages',
    scannerChecks: 'Highlights destructive tool verbs (delete, drop, deploy, transfer, send)',
    runtimeControl: 'Require out-of-band human approval before execution â€” never let the model self-approve',
  },
] as const;

export const MCP_ALLOWLIST_POLICY_JSON = `{
  "policyVersion": "1.0",
  "mode": "least-privilege",
  "servers": {
    "filesystem-local": {
      "allowedTools": ["read_file", "list_directory", "search_files"],
      "deniedTools": ["write_file", "delete_file", "move_file"],
      "allowedPaths": ["./src", "./docs"],
      "blockedPathPatterns": ["**/.env*", "**/.ssh/**", "**/*secret*", "**/*credential*"]
    },
    "postgres-analytics": {
      "allowedTools": ["query_readonly"],
      "requireApprovalFor": ["run_migration", "execute_write"],
      "maxRows": 500,
      "timeoutMs": 5000
    }
  },
  "egress": {
    "defaultAction": "deny",
    "allowedHosts": ["api.internal.example"]
  }
}`;

export const MCP_CONTENT_SECTIONS = [
  {
    title: 'MCP permissions and access-control checklist',
    intro:
      'Secure MCP deployments treat every server and tool as a separate trust boundary. A static MCP security scanner exposes declared capabilities, while runtime enforcement keeps compromised or prompt-injected calls contained.',
    items: [
      {
        title: 'Scope filesystem access to project folders',
        body: 'Allow only required directories and separate read from write operations. Never mount your entire home directory when a single repository subfolder is enough.',
      },
      {
        title: 'Lock down shell execution with allowlists',
        body: 'Replace general-purpose shell tools with typed, allowlisted commands, argument validation, and hard timeouts. Treat arbitrary shell access as critical risk.',
      },
      {
        title: 'Keep production secrets out of MCP configs',
        body: 'Inject short-lived, least-privilege credentials at runtime instead of pasting reusable API keys into mcp.json or workspace .env files.',
      },
      {
        title: 'Gate destructive actions with human approval',
        body: 'Hold payments, database writes, deployments, external emails, and permission changes for explicit human review outside the model context.',
      },
    ],
  },
  {
    title: 'Private and custom MCP server security',
    intro:
      'Internal and custom MCP servers often connect directly to production databases, ticketing systems, and cloud APIs. Treat them like internal microservices with strict identity and audit boundaries.',
    items: [
      {
        title: 'Authenticate callers per user, not shared admin keys',
        body: 'Bind MCP tool execution to the invoking user identity and RBAC role so an AI assistant cannot exceed the permissions of the person prompting it.',
      },
      {
        title: 'Pin server versions and verify packages',
        body: 'Avoid running unpinned npx/uvx MCP servers from remote registries on developer laptops. Pin exact versions and review tool descriptions after every update.',
      },
      {
        title: 'Log every tool call with redacted parameters',
        body: 'Record who triggered each tool, which arguments passed, and the allow/hold/block decision without writing raw PII or secrets into audit logs.',
      },
      {
        title: 'Isolate untrusted or experimental servers',
        body: 'Run unverified third-party MCP servers inside containers or restricted sandboxes with synthetic test data before connecting real repositories.',
      },
    ],
  },
] as const;

export const MCP_FAQS = [
  {
    q: 'What features should an MCP security tool have?',
    a: 'An enterprise MCP security tool should provide local MCP config discovery, explicit tool-permission inspection (filesystem, shell, network), MCP server allowlisting, least-privilege policy generation, runtime argument validation, human approval gates for destructive actions, and redacted audit logs.',
  },
  {
    q: 'What permissions does an MCP server get on my machine?',
    a: 'By default, a local stdio MCP server runs as a child process of your IDE or AI client with the same OS user permissions as you â€” meaning it can read any file you can read (including .env, ~/.ssh, and browser tokens), run shell commands, and make outbound network requests unless you explicitly sandbox it and restrict its tool allowlist.',
  },
  {
    q: 'How do I set up MCP access control and a tool allowlist?',
    a: 'Start by inventorying every MCP server in your workspace, disabling unused tools, and defining an explicit allowlist per server (permitted tool names, allowed directories, blocked credential patterns, and approval gates for destructive actions). Enforce the allowlist outside the LLM so prompt injection cannot override it.',
  },
  {
    q: 'How do I secure a private or custom MCP server?',
    a: 'Enforce per-user authentication and RBAC instead of shared admin tokens, pin server package versions, validate all tool arguments against strict schemas, restrict outbound network egress, and log every tool invocation with secrets and PII redacted.',
  },
  {
    q: 'What can an MCP security scanner verify â€” and what can it miss?',
    a: 'An MCP security scanner can find workspace server definitions, broad filesystem paths, exposed environment secrets, and risky permission combinations before you enable a server. However, static scanning cannot prove a server behaves honestly at runtime â€” combine scanning with OS isolation, runtime authorization, and secret vaulting.',
  },
  {
    q: 'How does SoterAI IDE Guard help with MCP protection today?',
    a: 'SoterAI IDE Guard v1.3.1 scans workspace MCP configs locally and replaces real .env secrets on disk with [SOTERAI_PROTECTED_*] placeholders while injecting real values only into your running app in memory â€” so local MCP servers reading workspace files never see raw credentials. MCP runtime mediation itself remains in Labs (experimental).',
  },
] as const;
