import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { downloadAndUnzipVSCode, runTests } = require("@vscode/test-electron");

const vsixPath = path.resolve(process.argv[2] || "output/soterai-1.5.0-stable/soterai-ide-guard-1.5.0.vsix");
assert.ok(fs.existsSync(vsixPath), `VSIX not found: ${vsixPath}`);

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "soterai-real-vscode-"));
const extractDir = path.join(workDir, "unpacked");
const workspaceDir = path.join(workDir, "sample-project");
const userDataDir = path.join(workDir, "user-data");
const extensionsDir = path.join(workDir, "extensions");
fs.mkdirSync(extractDir, { recursive: true });
fs.mkdirSync(workspaceDir, { recursive: true });
fs.mkdirSync(userDataDir, { recursive: true });
fs.mkdirSync(extensionsDir, { recursive: true });

// Unpack VSIX
const pyBin = process.platform === "win32" ? "python" : "python3";
execFileSync(pyBin, [
    "-c",
    "import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])",
    vsixPath,
    extractDir,
], { stdio: "inherit" });

const extensionDevelopmentPath = path.join(extractDir, "extension");
const extensionTestsPath = path.resolve("scripts/real_vscode_gui_suite.cjs");

fs.writeFileSync(
    path.join(workspaceDir, "package.json"),
    JSON.stringify({ name: "soterai-gui-smoke-app", version: "1.0.0", scripts: { dev: "node index.js" } }, null, 2) + "\n"
);
fs.writeFileSync(
    path.join(workspaceDir, ".env"),
    "DATABASE_URL=postgres://user:smoke_secret_token_9876543210@localhost:5432/appdb\nAPI_KEY=sk_test_soterai_smoke_0123456789abcdef\n"
);

const userSettingsDir = path.join(userDataDir, "User");
fs.mkdirSync(userSettingsDir, { recursive: true });
fs.writeFileSync(
    path.join(userSettingsDir, "settings.json"),
    JSON.stringify({
        "security.workspace.trust.enabled": false,
        "telemetry.telemetryLevel": "off",
        "update.mode": "none",
    }, null, 2) + "\n"
);

console.log(`=== Launching REAL Electron VS Code Desktop Host on ${process.platform}/${process.arch} ===`);
let vscodeExecutablePath = await downloadAndUnzipVSCode("stable");

// VS Code >= 1.150 on macOS ships Contents/MacOS/Code instead of Contents/MacOS/Electron
if (process.platform === "darwin" && !fs.existsSync(vscodeExecutablePath)) {
    const macOsDir = path.dirname(vscodeExecutablePath);
    if (fs.existsSync(macOsDir)) {
        const candidates = fs.readdirSync(macOsDir).filter(name => ["Code", "Electron", "Visual Studio Code"].includes(name));
        const resolved = candidates.map(name => path.join(macOsDir, name)).find(p => fs.existsSync(p));
        if (resolved) {
            vscodeExecutablePath = resolved;
        }
    }
}
console.log(`VS Code binary: ${vscodeExecutablePath} (exists=${fs.existsSync(vscodeExecutablePath)})`);

try {
    await runTests({
        vscodeExecutablePath,
        extensionDevelopmentPath,
        extensionTestsPath,
        launchArgs: [
            workspaceDir,
            `--user-data-dir=${userDataDir}`,
            `--extensions-dir=${extensionsDir}`,
            "--disable-gpu",
            "--no-sandbox",
            "--disable-updates",
            "--skip-welcome",
            "--skip-release-notes",
        ],
    });
    console.log(`=== REAL ELECTRON VS CODE DESKTOP TEST PASSED ON ${process.platform}/${process.arch} ===`);
} finally {
    fs.rmSync(workDir, { recursive: true, force: true });
}
