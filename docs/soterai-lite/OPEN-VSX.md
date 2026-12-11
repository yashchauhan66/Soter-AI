# Publish SoterAI IDE Guard to Open VSX

`Publish to Open VSX` promotes a prebuilt `soterai.soterai-ide-guard` VSIX. The default is **stable 1.3.1, Windows x64, verify only**. It does not rebuild the extension, publish to Microsoft's Marketplace, or run on pushes or tags. Do not use the historical `0.6.2` workflow for this release.

## Stable 1.3.1

The source is `output/soterai-1.3.1-stable/soterai-ide-guard-1.3.1-win32-x64.vsix` in the reviewed workflow commit. Its SHA-256 is `969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467`. There is no source run ID, release tag, remote download URL or build of the older Lite package involved.

1. Use the reviewed workflow, verifier, owner gate, their tests and exact VSIX on `main`. Do not add the entire `output` directory, tokens, or private acceptance receipts. The real-package regression test fails if the file is missing or re-packed.
2. After merge, open **Actions > Publish to Open VSX > Run workflow**, select `main` and `stable`, leave the run ID and digest blank, and **leave Publish unchecked**. The equivalent CLI command is `gh workflow run publish-openvsx.yml --ref main -f channel=stable -f publish=false`. No publisher credential is used. Check `1.3.1`, `win32-x64`, `stable`, the reviewed commit, and the full VSIX SHA-256 in the summary. `absent` means the registry returned 404 for that version/target; it is not release authorization. `published` means the expected stable bytes are already served; stop there.
3. Complete the owner setup below. Review the local `output/soterai-1.3.1-stable/RELEASE-QA.md` and the outstanding decisions in `PUBLISH-STATUS.json`. Record your actual acceptance of the minimum host, native workflows, populated vault upgrade, interrupted restart, identity and release evidence. Marketplace sign-off is not proof of **Open VSX** namespace access. A technical pass or a pending template is not human sign-off.
4. Under the independent-review policy, only after sign-off start a new run on the same reviewed revision with `stable` and **Publish checked**. Have a required reviewer verify the summary and approve the `openvsx` deployment. For a one-person release, use the explicit single-owner policy below instead: dispatch requests review; only the owner's personal deployment review records acceptance. Both paths recheck the same VSIX, require the registry version to be absent, upload without a pre-release flag, then verify the publicly served `win32-x64` bytes and `preRelease: false`. An attempted upload is not proof of publication.

From the repository root, the following checks run locally without publishing:

```powershell
$vsix = 'output/soterai-1.3.1-stable/soterai-ide-guard-1.3.1-win32-x64.vsix'
$sha = '969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467'
python -B -m unittest discover -s scripts -p 'test_openvsx_*.py'
python -B scripts/openvsx_release.py inspect $vsix $sha --channel stable
python -B scripts/openvsx_release.py check 1.3.1 $sha --channel stable
```

## One-time owner setup

1. Follow the [Open VSX publishing guide](https://github.com/eclipse-openvsx/openvsx/wiki/Publishing-Extensions) to sign the publisher agreement and create an Open VSX personal access token. Confirm your account can publish to `soterai`: if the namespace exists, ask its owner for access; if unclaimed, the responsible owner creates it once. A matching manifest `publisher` is not authorization. Do not use a GitHub or Microsoft token.
2. In **Settings > Environments**, restrict `openvsx` to deployments from `main` and retain a required release reviewer. Store `OVSX_PAT` as an environment secret; never pass it as input, put it in a file or paste it into chat. Check which workflows use any repository-level copy before changing that copy.
3. Independent review is the default: enable **Prevent self-review**. Pre-releases always require the independent policy and cannot be published under the solo environment configuration. No mode allows unattended publication without a required reviewer.

## Single-owner stable release

This opt-in policy is limited to `yashchauhan66/Soter-AI`, its pinned individual owner, and the exact stable `1.3.1` above. It is a personal sign-off, not independent QA or Microsoft Marketplace authorization.

1. Keep `openvsx` and its existing secret. Configure **only the repository owner** as required reviewer, allow that reviewer to approve their own deployment (uncheck **Prevent self-review**), and keep exactly one deployment rule: **branch `main`**, no tags. Do not remove the reviewer or use an admin bypass. Restore **Prevent self-review** before using the independent or pre-release publish path.
2. As the owner, dispatch **Publish to Open VSX** on `main` with `channel=stable`, **Solo owner checked** and **Publish unchecked**. Check the run summary for the exact archive hash, `1.3.1`, `win32-x64`, `stable`, and registry state `absent`. This checks the live owner/environment configuration without uploading.
3. On the same reviewed revision, dispatch a **fresh** run with **Solo owner** and **Publish** both checked. The publish job waits. Read its verification summary and the local `output/soterai-1.3.1-stable/RELEASE-QA.md` and `audit/technical/` evidence (including scope limits). Personally confirm the minimum host, native workflows, populated upgrade, interrupted restart, your `soterai` Open VSX publishing authority and your release acceptance. Do not approve anything you have not verified.
4. If you accept, in that run choose **Review deployments**, check **openvsx**, paste the exact QA approval comment from **this run's summary**, and click **Approve and deploy**. No other GitHub account is needed. The job reads GitHub's review history and requires your numeric user ID, the same environment, an approved decision, and the comment bound to the run and VSIX digest before the publisher can access its token. The GitHub review is the Open VSX acceptance record; local historical Marketplace receipts are not changed. A generic approval, missing comment, admin bypass, stale approval or re-run does not authorize an upload. For a mistake start a fresh dispatch, not **Re-run jobs**. Check final public verification before calling the release live.

## Pre-release only

1. Go to **Actions > Cross-IDE Release > Run workflow**, select the default branch and **uncheck `draft_release`**. Wait for success. Copy the numeric run ID from the run URL, not the run number. If you already have a successful manual build of the approved commit, reuse it.
2. Download `cross-ide-release-bundle` from that run and unzip it. Take the 64-character hash **on the `.vsix` line** of `SHA256SUMS.txt`. Compare it with the `package-receipt.json` SHA-256 in `vscode-vsix-evidence` and the exact VSIX accepted by your release reviewer (`Get-FileHash -Algorithm SHA256 <file.vsix>` in PowerShell). The digest of the GitHub artifact ZIP is **not** the VSIX hash. Complete the applicable [owner acceptance gates](PUBLISHING-RUNBOOK.md) before approving a publish.
3. Go to **Actions > Publish to Open VSX > Run workflow** on the default branch. Explicitly choose **pre-release**, enter `source_run_id` and `expected_sha256`, and leave **publish unchecked**. Read the summary: reviewed commit, extension version, target, hash and registry state. `absent` means eligible for upload; `published` means those exact bytes are already served and no upload is needed.
4. Only for an approved, absent version: run again with the **same inputs** and check **publish**. The environment reviewer checks the verification summary before approving the `publish` job. The job rechecks the digest and registry, uploads the same VSIX, then downloads and hashes the public copy. Keep the run URL with your release evidence.

A different public hash, conflicting identity, expired artifact, or registry error stops the run. If upload was accepted but public verification times out, rerun **verify-only** with the original inputs after registry processing. Do not overwrite a version, rebuild just to obtain the same version, or treat a timeout as proof that nothing was uploaded.
