import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from zipfile import ZipFile

import openvsx_release as release


class PackageChecks(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.package = Path(workspace.name) / "candidate.vsix"

    def candidate(self, *, target=release.TARGET, channel="true", version="1.2.3", publisher=release.PUBLISHER,
                  manifest_channel="pre-release", preview=True, flags="Public"):
        marker = '' if channel is None else f'<Property Id="Microsoft.VisualStudio.Code.PreRelease" Value="{channel}"/>'
        xml = f'''<PackageManifest xmlns="{release.XML_NS['vsix']}"><Metadata>
            <Identity Publisher="{release.PUBLISHER}" Id="{release.EXTENSION}" Version="{version}" TargetPlatform="{target}"/>
            <GalleryFlags>{flags}</GalleryFlags><Properties>{marker}</Properties>
            </Metadata></PackageManifest>'''
        manifest = {"name": release.EXTENSION, "publisher": publisher, "version": "1.2.3", "preview": preview,
                    "soteraiLiteRelease": {"channel": manifest_channel}}
        with ZipFile(self.package, "w") as archive:
            archive.writestr("extension.vsixmanifest", xml)
            archive.writestr("extension/package.json", json.dumps(manifest))
        return hashlib.sha256(self.package.read_bytes()).hexdigest()

    def test_prebuilt_identity_and_digest(self):
        self.assertEqual(release.inspect_package(self.package, self.candidate().upper()), "1.2.3")
        with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
            release.inspect_package(self.package, "0" * 64)

    def test_other_identities_targets_and_channels_are_refused(self):
        for change in ({"publisher": "other"}, {"target": "universal"}, {"version": "1.2.4"}, {"channel": "false"}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                release.inspect_package(self.package, self.candidate(**change))

    def test_stable_and_preview_are_not_interchangeable(self):
        stable = {"channel": None, "manifest_channel": "stable", "preview": False}
        self.assertEqual(release.inspect_package(self.package, self.candidate(**stable), channel="stable"), "1.2.3")
        with self.assertRaises(ValueError):
            release.inspect_package(self.package, self.candidate(**stable))
        for change in ({"channel": "true"}, {"channel": "false"}, {"preview": True}, {"flags": "Public Preview"},
                       {"manifest_channel": "pre-release"}, {"target": "universal"}, {"publisher": "other"}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                release.inspect_package(self.package, self.candidate(**(stable | change)), channel="stable")

    def test_audited_stable_131(self):
        package = Path(__file__).resolve().parents[1] / "output/soterai-1.3.1-stable/soterai-ide-guard-1.3.1-win32-x64.vsix"
        digest = "969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467"
        self.assertEqual(release.inspect_package(package, digest, channel="stable"), "1.3.1")
        with self.assertRaises(ValueError):
            release.inspect_package(package, digest, channel="pre-release")
        with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
            release.inspect_package(package, "0" * 64, channel="stable")


class RegistryChecks(unittest.TestCase):
    url = f"{release.API}/1.2.3"
    download = f"{url}/file/approved.vsix"
    artifact = b"reviewed VSIX bytes"
    digest = hashlib.sha256(artifact).hexdigest()
    metadata = {"namespace": release.PUBLISHER, "name": release.EXTENSION, "version": "1.2.3",
                "targetPlatform": release.TARGET, "preRelease": True, "files": {"download": download}}

    def status_error(self, status):
        return HTTPError(self.url, status, str(status), {}, None)

    def test_only_metadata_404_is_available_for_upload(self):
        with patch.object(release, "read_public", side_effect=self.status_error(404)) as fetch:
            self.assertEqual(release.registry_state("1.2.3", self.digest), "absent")
            fetch.assert_called_once_with(self.url, release.MAX_METADATA)
        for status in (403, 429, 503):
            with self.subTest(status=status), patch.object(release, "read_public", side_effect=self.status_error(status)), self.assertRaises(HTTPError):
                release.registry_state("1.2.3", self.digest)

    def test_confirm_waits_then_hashes_public_file(self):
        responses = [self.status_error(404), json.dumps(self.metadata).encode(), self.artifact]
        with patch.object(release, "read_public", side_effect=responses) as fetch, patch.object(release.time, "sleep") as delay:
            self.assertEqual(release.registry_state("1.2.3", self.digest, wait=True), "published")
            delay.assert_called_once()
            self.assertEqual(fetch.call_args.args, (self.download, release.MAX_VSIX))

    def test_public_hash_identity_and_channel_must_match(self):
        for change, content in (({}, b"different"), ({"targetPlatform": "universal"}, self.artifact), ({"preRelease": False}, self.artifact)):
            payload = json.dumps(self.metadata | change).encode()
            with self.subTest(change=change), patch.object(release, "read_public", side_effect=[payload, content]), self.assertRaises(ValueError):
                release.registry_state("1.2.3", self.digest)

    def test_confirm_stable_requires_the_public_stable_bytes(self):
        stable = self.metadata | {"preRelease": False}
        with patch.object(release, "read_public", side_effect=[json.dumps(stable).encode(), self.artifact]):
            self.assertEqual(release.registry_state("1.2.3", self.digest, wait=True, channel="stable"), "published")
        with patch.object(release, "read_public", side_effect=[json.dumps(stable).encode(), b"different"]), self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
            release.registry_state("1.2.3", self.digest, channel="stable")

    def test_registry_channel_fails_closed(self):
        for channel, wrong_flag in (("stable", True), ("pre-release", False), ("stable", None), ("pre-release", None), ("stable", "false")):
            metadata = self.metadata | {"preRelease": wrong_flag}
            if wrong_flag is None:
                del metadata["preRelease"]
            with self.subTest(channel=channel, flag=wrong_flag), patch.object(release, "read_public", return_value=json.dumps(metadata).encode()) as fetch, self.assertRaises(ValueError):
                release.registry_state("1.2.3", self.digest, channel=channel)
            fetch.assert_called_once_with(self.url, release.MAX_METADATA)

    def test_download_404_is_not_an_available_version(self):
        with patch.object(release, "read_public", side_effect=[json.dumps(self.metadata).encode(), self.status_error(404)]), self.assertRaises(HTTPError):
            release.registry_state("1.2.3", self.digest)

    def test_confirm_does_not_report_success_on_timeout(self):
        with patch.object(release, "read_public", side_effect=self.status_error(404)), patch.object(release.time, "sleep"), self.assertRaisesRegex(ValueError, "not yet visible"):
            release.registry_state("1.2.3", self.digest, wait=True)


if __name__ == "__main__":
    unittest.main()
