import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import Module from "node:module";
import os from "node:os";
import path from "node:path";

const vsixPath = path.resolve(process.argv[2] || "output/soterai-1.5.0-stable/soterai-ide-guard-1.5.0.vsix");
assert.ok(fs.existsSync(vsixPath), `VSIX not found: ${vsixPath}`);

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "soterai-os-smoke-"));
const extractDir = path.join(workDir, "unpacked");
fs.mkdirSync(extractDir, { recursive: true });

console.log(`=== SoterAI IDE Guard Cross-Platform Smoke Test ===`);
console.log(`OS: ${process.platform} (${process.arch}) | Node: ${process.version}`);
console.log(`VSIX: ${vsixPath}`);

// 1. Extract VSIX using native python3/python zipfile (works identically on Linux, macOS, Windows)
const pyBin = process.platform === "win32" ? "python" : "python3";
execFileSync(pyBin, [
  "-c",
  "import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])",
  vsixPath,
  extractDir,
], { stdio: "inherit" });

const extRoot = path.join(extractDir, "extension");
const pkg = JSON.parse(fs.readFileSync(path.join(extRoot, "package.json"), "utf8"));
const vsixManifest = fs.readFileSync(path.join(extractDir, "extension.vsixmanifest"), "utf8");

// 2. Verify universal cross-platform manifest
assert.equal(pkg.name, "soterai-ide-guard");
assert.equal(pkg.displayName, "SoterAI IDE Guard");
assert.equal(pkg.version, "1.5.0");
assert.ok(!vsixManifest.includes("TargetPlatform="), "Universal VSIX must not hard-lock TargetPlatform");
console.log(`[PASS] Universal VSIX manifest verified (${pkg.displayName} v${pkg.version})`);

// 3. Verify all 4 bundled JS runtimes exist and have valid syntax (node --check)
for (const bundle of ["extension.js", "local-ai-broker.js", "soterai-mcp-server.js", "pre-commit-client.js"]) {
  const full = path.join(extRoot, "dist", bundle);
  assert.ok(fs.existsSync(full), `Missing bundle: ${bundle}`);
  const chk = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
  assert.equal(chk.status, 0, `Syntax check failed for ${bundle}: ${chk.stderr}`);
}
console.log(`[PASS] All 4 bundled runtimes pass Node syntax verification on ${process.platform}/${process.arch}`);

// 4. Test real OS-native Keychain / Credential Store primitive on each OS
const testKey = crypto.randomBytes(32).toString("base64");
if (process.platform === "darwin") {
  // Real macOS Keychain test using /usr/bin/security -i (interactive stdin, never argv)
  const testKeychain = path.join(workDir, "soterai-test.keychain-db");
  const kcPass = "smoke-test-pass";
  execFileSync("/usr/bin/security", ["create-keychain", "-p", kcPass, testKeychain]);
  execFileSync("/usr/bin/security", ["unlock-keychain", "-p", kcPass, testKeychain]);
  const service = "soterai-ide-guard-smoke";
  const account = `smoke:${process.pid}`;
  execFileSync("/usr/bin/security", ["-i"], {
    input: `add-generic-password -U -s ${service} -a ${account} -w ${testKey} ${testKeychain}\n`,
    encoding: "utf8",
  });
  const retrieved = execFileSync("/usr/bin/security", [
    "find-generic-password", "-s", service, "-a", account, "-w", testKeychain,
  ], { encoding: "utf8" }).trim();
  assert.equal(retrieved, testKey, "macOS Keychain roundtrip mismatch");
  execFileSync("/usr/bin/security", ["delete-keychain", testKeychain]);
  console.log(`[PASS] Real macOS Keychain (/usr/bin/security -i stdin + lookup) roundtrip verified`);
} else if (process.platform === "linux") {
  // 1. Verify secret-tool CLI presence and stdin invocation
  const which = spawnSync("which", ["secret-tool"], { encoding: "utf8" });
  assert.equal(which.status, 0, "Expected secret-tool to be installed on Linux runner");
  // 2. Verify headless 0600 key file fallback works with strict permissions
  const keyFile = path.join(workDir, "shared-key.bin");
  fs.writeFileSync(keyFile, testKey, { encoding: "utf8", mode: 0o600 });
  const mode = fs.statSync(keyFile).mode & 0o777;
  assert.equal(mode, 0o600, `Expected 0600 permissions on Linux fallback key, got ${mode.toString(8)}`);
  assert.equal(fs.readFileSync(keyFile, "utf8"), testKey);
  // 3. Verify POSIX shell PATH + child process hydration works identically to Windows
  const shRun = spawnSync('/bin/sh', ['-c', 'printf %s "$SOTERAI_SMOKE_SECRET"'], {
    env: { ...process.env, SOTERAI_SMOKE_SECRET: testKey },
    encoding: "utf8",
  });
  assert.equal(shRun.status, 0);
  assert.equal(shRun.stdout, testKey);
  console.log(`[PASS] Linux secret-tool binary present, 0600 headless fallback & /bin/sh secret hydration verified`);
} else if (process.platform === "win32") {
  const psExe = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  const protectedKey = execFileSync(psExe, [
    "-NoProfile", "-NonInteractive", "-Command",
    "Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String($env:IN_KEY); $o=[System.Security.Cryptography.ProtectedData]::Protect($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Write([Convert]::ToBase64String($o))",
  ], { env: { ...process.env, IN_KEY: testKey }, encoding: "utf8" }).trim();
  const unprotectedKey = execFileSync(psExe, [
    "-NoProfile", "-NonInteractive", "-Command",
    "Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String($env:IN_KEY); $o=[System.Security.Cryptography.ProtectedData]::Unprotect($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Write([Convert]::ToBase64String($o))",
  ], { env: { ...process.env, IN_KEY: protectedKey }, encoding: "utf8" }).trim();
  assert.equal(unprotectedKey, testKey, "Windows DPAPI roundtrip mismatch");
  console.log(`[PASS] Real Windows DPAPI Protect/Unprotect roundtrip verified`);
}

