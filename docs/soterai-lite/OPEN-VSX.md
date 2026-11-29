# Publish SoterAI IDE Guard to Open VSX

`Publish to Open VSX` promotes a prebuilt `soterai.soterai-ide-guard` VSIX. The default is **stable 1.2.0, Windows x64, verify only**. It does not rebuild the extension, publish to Microsoft's Marketplace, or run on pushes or tags. Do not use the historical `0.6.2` workflow for this release.

## Stable 1.2.0

The source is `output/soterai-1.2.0-stable/soterai-ide-guard-1.2.0-win32-x64.vsix` in the reviewed workflow commit. Its SHA-256 is `459ec042560b48eb5998a2e1c15c98e8aaeda5571b4218217162430936e1e259`. There is no source run ID, release tag, remote download URL or build of the older Lite package involved.

1. Bring **only** these release files through a reviewed PR against `main`: the exact VSIX above, `.github/workflows/publish-openvsx.yml`, `scripts/openvsx_release.py`, `scripts/test_openvsx_release.py`, and this guide. Include the binary as-is; do not add the entire `output` directory, tokens, or private acceptance receipts. The real-package regression test fails if the file is missing or re-packed.
2. After merge, open **Actions > Publish to Open VSX > Run workflow**, select `main` and `stable`, leave the run ID and digest blank, and **leave Publish unchecked**. The equivalent CLI command is `gh workflow run publish-openvsx.yml --ref main -f channel=stable -f publish=false`. No publisher credential is used. Check `1.2.0`, `win32-x64`, `stable`, the reviewed commit, and the full VSIX SHA-256 in the summary. `absent` means the registry returned 404 for that version/target; it is not release authorization. `published` means the expected stable bytes are already served; stop there.
3. Complete the owner setup below. Review the local `output/soterai-1.2.0-stable/RELEASE-QA.md` and the outstanding decisions in `PUBLISH-STATUS.json`. Record your actual acceptance of the minimum host, native workflows, populated vault upgrade, interrupted restart, identity and release evidence. Marketplace sign-off is not proof of **Open VSX** namespace access. A technical pass or a pending template is not human sign-off.
4. Only after sign-off, start a new run on the same reviewed revision with `stable` and **Publish checked**. Have a required reviewer verify the summary and approve the `openvsx` deployment. The job rechecks the same run's VSIX, requires the registry version to be absent, uploads without a pre-release flag, then downloads and hashes the public `win32-x64` package and requires `preRelease: false`. Retain the successful run as evidence. Do not call a release live merely because upload was attempted.

From the repository root, the following checks run locally without publishing:

```powershell
$vsix = 'output/soterai-1.2.0-stable/soterai-ide-guard-1.2.0-win32-x64.vsix'
$sha = '459ec042560b48eb5998a2e1c15c98e8aaeda5571b4218217162430936e1e259'
python -B -m unittest discover -s scripts -p test_openvsx_release.py
python -B scripts/openvsx_release.py inspect $vsix $sha --channel stable
python -B scripts/openvsx_release.py check 1.2.0 $sha --channel stable
```

## One-time owner setup

1. Follow the [Open VSX publishing guide](https://github.com/eclipse-openvsx/openvsx/wiki/Publishing-Extensions) to sign the publisher agreement and create an Open VSX personal access token. Confirm your account can publish to `soterai`: if the namespace exists, ask its owner for access; if unclaimed, the responsible owner creates it once. A matching manifest `publisher` is not authorization. Do not use a GitHub or Microsoft token.
2. In GitHub **Settings > Environments**, create `openvsx`. Restrict deployment branches to the protected default branch, add a required release reviewer and prevent self-review. Store the token as the **environment secret** `OVSX_PAT`, not a repository secret, workflow input or committed file. Do not enable real publishing until these protections are in place.
3. The protected `openvsx` environment must already exist: the publish path checks for required reviewers and prevention of self-review before requesting deployment. If you are the only maintainer, arrange for a trusted collaborator with repository access to review the deployment; they do not need the publishing token. Do not bypass the review or paste the token into chat.

## Pre-release only

1. Go to **Actions > Cross-IDE Release > Run workflow**, select the default branch and **uncheck `draft_release`**. Wait for success. Copy the numeric run ID from the run URL, not the run number. If you already have a successful manual build of the approved commit, reuse it.
2. Download `cross-ide-release-bundle` from that run and unzip it. Take the 64-character hash **on the `.vsix` line** of `SHA256SUMS.txt`. Compare it with the `package-receipt.json` SHA-256 in `vscode-vsix-evidence` and the exact VSIX accepted by your release reviewer (`Get-FileHash -Algorithm SHA256 <file.vsix>` in PowerShell). The digest of the GitHub artifact ZIP is **not** the VSIX hash. Complete the applicable [owner acceptance gates](PUBLISHING-RUNBOOK.md) before approving a publish.
3. Go to **Actions > Publish to Open VSX > Run workflow** on the default branch. Explicitly choose **pre-release**, enter `source_run_id` and `expected_sha256`, and leave **publish unchecked**. Read the summary: reviewed commit, extension version, target, hash and registry state. `absent` means eligible for upload; `published` means those exact bytes are already served and no upload is needed.
4. Only for an approved, absent version: run again with the **same inputs** and check **publish**. The environment reviewer checks the verification summary before approving the `publish` job. The job rechecks the digest and registry, uploads the same VSIX, then downloads and hashes the public copy. Keep the run URL with your release evidence.

A different public hash, conflicting identity, expired artifact, or registry error stops the run. If upload was accepted but public verification times out, rerun **verify-only** with the original inputs after registry processing. Do not overwrite a version, rebuild just to obtain the same version, or treat a timeout as proof that nothing was uploaded.
