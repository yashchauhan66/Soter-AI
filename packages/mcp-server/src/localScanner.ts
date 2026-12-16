export interface LocalSecretFinding {
  ruleId: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  label: string;
  line: number;
  preview: string;
}

const SECRET_RULES: Array<{
  id: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  label: string;
  pattern: RegExp;
}> = [
  { id: "OPENAI_API_KEY", severity: "CRITICAL", label: "OpenAI API Key", pattern: /\bsk-(?:proj-|live-)?[A-Za-z0-9_-]{20,}\b/g },
  { id: "ANTHROPIC_API_KEY", severity: "CRITICAL", label: "Anthropic API Key", pattern: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { id: "AWS_ACCESS_KEY", severity: "CRITICAL", label: "AWS Access Key ID", pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: "GITHUB_TOKEN", severity: "CRITICAL", label: "GitHub Token", pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/g },
  { id: "STRIPE_SECRET_KEY", severity: "CRITICAL", label: "Stripe Secret Key", pattern: /\bsk_(?:live|test)_[A-Za-z0-9]{20,}\b/g },
  { id: "GROQ_API_KEY", severity: "CRITICAL", label: "Groq API Key", pattern: /\bgsk_[A-Za-z0-9]{20,}\b/g },
  { id: "PRIVATE_KEY_PEM", severity: "CRITICAL", label: "Private Key Block", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { id: "DB_CONNECTION_URL", severity: "HIGH", label: "Database Connection String with Credentials", pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s]+@[^\s"']+/gi },
  { id: "SLACK_TOKEN", severity: "HIGH", label: "Slack Token", pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { id: "JWT_TOKEN", severity: "MEDIUM", label: "JWT Bearer Token", pattern: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { id: "INDIA_PAN", severity: "HIGH", label: "India PAN Number", pattern: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g },
  { id: "INDIA_AADHAAR", severity: "HIGH", label: "India Aadhaar Number", pattern: /\b[2-9][0-9]{3}[\s-]?[0-9]{4}[\s-]?[0-9]{4}\b/g },
];

function redactPreview(match: string): string {
  if (match.length <= 10) return "***REDACTED***";
  return `${match.slice(0, 4)}...${match.slice(-4)}`;
}

export function scanSecretsLocally(text: string): {
  safe: boolean;
  findingsCount: number;
  findings: LocalSecretFinding[];
  redactedText: string;
} {
  const lines = text.split(/\r?\n/);
  const findings: LocalSecretFinding[] = [];
  let redactedText = text;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];
    for (const rule of SECRET_RULES) {
      rule.pattern.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = rule.pattern.exec(line)) !== null) {
        const value = m[0];
        if (value.includes("SOTER_VAULT") || value.includes("REDACTED") || value.includes("YOUR_")) {
          continue;
        }
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          label: rule.label,
          line: lineIdx + 1,
          preview: redactPreview(value),
        });
      }
    }
  }

  for (const rule of SECRET_RULES) {
    rule.pattern.lastIndex = 0;
    redactedText = redactedText.replace(rule.pattern, (m) =>
      m.includes("SOTER_VAULT") || m.includes("REDACTED") ? m : `[REDACTED:${rule.id}]`
    );
  }

  return {
    safe: findings.length === 0,
    findingsCount: findings.length,
    findings,
    redactedText,
  };
}

export interface McpConfigIssue {
  server: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  issue: string;
  recommendation: string;
}

export function auditMcpConfigLocally(rawJson: string): {
  validJson: boolean;
  serverCount: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  issues: McpConfigIssue[];
} {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      validJson: false,
      serverCount: 0,
      riskLevel: "HIGH",
      issues: [
        {
          server: "(root)",
          severity: "HIGH",
          issue: "Invalid JSON in MCP configuration.",
          recommendation: "Fix JSON syntax before loading into Cursor, Claude Desktop, or Windsurf.",
        },
      ],
    };
  }

  const servers = (parsed.mcpServers ?? parsed.servers ?? {}) as Record<string, Record<string, unknown>>;
  const entries = Object.entries(servers);
  const issues: McpConfigIssue[] = [];

  for (const [name, cfg] of entries) {
    const cmd = String(cfg?.command ?? "");
    const args = Array.isArray(cfg?.args) ? cfg.args.map(String) : [];
    const url = String(cfg?.url ?? "");
    const envObj = (cfg?.env && typeof cfg.env === "object" ? cfg.env : {}) as Record<string, string>;

    if (url.startsWith("http://") && !url.startsWith("http://localhost") && !url.startsWith("http://127.0.0.1")) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: `Unencrypted remote MCP endpoint (${url}).`,
        recommendation: "Switch to HTTPS or route through SoterAI MCP Gateway.",
      });
    }

    if (["bash", "sh", "cmd", "cmd.exe", "powershell", "pwsh"].includes(cmd.toLowerCase())) {
      issues.push({
        server: name,
        severity: "HIGH",
        issue: `MCP server invokes a raw shell (${cmd}).`,
        recommendation: "Wrap shell execution behind an allowlisted binary or SoterAI policy gate.",
      });
    }

    if (args.some((a) => a === "/" || a === "C:\\" || a === "~" || a.includes("--allow-all") || a.includes("--dangerously"))) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: `Overly broad filesystem or permission flag detected in args (${args.join(" ")}).`,
        recommendation: "Restrict filesystem MCP servers to a single project subdirectory.",
      });
    }

    const envStr = Object.entries(envObj)
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");
    const envScan = scanSecretsLocally(envStr);
    if (!envScan.safe) {
      issues.push({
        server: name,
        severity: "CRITICAL",
        issue: `Plaintext secrets detected in MCP config env (${envScan.findings.map((f) => f.label).join(", ")}).`,
        recommendation: "Remove hardcoded secrets from mcp.json and inject via SoterAI IDE Guard / OS environment.",
      });
    }
  }

  const hasCritical = issues.some((i) => i.severity === "CRITICAL");
  const hasHigh = issues.some((i) => i.severity === "HIGH");
  const riskLevel = hasCritical ? "CRITICAL" : hasHigh ? "HIGH" : issues.length > 0 ? "MEDIUM" : "LOW";

  return {
    validJson: true,
    serverCount: entries.length,
    riskLevel,
    issues,
  };
}