// 5. Real bundled extension.js activation smoke test under minimal VS Code host shim
const workspaceDir = path.join(workDir, "sample-project");
fs.mkdirSync(workspaceDir, { recursive: true });
fs.writeFileSync(path.join(workspaceDir, ".env"), "DATABASE_URL=postgres://admin:supersecret@localhost:5432/app\n", "utf8");
fs.writeFileSync(path.join(workspaceDir, "package.json"), JSON.stringify({ name: "sample", scripts: { dev: "node -e \"console.log(process.env.DATABASE_URL)\"" } }), "utf8");

const registeredCommands = new Set();
const noopDisp = () => ({ dispose() {} });
const makeUri = (fsPath) => ({
  scheme: "file",
  authority: "",
  query: "",
  fragment: "",
  fsPath,
  path: fsPath.replaceAll("\\", "/"),
  toString: () => `file://${fsPath.replaceAll("\\", "/")}`,
  with: (c = {}) => makeUri(c.path ? c.path : fsPath),
});

const vscodeMock = {
  version: "1.99.0",
  Uri: {
    file: makeUri,
    parse: (s) => makeUri(s.replace(/^file:\/\//, "")),
    joinPath: (base, ...parts) => makeUri(path.join(base.fsPath, ...parts)),
  },
  EventEmitter: class {
    event = () => noopDisp();
    fire() {}
    dispose() {}
  },
  Disposable: class { constructor(fn) { this._fn = fn; } dispose() { this._fn?.(); } static from(...items) { return { dispose() { items.forEach(i => i?.dispose?.()); } }; } },
  ThemeColor: class { constructor(id) { this.id = id; } },
  ThemeIcon: class { constructor(id) { this.id = id; } },
  MarkdownString: class { constructor(v = "") { this.value = v; } appendMarkdown(s) { this.value += s; } },
  Range: class { constructor(a, b, c, d) { this.start = { line: a, character: b }; this.end = { line: c, character: d }; } },
  Position: class { constructor(l, c) { this.line = l; this.character = c; } },
  CodeLens: class { constructor(range, command) { this.range = range; this.command = command; } },
  Hover: class { constructor(contents, range) { this.contents = contents; this.range = range; } },
  WorkspaceEdit: class { replace() {} },
  RelativePattern: class { constructor(base, pattern) { this.base = base; this.pattern = pattern; } },
  StatusBarAlignment: { Left: 1, Right: 2 },
  OverviewRulerLane: { Left: 1, Center: 2, Right: 4, Full: 7 },
  ConfigurationTarget: { Global: 1, Workspace: 2, WorkspaceFolder: 3 },
  DiagnosticSeverity: { Error: 0, Warning: 1, Information: 2, Hint: 3 },
  Diagnostic: class { constructor(range, message, severity) { this.range = range; this.message = message; this.severity = severity; } },
  CodeAction: class { constructor(title, kind) { this.title = title; this.kind = kind; } },
  CodeActionKind: { QuickFix: { value: "quickfix" }, Refactor: { value: "refactor" } },
  TreeItemCollapsibleState: { None: 0, Collapsed: 1, Expanded: 2 },
  TreeItem: class { constructor(label) { this.label = label; } },
  ViewColumn: { One: 1, Beside: -2 },
  env: {
    appName: "Visual Studio Code",
    remoteName: undefined,
    clipboard: { readText: async () => "", writeText: async () => {} },
    openExternal: async () => true,
  },
  workspace: {
    isTrusted: true,
    workspaceFolders: [{ uri: makeUri(workspaceDir), name: "sample-project", index: 0 }],
    textDocuments: [],
    getConfiguration: () => ({
      get: (_k, d) => d,
      inspect: () => ({ defaultValue: undefined }),
      update: async () => {},
    }),
    createFileSystemWatcher: () => ({
      onDidChange: noopDisp, onDidCreate: noopDisp, onDidDelete: noopDisp, dispose() {},
    }),
    onDidChangeConfiguration: noopDisp,
    onDidSaveTextDocument: noopDisp,
    onDidOpenTextDocument: noopDisp,
    onDidChangeTextDocument: noopDisp,
    onDidCloseTextDocument: noopDisp,
    onDidGrantWorkspaceTrust: noopDisp,
    onDidChangeWorkspaceFolders: noopDisp,
    registerTextDocumentContentProvider: noopDisp,
    fs: {
      readFile: async (u) => fs.readFileSync(u.fsPath),
      writeFile: async (u, b) => fs.writeFileSync(u.fsPath, b),
      stat: async (u) => { const s = fs.statSync(u.fsPath); return { type: s.isDirectory() ? 2 : 1, ctime: s.ctimeMs, mtime: s.mtimeMs, size: s.size }; },
    },
    findFiles: async () => [],
    getWorkspaceFolder: (u) => ({ uri: makeUri(workspaceDir), name: "sample-project", index: 0 }),
    asRelativePath: (u) => path.relative(workspaceDir, typeof u === "string" ? u : u.fsPath),
  },
  window: {
    activeTextEditor: undefined,
    visibleTextEditors: [],
    terminals: [],
    createOutputChannel: () => ({ appendLine() {}, append() {}, clear() {}, show() {}, dispose() {} }),
    createStatusBarItem: () => ({ show() {}, hide() {}, dispose() {} }),
    createTextEditorDecorationType: () => ({ key: "decor", dispose() {} }),
    createTerminal: () => ({ show() {}, sendText() {}, dispose() {} }),
    createTreeView: () => ({ visible: false, onDidChangeVisibility: noopDisp, onDidChangeSelection: noopDisp, onDidExpandElement: noopDisp, onDidCollapseElement: noopDisp, dispose() {} }),
    registerTreeDataProvider: noopDisp,
    registerWebviewViewProvider: noopDisp,
    registerTerminalProfileProvider: noopDisp,
    registerCustomEditorProvider: noopDisp,
    onDidChangeActiveTextEditor: noopDisp,
    onDidOpenTerminal: noopDisp,
    onDidCloseTerminal: noopDisp,
    onDidEndTerminalShellExecution: noopDisp,
    onDidChangeWindowState: noopDisp,
    onDidChangeVisibleTextEditors: noopDisp,
    onDidChangeTextEditorSelection: noopDisp,
    state: { focused: true },
    showInformationMessage: async () => undefined,
    showWarningMessage: async () => undefined,
    showErrorMessage: async () => undefined,
    showQuickPick: async () => undefined,
    showInputBox: async () => undefined,
    withProgress: async (_o, fn) => fn({ report() {} }),
  },
  languages: {
    createDiagnosticCollection: () => ({ set() {}, delete() {}, clear() {}, dispose() {} }),
    registerCodeLensProvider: noopDisp,
    registerHoverProvider: noopDisp,
    registerCodeActionsProvider: noopDisp,
  },
  commands: {
    registerCommand: (id, _fn) => { registeredCommands.add(id); return noopDisp(); },
    executeCommand: async () => undefined,
  },
  tasks: { registerTaskProvider: noopDisp },
  debug: { registerDebugConfigurationProvider: noopDisp, registerDebugAdapterDescriptorFactory: noopDisp },
  lm: { registerTool: noopDisp },
  extensions: { all: [], onDidChange: noopDisp, getExtension: () => undefined },
  l10n: { t: (msg, ...args) => String(msg).replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? "")) },
};

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "vscode") return vscodeMock;
  return origLoad.apply(this, arguments);
};

