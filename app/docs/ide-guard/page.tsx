import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldAlert, Terminal } from "lucide-react";
import { CodeBlock, InlineCode } from "@/components/ui/CodeBlock";
import { DocsHeading } from "@/components/docs/DocsHeading";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { EXTENSION_ID, EXTENSION_VERSION } from "@/app/extensions/ide/extensionData";
import { buildMetadata } from "@/lib/seo/metadata";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo/schema";

export const metadata: Metadata = buildMetadata({
  title: "IDE Guard Docs: Modes, CLI & Quickstart",
  description:
    "SoterAI IDE Guard v1.3.1 docs: Disk vs. Memory vaulting, App-Only, Smooth, and Strict modes, CLI commands, and 12+ language setup.",
  path: "/docs/ide-guard",
});

const MODE_COMPARISON = [
  {
    mode: "App-Only Mode",
    command: "soterai app",
    bestFor: "Daily backend development (Recommended default)",
    howItWorks:
      "Hydrates real secrets strictly inside your running app process memory while regular terminals and AI coding agents only see [SOTERAI_PROTECTED_*] placeholders.",
    watch: "Built-in polyglot watch & auto-restart (like nodemon, no extra tool needed)",
  },
  {
    mode: "Smooth Mode",
    command: "soterai smooth",
    bestFor: "Developers who want to keep typing npm run dev, go run ., or python manage.py",
    howItWorks:
      "Runs your normal commands inside a protected SoterAI terminal with automatic in-memory secret hydration and automatic terminal output redaction.",
    watch: "Works with your own watcher (Vite, nodemon, uvicorn --reload) + clean Ctrl+C restart",
  },
  {
    mode: "Strict Mode",
    command: "soterai strict",
    bestFor: "High-sensitivity repos needing process-level isolation",
    howItWorks:
      "Uses a Cooperative IPC runtime broker over OS Named Pipes / Unix Domain Sockets for Node.js & Python, and isolated strict launch for all other stacks.",
    watch: "Isolated runtime with scoped per-window loopback token; zero plaintext in parent shell",
  },
] as const;

const CLI_COMMANDS = `# Start or restart your app in App-Only mode (auto-detects package.json / stack + file watch)
soterai app

# Launch Smooth mode so you can run normal commands (npm run dev, pytest, go run .)
soterai smooth

# Launch Strict mode (Cooperative IPC for Node.js/Python + strict isolation for other stacks)
soterai strict

# Run a custom one-off command with hydrated secrets (e.g., DB migration or seed script)
soterai run "npx prisma migrate dev"

# Check active mode, vault state, and hydrated key count
soterai status

# Stop the currently running protected app cleanly
soterai stop`;

const POLYGLOT_TABLE = [
  {
    stack: "Node.js / TypeScript (Next.js, Express, NestJS)",
    configFiles: ".env, .env.local, .env.development",
    autoRun: "Reads package.json scripts automatically (dev / start)",
    overrideGuard: "DotenvOverrideGuard blocks dotenv from overwriting RAM secrets",
  },
  {
    stack: "Python (FastAPI, Django, Flask)",
    configFiles: ".env, .env.local",
    autoRun: "Detects uvicorn, manage.py runserver, flask run, main.py",
    overrideGuard: "Blocks python-dotenv from clobbering hydrated env values",
  },
  {
    stack: "Go & Rust",
    configFiles: ".env*",
    autoRun: "Detects go run . and cargo run with automatic rebuild watch",
    overrideGuard: "Blocks godotenv / dotenvy from overriding hydrated RAM vars",
  },
  {
    stack: "Java & Kotlin (Spring Boot, Maven, Gradle)",
    configFiles: ".env*, application.properties, application.yml",
    autoRun: "Detects ./mvnw spring-boot:run and ./gradlew bootRun",
    overrideGuard: "Hydrates Spring env bindings while keeping disk config masked",
  },
  {
    stack: "C# / .NET / F#",
    configFiles: ".env*, appsettings.json, appsettings.Development.json",
    autoRun: "Detects dotnet run / dotnet watch",
    overrideGuard: "Blocks DotNetEnv from overwriting hydrated memory values",
  },
  {
    stack: "Ruby, PHP, Elixir, Dart & Swift",
    configFiles: ".env*",
    autoRun: "Auto-detects Rails, Artisan/PHP, Mix, Dart, Swift runtimes",
    overrideGuard: "Hydrates process env in memory with built-in file-change restart",
  },
] as const;

