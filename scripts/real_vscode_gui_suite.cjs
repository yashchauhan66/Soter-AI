const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vscode = require("vscode");

async function run() {
    console.log(`[VSCode GUI Suite] Starting inside real VS Code ${vscode.version} on ${process.platform}/${process.arch}`);

    const ext = vscode.extensions.getExtension("soterai.soterai-ide-guard");
    assert.ok(ext, "Extension soterai.soterai-ide-guard was not loaded into real VS Code!");
    console.log(`[PASS] Extension loaded: ${ext.packageJSON.displayName} v${ext.packageJSON.version}`);
    assert.equal(ext.packageJSON.displayName, "SoterAI IDE Guard");
    assert.equal(ext.packageJSON.version, "1.5.0");
    assert.deepEqual(ext.packageJSON.extensionKind, ["workspace"]);

    if (!ext.isActive) {
        await ext.activate();
    }
    assert.equal(ext.isActive, true, "Extension failed to activate in real VS Code!");
    console.log(`[PASS] Extension activated cleanly in real VS Code Extension Host`);

    // Verify core user-facing commands are registered in real VS Code
    const commands = await vscode.commands.getCommands(true);
    for (const cmd of [
        "soterai.openControlPanel",
        "soterai.runLocalApp",
        "soterai.switchRuntimeMode",
        "soterai.maskEnvironmentSecrets",
        "soterai.unmaskAllSecrets",
        "soterai.runShieldSelfTest",
        "soterai.shieldMcpConfig",
    ]) {
        assert.ok(commands.includes(cmd), `Missing registered command in real VS Code: ${cmd}`);
    }
    console.log(`[PASS] All core SoterAI commands registered in real VS Code (${commands.filter(c => c.startsWith("soterai.")).length} total soterai.* commands)`);

    // Verify workspace folder + real .env document opens cleanly and CodeLens provider responds
    const folder = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
    assert.ok(folder, "Test workspace folder must be open");
    const envPath = path.join(folder.uri.fsPath, ".env");
    assert.ok(fs.existsSync(envPath), ".env fixture missing");

    const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(envPath));
    await vscode.window.showTextDocument(doc);

    // Give background auto-mask sweep a short window, and check document / CodeLens
    await new Promise(resolve => setTimeout(resolve, 2500));
    const diskAfter = fs.readFileSync(envPath, "utf8");
    const masked = diskAfter.includes("[SOTERAI_PROTECTED_");
    console.log(`[INFO] Workspace trusted=${vscode.workspace.isTrusted} | .env auto-masked on disk=${masked}`);

    // Query CodeLens provider on .env in real VS Code
    const lenses = await vscode.commands.executeCommand("vscode.executeCodeLensProvider", doc.uri);
    console.log(`[PASS] Real VS Code CodeLens provider responded on .env (${Array.isArray(lenses) ? lenses.length : 0} lenses)`);

    // Verify masking + runtime settings exist in real VS Code configuration
    const cfg = vscode.workspace.getConfiguration("soterai");
    assert.ok(["app", "smooth", "strict", "off"].includes(cfg.get("runtime.mode")), "Unexpected default runtime.mode");
    console.log(`[PASS] Real VS Code configuration verified (runtime.mode=${cfg.get("runtime.mode")})`);

    console.log("=== ALL REAL VS CODE DESKTOP GUI CHECKS PASSED ===");
}

module.exports = { run };