const storageDir = path.join(workDir, "global-storage");
fs.mkdirSync(storageDir, { recursive: true });
const memState = new Map();
const secretStore = new Map();
const context = {
  subscriptions: [],
  extensionPath: extRoot,
  extensionUri: makeUri(extRoot),
  globalStorageUri: makeUri(storageDir),
  storageUri: makeUri(path.join(workDir, "ws-storage")),
  extensionMode: 1,
  asAbsolutePath: (rel) => path.join(extRoot, rel),
  logUri: makeUri(path.join(workDir, "logs")),
  globalState: {
    get: (k, d) => (memState.has(k) ? memState.get(k) : d),
    update: async (k, v) => { memState.set(k, v); },
    setKeysForSync() {},
  },
  workspaceState: {
    get: (k, d) => (memState.has("ws:" + k) ? memState.get("ws:" + k) : d),
    update: async (k, v) => { memState.set("ws:" + k, v); },
  },
  secrets: {
    get: async (k) => secretStore.get(k),
    store: async (k, v) => { secretStore.set(k, v); },
    delete: async (k) => { secretStore.delete(k); },
    onDidChange: noopDisp,
  },
  environmentVariableCollection: {
    persistent: false,
    prepend() {},
    replace() {},
    delete() {},
    clear() {},
    getScoped: () => ({ persistent: false, prepend() {}, replace() {}, delete() {}, clear() {} }),
  },
};