const FAQ_ITEMS = [
  {
    q: "My backend throws a database connection error after reopening VS Code. What should I do?",
    a: "Your .env file on disk intentionally contains [SOTERAI_PROTECTED_*] placeholders so AI assistants cannot read your DB password. Start your backend via Run Local App (or run soterai app / soterai smooth in the terminal) instead of an unprotected shell, and it will immediately connect using the real in-memory secret.",
  },
  {
    q: "What happens when I press Ctrl+C or close the terminal?",
    a: "Pressing Ctrl+C cleanly stops your running app, frees the terminal for normal commands, and prints the exact 1-line command for your active mode (such as soterai app or soterai smooth) so you can restart right from the terminal without reopening the extension panel.",
  },
  {
    q: "Do I lose protection if I run Developer: Reload Window?",
    a: "No. SoterAI IDE Guard v1.3.1 persists your active protection mode and workspace vault state across window reloads and restarts.",
  },
  {
    q: "How should I run a frontend + backend full-stack project?",
    a: "Run your frontend dev server normally (for example Vite or Next.js public assets), and run your backend API in App-Only Mode (soterai app) or Smooth Mode (soterai smooth). Your backend receives real database and API keys in RAM while every file on disk remains masked.",
  },
  {
    q: "How do I restore my original plaintext .env file if I want to uninstall?",
    a: "Open the Command Palette (Ctrl+Shift+P / Cmd+Shift+P) and run SoterAI: Restore Workspace Secrets before uninstalling. Your real values are safely decrypted from your local OS vault back to disk.",
  },
] as const;

const ideDocsSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": `${SITE_URL}/docs/ide-guard#article`,
      url: `${SITE_URL}/docs/ide-guard`,
      headline: "SoterAI IDE Guard Documentation: Setup, Protection Modes & CLI Guide",
      description:
        "Complete user guide for SoterAI IDE Guard v1.3.1 covering Disk vs. Memory vaulting, App-Only, Smooth, and Strict protection modes, CLI commands, and polyglot setup.",
      datePublished: "2026-12-09",
      dateModified: "2026-12-09",
      inLanguage: "en-IN",
      author: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/docs/ide-guard#faq`,
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function IdeGuardDocsPage() {
  return (
    <DocsPageShell path="/docs/ide-guard">
      <JsonLd data={ideDocsSchema} />

      <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_2px_10px_rgba(20,17,15,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              IDE Guard v{EXTENSION_VERSION} &middot; Complete User Guide
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              <strong>The 10-second mental model:</strong> SoterAI IDE Guard replaces real secrets in{" "}
              <InlineCode>.env</InlineCode> and config files on disk with safe{" "}
              <InlineCode>[SOTERAI_PROTECTED_*]</InlineCode> placeholders so AI coding assistants never see your real
              credentials, then injects the real values strictly into RAM when your local app runs.
            </p>
          </div>
          <Link
            href="/extensions/ide"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--btn-primary-hover)]"
          >
            1-Click Install Hub
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section className="docs-section" id="how-it-works">
        <DocsHeading>1. How SoterAI IDE Guard Works (Disk vs. Memory)</DocsHeading>
        <p className="mt-3 leading-7 text-slate-200">
          When you use AI coding assistants (Cursor, GitHub Copilot, Windsurf, Kiro, Cline, or Antigravity), they index
          and read files in your project folder. If your <InlineCode>.env</InlineCode>,{" "}
          <InlineCode>application.properties</InlineCode>, or <InlineCode>appsettings.json</InlineCode> stores live
          database URLs or Stripe/OpenAI keys in plaintext, those secrets can end up in prompts or context logs.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              On Disk (What AI Assistants See)
            </p>
            <CodeBlock language="bash" title=".env · protected on disk" className="mt-3">
              {`DATABASE_URL=[SOTERAI_PROTECTED_DATABASE_URL]
STRIPE_SECRET_KEY=[SOTERAI_PROTECTED_STRIPE_SECRET_KEY]
OPENAI_API_KEY=[SOTERAI_PROTECTED_OPENAI_API_KEY]`}
            </CodeBlock>
            <p className="mt-3 text-xs leading-5 text-[var(--text-muted)]">
              Safe to commit-check, safe for AI context indexing, zero plaintext credentials stored in workspace files.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--success)]">
              In RAM (What Your Running App Receives)
            </p>
            <CodeBlock language="typescript" title="runtime · decrypted in memory" className="mt-3">
              {`process.env.DATABASE_URL      = "postgres://prod-user:...@db:5432/app"
process.env.STRIPE_SECRET_KEY = "sk_live_••••••••••••"
// DotenvOverrideGuard active — blocks placeholder overwrite`}
            </CodeBlock>
            <p className="mt-3 text-xs leading-5 text-[var(--text-muted)]">
              Real secrets are decrypted from your local OS vault strictly inside your running app process. No cloud
              upload or SoterAI account required.
            </p>
          </div>
        </div>
      </section>

      <section className="docs-section" id="quickstart">
        <DocsHeading>2. 60-Second Quickstart</DocsHeading>
        <ol className="mt-4 space-y-4 text-sm leading-6 text-slate-200">
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <strong className="text-[var(--text)]">Step 1 — Install the extension (1 click):</strong> Visit{" "}
            <Link href="/extensions/ide" className="font-semibold text-[var(--accent)] underline underline-offset-4">
              /extensions/ide
            </Link>{" "}
            and click your editor (VS Code, Cursor, Windsurf, Kiro, Antigravity, or VSCodium), or run{" "}
            <InlineCode>{`code --install-extension ${EXTENSION_ID}`}</InlineCode>.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <strong className="text-[var(--text)]">Step 2 — Open the SoterAI Control Panel:</strong> Click the{" "}
            <strong>SoterAI Shield</strong> icon in the left Activity Bar. Your local scanner is already active with no
            API key or login needed.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <strong className="text-[var(--text)]">Step 3 — Vault your workspace secrets:</strong> Click{" "}
            <strong>Protect Workspace Secrets</strong>. SoterAI moves real values from <InlineCode>.env*</InlineCode>{" "}
            (or Spring/ASP.NET configs) into your encrypted local OS vault and writes{" "}
            <InlineCode>[SOTERAI_PROTECTED_*]</InlineCode> placeholders to disk.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <strong className="text-[var(--text)]">Step 4 — Run your app with live hydration:</strong> Click{" "}
            <strong>Run Local App</strong> (App-Only Mode) or type <InlineCode>soterai app</InlineCode> /{" "}
            <InlineCode>soterai smooth</InlineCode> in your terminal. Your server connects normally while disk files
            stay masked.
          </li>
          <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <strong className="text-[var(--text)]">Step 5 — Verify with Test My Shield:</strong> Click{" "}
            <strong>Test My Shield</strong> in the Control Panel to confirm live vault status, disk masking, and runtime
            injection in one quick check.
          </li>
        </ol>
      </section>

      <section className="docs-section" id="protection-modes">
        <DocsHeading>3. Protection Modes: Which Mode Should You Use?</DocsHeading>
        <p className="mt-3 leading-7 text-slate-200">
          SoterAI IDE Guard gives you three protection modes so you can match your workflow without fighting your
          terminal. Switching modes automatically closes the previous mode&apos;s terminal and launches the new mode
          cleanly.
        </p>

        <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">CLI Command</th>
                <th className="px-4 py-3">Best For</th>
                <th className="px-4 py-3">How It Works</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {MODE_COMPARISON.map((row) => (
                <tr key={row.mode} className="align-top">
                  <td className="px-4 py-3.5 font-semibold text-[var(--text)]">{row.mode}</td>
                  <td className="px-4 py-3.5">
                    <code className="rounded bg-[#14110F] px-2 py-1 font-mono text-xs text-[#F29A6F]">
                      {row.command}
                    </code>
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-muted)]">{row.bestFor}</td>
                  <td className="px-4 py-3.5 text-[var(--text-muted)]">
                    <p>{row.howItWorks}</p>
                    <p className="mt-1.5 font-mono text-xs text-[var(--accent)]">{row.watch}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              App-Only Mode (<InlineCode>soterai app</InlineCode>) — Recommended Default
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Best for 90% of developers. Your backend runs inside a dedicated SoterAI-managed runner with real secrets
              injected strictly into process memory. Regular terminals and AI agent shells never receive decrypted
              environment variables.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-muted)]">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  <strong>Auto-reads your run script:</strong> Automatically picks up your{" "}
                  <InlineCode>package.json</InlineCode> command (or Python/Go/Rust/Java/.NET entrypoint) and updates
                  whenever you change it.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  <strong>Built-in Watch &amp; Auto-Restart:</strong> Automatically restarts your server on file save
                  across all supported languages — like <InlineCode>nodemon</InlineCode>, with zero extra config.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Smooth Mode (<InlineCode>soterai smooth</InlineCode>) — Zero-Friction Terminal Workflow
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Choose Smooth Mode if you prefer typing your own commands (<InlineCode>npm run dev</InlineCode>,{" "}
              <InlineCode>pytest</InlineCode>, <InlineCode>go run .</InlineCode>, <InlineCode>cargo run</InlineCode>)
              directly in the terminal. SoterAI hydrates your secrets into the protected shell and automatically redacts
              any secret accidentally printed to stdout/stderr.
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              If you stop your app with <InlineCode>Ctrl+C</InlineCode>, the terminal stays free for new commands and
              re-running <InlineCode>npm run dev</InlineCode> continues working with full hydration.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Strict Mode (<InlineCode>soterai strict</InlineCode>) — Maximum Process Isolation
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Choose Strict Mode when you do not want plaintext environment variables present in any parent shell at
              all. Node.js and Python apps resolve secrets at runtime over an authenticated OS Named Pipe / Unix Domain
              Socket IPC broker; other languages run in an isolated strict child environment.
            </p>
          </div>
        </div>
      </section>

      <section className="docs-section" id="cli-reference">
        <DocsHeading>4. Terminal CLI Reference (soterai)</DocsHeading>
        <p className="mt-3 leading-7 text-slate-200">
          You never have to reopen the sidebar just to restart your server. Use the built-in{" "}
          <InlineCode>soterai</InlineCode> command directly in your integrated terminal:
        </p>
        <div className="mt-4">
          <CodeBlock language="bash" title="Integrated Terminal">{CLI_COMMANDS}</CodeBlock>
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm text-[var(--text-muted)]">
          <Terminal size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <p className="m-0">
            <strong>Ctrl+C &amp; Reload Behavior:</strong> Pressing <InlineCode>Ctrl+C</InlineCode> cleanly exits your
            app, frees the prompt for any shell command, and prints the exact 1-line command to restart in your current
            mode. Running <InlineCode>Developer: Reload Window</InlineCode> automatically preserves your active mode.
          </p>
        </div>
      </section>

      <section className="docs-section" id="polyglot">
        <DocsHeading>5. Supported Languages, Frameworks &amp; DotenvOverrideGuard</DocsHeading>
        <p className="mt-3 leading-7 text-slate-200">
          Most web frameworks call <InlineCode>dotenv.config()</InlineCode> or <InlineCode>load_dotenv()</InlineCode>{" "}
          at startup, which would normally overwrite hydrated memory values with the masked{" "}
          <InlineCode>[SOTERAI_PROTECTED_*]</InlineCode> text from disk. SoterAI&apos;s{" "}
          <strong>DotenvOverrideGuard</strong> prevents that automatically across all major stacks:
        </p>

        <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-4 py-3">Language / Stack</th>
                <th className="px-4 py-3">Protected Config Files</th>
                <th className="px-4 py-3">Auto-Run &amp; Watch</th>
                <th className="px-4 py-3">Hydration Protection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {POLYGLOT_TABLE.map((row) => (
                <tr key={row.stack} className="align-top">
                  <td className="px-4 py-3 font-semibold text-[var(--text)]">{row.stack}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)]">{row.configFiles}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{row.autoRun}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{row.overrideGuard}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="docs-section" id="live-features">
        <DocsHeading>6. Paste-to-Vault, Live Scanner &amp; Control Panel</DocsHeading>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-200">
          <li>
            <strong>Paste-to-Vault Interceptor:</strong> If you paste a live API key, bearer token, or database URL into
            source code, IDE Guard flags it immediately and offers a 1-click move into your local vault + masked
            placeholder.
          </li>
          <li>
            <strong>Live Scanner &amp; Git Preflight:</strong> Highlights hardcoded secrets, Indian &amp; global PII,
            and risky MCP server configs right in your editor diagnostics before you commit or share context.
          </li>
          <li>
            <strong>Live Control Panel Status:</strong> Shows your active protection mode, whether your local app is
            running with hydrated RAM secrets, masked key count, and a concise <strong>Test My Shield</strong> check so
            you can confirm protection is live at any time.
          </li>
        </ul>
      </section>

      <section className="docs-section" id="troubleshooting">
        <DocsHeading>7. Troubleshooting &amp; FAQ</DocsHeading>
        <div className="mt-4 space-y-4">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
              open={item.q.startsWith("My backend")}
            >
              <summary className="cursor-pointer font-display text-base font-semibold text-[var(--text)]">
                {item.q}
              </summary>
              <p className="mt-2.5 text-sm leading-6 text-[var(--text-muted)]">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="docs-section" id="boundaries">
        <DocsHeading>8. Honest Security Boundaries</DocsHeading>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] p-5 text-sm leading-6 text-[var(--text-muted)]">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[var(--text)]">What IDE Guard does NOT claim to be:</p>
            <p className="mt-1.5">
              IDE Guard is a developer-workflow secret vault, hydration broker, and local scanner —{" "}
              <strong>not an OS kernel sandbox</strong>. Same-user processes with direct OS permissions, manual
              copy-pasting of unmasked secrets into external browser chats, and third-party extensions&apos; private
              network calls remain outside editor-extension control. Always pair IDE Guard with least-privilege IAM keys
              and secret rotation.
            </p>
            <p className="mt-2">
              Read full platform boundaries on{" "}
              <Link href="/limitations" className="font-semibold text-[var(--accent)] underline underline-offset-4">
                Known limitations
              </Link>{" "}
              or inspect{" "}
              <Link href="/extensions/ide" className="font-semibold text-[var(--accent)] underline underline-offset-4">
                IDE Guard v{EXTENSION_VERSION} install &amp; SHA-256 verification
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </DocsPageShell>
  );
}


