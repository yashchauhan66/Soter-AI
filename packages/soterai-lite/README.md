# SoterAI Secret Guard

**Keep recognized `.env` and MCP JSON secrets off AI-readable disk — while supported local apps keep working.**

**1.2.0 · Windows x64 · Minimum VS Code 1.148.0**

[Install in VS Code](https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard) | [Download from Open VSX](https://open-vsx.org/extension/soterai/soterai-ide-guard) | [User Guide](https://github.com/yashchauhan66/Soter-AI/blob/main/packages/soterai-lite/USER-GUIDE.md) | [Changelog](https://github.com/yashchauhan66/Soter-AI/blob/main/packages/soterai-lite/CHANGELOG.md)

Registry links may serve an older version. This package targets Windows x64. Other editors, providers and operating systems are not independently certified.

## Why SoterAI for AI-Assisted Coding?

Protect recognized secrets in env files, MCP configs, copied logs and staged changes locally. No SoterAI account, cloud sync or provider key required.

| What you do | What stays on disk or gets checked | What your app gets |
| --- | --- | --- |
| Save `.env` or paste a recognized secret | Saved placeholders; originals in encrypted custody | Hydrated `process.env` / `os.environ` in supported Smooth launches |
| Configure MCP JSON | Supported env credentials masked; unrelated JSON intact | Owned VS Code stdio definitions hydrate; direct launchers read placeholders |
| Copy a terminal error log | Focused-window clipboard checks offer redaction of recognized secrets | A redacted copy you can review before pasting |
| Stage with `git add` | In-memory additions scan, diagnostics and opt-in guard | Hooks only with explicit consent |

## 60-Second Quick Start

1. **Install the release version**, check its version and open a trusted local Windows project:
   ```sh
   code --install-extension soterai.soterai-ide-guard
   ```
2. **Run `SoterAI: Open Control Panel`.** Root development env files are discovered automatically. Wait for masking and review mode and resolved files.
3. **Click Test My Shield (2s)** or run `SoterAI: Test My Shield (2s)` in Smooth mode. An isolated synthetic file shows what a file reader sees, what a real Node app receives, and whether the original can be restored from encrypted custody before cleanup. It never unmasks your workspace.
4. **Code normally.** Open a new terminal or supported F5 debugger after shielding. Use `SoterAI: Open Masked .env Editor` for private edits.

Trust a workspace only if you trust its contents.

## Core Protection Pillars

- **Deployment status:** In Tools, grant or revoke ten-minute MCP access to one GitHub deployment's latest state. The client gets no GitHub token.
- **Public configuration:** A plain `VITE_API_BASE_URL` stays unmasked; credential-bearing URLs and frontend API keys do not.

- **Auto-Shield & Paste-to-Vault:** Mask recognized `KEY=value`, `KEY: value` and comments. Env pastes stay dirty until saved; JS/TS/Python get diagnostics and guarded env bindings.
- **MCP JSON Shield:** Protect `mcpServers.*.env` / `servers.*.env` in `mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json` and opt-in `claude_desktop_config.json`. Preserve other fields/references.
- **Clipboard & Terminal Guard:** Redact copied vault/provider tokens. Raw-secret-free alerts; polling every 2.5 seconds while focused, capped at 512 KiB.
- **Staged Git Safety Net:** Get staged file/line findings. The opt-in hook checks provider/assignment patterns; live scans also match vault values.
- **No unsolicited files:** Smooth creates no `.npmrc`, `.env.example`, `.git/hooks` or `.vscode/settings.json`. Owned files require opt-in.

## Honest Security Boundaries

| Area | Supported behavior | Boundary |
| --- | --- | --- |
| Saved env & MCP JSON | Recognized assignments/comments become placeholders; originals have authenticated encrypted custody | Unknown secrets, other file text, templates, Git history and copies can remain exposed. Editor startup scheduling can leave plaintext visible before masking |
| Smooth runtime | New integrated terminals and supported F5 launches receive authorized values; dirty candidates defer resolution and malformed shadows withhold lower secrets | App code and same-user agents can inspect runtime values. Existing processes retain them; ordinary terminal/debug output is outside universal redaction |
| Loader parser maps | Default `dotenv.config()` / `load_dotenv()` preserve injected values | `dotenv.config().parsed`, `dotenv.parse()` and Python `dotenv_values()` intentionally return masked saved-file placeholders; use `process.env` / `os.environ` |
| MCP launch hydration | Owned VS Code stdio definitions hydrate exact bindings through the editor MCP provider API | Direct Cursor/Claude launchers read placeholders; HTTP/SSE is outside this bridge. Dirty files, pending recovery, Off or changed bindings withhold hydration |
| AI traffic & sharing | Local masking, redaction and staged scans need no provider key | Coverage currently marks live AI-tool routes as Uncovered. Broker/adapters check only routed traffic. Configured provider requests reach providers; independent uploads remain outside |
| OS & durability | Windows x64 acceptance; encrypted checkpoints and generations | macOS, Linux, remote and virtual hosts are outside release scope. File sync does not certify OS power-loss durability |

[Durability Scope](https://github.com/yashchauhan66/Soter-AI/blob/main/docs/soterai-lite/DURABILITY-SCOPE.md). Redaction cannot recall earlier copies or intercept every paste. Ordinary paste is visible to extensions, undo and possible autosave; the private masked editor offers stronger boundaries.

## Clean Command Palette & Quick Setup

**11 visible commands**, **6 Quick Setup settings**, 98 Advanced settings; all 99 machine scopes preserved. Hidden commands stay callable and listed in Marketplace Feature Contributions.

### Visible Commands (`Ctrl+Shift+P`)

| Command | What it does |
| --- | --- |
| `SoterAI: Open Control Panel` | Review mode, shielded files, diagnostics and self-test |
| `SoterAI: Test My Shield (2s)` | Check isolated masking, Node hydration and cleanup |
| `SoterAI: Switch Runtime Secret Mode` | Choose Smooth, Cooperative Node IPC or Off |
| `SoterAI: Open Masked .env Editor` | Add, edit, rotate or delete vaulted fields |
| `SoterAI: Mask Environment Secrets Now` | Trigger recognized env masking |
| `SoterAI: Shield MCP JSON Config` | Shield supported MCP server env credentials |
| `SoterAI: Copy Selection (Secrets Redacted)` | Copy recognized secrets as redaction tags |
| `SoterAI: Redact Secrets in Clipboard Now` | Check and redact current clipboard content |
| `SoterAI: Scan Clipboard for Leaked Secrets` | Manually scan supported clipboard text |
| `SoterAI: Scan Staged Git Changes for Secrets` | Inspect staged textual additions |
| `SoterAI: Install Opt-In Git Pre-Commit Guard` | Opt in to a hook that preserves custom hooks |

### Quick Setup Settings

| Setting | Default | Purpose |
| --- | --- | --- |
| `soterai.runtime.mode` | `smooth` | Runtime delivery: smooth, strict or off |
| `soterai.autoVaultMigration.masking` | `true` | Mask recognized saved env values |
| `soterai.pasteToVault.autoMaskEnv` | `true` | Guard recognized env pastes |
| `soterai.mcpJsonShield.enabled` | `true` | Shield supported MCP env strings |
| `soterai.clipboardGuard.enabled` | `true` | Inspect copied secrets locally |
| `soterai.gitSafetyNet.enabled` | `true` | Scan supported staged Git additions |

## Runtime Modes & Precedence

### Smooth (default)

Only workspace-root development files are selected automatically:

```text
.env -> .env.development -> .env.local -> .env.development.local
```

Later files override earlier ones (case-insensitively on Windows). Select production, staging, test or nested files explicitly.

Dirty candidates defer resolution; malformed or unterminated higher overrides withhold affected lower values. Review warnings and restart terminals/apps after changes.

### Cooperative Node IPC (`strict` config value)

Compatible npm-started Node apps hydrate over IPC. Terminal shells stay secret-free, but app code and same-user agents are not isolated.

Remove the opt-in `.npmrc` preload registration before sharing or uninstalling.

### Off

Stops new runtime injection while saved files stay masked. Existing processes retain their environment.

## Loader Compatibility

Read `process.env` / `os.environ`; parser maps stay masked. Loader overrides can replace injected values. Verify custom loaders, framework precedence and debug adapters.

## Editing, Recovery & Safe Uninstall

Encrypted generations retain private drafts and rotated/deleted originals. Comment records never inject into runtime.

Masking preserves `.env.example` and dirty buffers. Keep secret env files in `.gitignore`.

Uninstalling does not restore plaintext. Use panel cleanup/restore first; retain encrypted records and the same editor profile's SecretStorage key until recovery is verified. Portable recovery needs its password and an absent or empty destination; never merge snapshots.

## Install, License & Support

- **Editors:** [Choose your editor](https://soterai.in/extensions/ide). Eligibility does not certify every fork/version.
- [Privacy](https://github.com/yashchauhan66/Soter-AI/blob/main/packages/soterai-lite/PRIVACY.md)
- **License:** Free local use is subject to [Business Source License 1.1](https://github.com/yashchauhan66/Soter-AI/blob/main/packages/soterai-lite/LICENSE.md), not an OSI-approved open-source license. Shipped notices and SBOM list bundled components.
- **Support:** [GitHub Issues](https://github.com/yashchauhan66/Soter-AI/issues): include editor/version and a synthetic reproduction. Never attach secrets, vaults, recovery passwords or unsanitized logs.