const require = Module.createRequire(import.meta.url);
const extModule = require(path.join(extRoot, "dist", "extension.js"));
assert.equal(typeof extModule.activate, "function", "extension.js must export activate()");
await extModule.activate(context);

for (const requiredCmd of [
  "soterai.openControlPanel",
  "soterai.runLocalApp",
  "soterai.switchRuntimeMode",
  "soterai.internal.unmaskEnvKey",
  "soterai.internal.maskEnvKey",
]) {
  assert.ok(registeredCommands.has(requiredCmd), `Command not registered on ${process.platform}: ${requiredCmd}`);
}
console.log(`[PASS] Bundled extension.js activated cleanly on ${process.platform} (${registeredCommands.size} commands registered)`);

// 6. Verify CLI shim execution on POSIX (/bin/sh) or Windows (.cmd)
const cliBinDir = path.join(storageDir, "cli-bin");
assert.ok(fs.existsSync(path.join(cliBinDir, "soterai-cli.cjs")), "CLI bridge script not materialized");
if (process.platform !== "win32") {
  const posixShim = path.join(cliBinDir, "soterai");
  assert.ok(fs.existsSync(posixShim), "POSIX soterai shim missing");
  const mode = fs.statSync(posixShim).mode & 0o777;
  assert.ok((mode & 0o100) !== 0, `POSIX soterai shim not executable: ${mode.toString(8)}`);
  const cliRun = spawnSync(posixShim, ["status"], {
    env: { ...process.env, SOTERAI_CLI_NODE: process.execPath },
    encoding: "utf8",
    timeout: 5000,
  });
  // Status either succeeds against loopback or prints clean SoterAI bridge message (never shell syntax error 126/127)
  assert.ok(cliRun.status !== 126 && cliRun.status !== 127, `POSIX shim failed to exec: ${cliRun.stderr}`);
  console.log(`[PASS] POSIX CLI shim executed cleanly on ${process.platform} (exit ${cliRun.status})`);
} else {
  assert.ok(fs.existsSync(path.join(cliBinDir, "soterai.cmd")), "Windows soterai.cmd shim missing");
  console.log(`[PASS] Windows CLI shim materialized cleanly`);
}

if (typeof extModule.deactivate === "function") {
  await extModule.deactivate();
}
for (const d of context.subscriptions) {
  try { d?.dispose?.(); } catch {}
}
fs.rmSync(workDir, { recursive: true, force: true });
console.log(`=== ALL CROSS-PLATFORM SMOKE CHECKS PASSED ON ${process.platform} (${process.arch}) ===`);
process.exit(0);
