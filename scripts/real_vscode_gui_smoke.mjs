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

// Create a realistic sample project with a .env file containing a synthetic test secret
fs.writeFileSync(
    path.join(workspaceDir, "package.json"),
    JSON.stringify({ name: "soterai-gui-smoke-app", version: "1.0.0", scripts: { dev: "node index.js" } }, null, 2) + "\n"
);
fs.writeFileSync(
    path.join(workspaceDir, ".env"),
    "DATABASE_URL=postgres://user:smoke_secret_token_9876543210@localhost:5432/appdb\nAPI_KEY=sk_test_soterai_smoke_0123456789abcdef\n"
);

// Pre-trust the workspace in VS Code user settings so trusted-workspace features activate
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
const vscodeExecutablePath = await downloadAndUnzipVSCode("stable");
console.log(`VS Code binary: ${vscodeExecutablePath}`);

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
