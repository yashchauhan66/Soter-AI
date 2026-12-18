"""Read-only checks for promotion of the audited Lite VSIX to Open VSX."""

import argparse
import hashlib
import io
import json
import re
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree
from zipfile import BadZipFile, ZipFile


PUBLISHER = "soterai"
EXTENSION = "soterai-ide-guard"
TARGET = "universal"
CHANNELS = ("pre-release", "stable")
API = f"https://open-vsx.org/api/{PUBLISHER}/{EXTENSION}/{TARGET}"
XML_NS = {"vsix": "http://schemas.microsoft.com/developer/vsx-schema/2011"}
MAX_VSIX = 16 * 1024 * 1024
MAX_METADATA = 2 * 1024 * 1024


def verify_digest(data, expected):
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected.lower():
        raise ValueError(f"VSIX SHA-256 mismatch: expected {expected}, got {actual}")


def release_version(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", value):
        raise ValueError("Expected a numeric extension version (major.minor.patch)")
    return value


def is_pre_release(channel):
    if channel not in CHANNELS:
        raise ValueError("Unknown release channel")
    return channel == "pre-release"


def inspect_package(path, expected, *, channel="pre-release"):
    preview_channel = is_pre_release(channel)
    if not path.is_file() or path.is_symlink() or path.stat().st_size > MAX_VSIX:
        raise ValueError("Expected one regular Lite VSIX of at most 16 MiB")
    data = path.read_bytes()
    verify_digest(data, expected)
    with ZipFile(io.BytesIO(data)) as archive:
        for entry in ("extension/package.json", "extension.vsixmanifest"):
            if archive.namelist().count(entry) != 1 or archive.getinfo(entry).file_size > MAX_METADATA:
                raise ValueError(f"Invalid or ambiguous package manifest: {entry}")
        manifest = json.loads(archive.read("extension/package.json"))
        xml = ElementTree.fromstring(archive.read("extension.vsixmanifest"))
    version = release_version(manifest["version"])
    identity = {"Publisher": PUBLISHER, "Id": EXTENSION, "Version": version}
    identities = xml.findall("vsix:Metadata/vsix:Identity", XML_NS)
    target_attr = identities[0].get("TargetPlatform") if len(identities) == 1 else None
    target_ok = (target_attr in (None, "universal")) if TARGET == "universal" else (target_attr == TARGET)
    if (manifest.get("publisher"), manifest.get("name")) != (PUBLISHER, EXTENSION) or (
        len(identities) != 1 or not target_ok or any(identities[0].get(key) != value for key, value in identity.items())
    ):
        raise ValueError("Unexpected extension identity, version or target platform")
    properties = xml.findall("vsix:Metadata/vsix:Properties/vsix:Property[@Id='Microsoft.VisualStudio.Code.PreRelease']", XML_NS)
    lite_release = manifest.get("soteraiLiteRelease", {})
    if not isinstance(lite_release, dict):
        raise ValueError("Invalid Lite release metadata")
    if preview_channel:
        if ([prop.get("Value") for prop in properties] != ["true"] or manifest.get("preview") is False
                or lite_release.get("channel", channel) != channel):
            raise ValueError("VSIX is not explicitly marked pre-release")
    else:
        flags = xml.findall("vsix:Metadata/vsix:GalleryFlags", XML_NS)
        if (properties or manifest.get("preview") is not False or lite_release.get("channel") != "stable"
                or any(re.search(r"\bpreview\b", flag.text or "", re.I) for flag in flags)):
            raise ValueError("Expected a stable Lite VSIX without preview markers")
    return version


def read_public(url, limit):
    if not isinstance(url, str) or urlsplit(url).scheme != "https":
        raise ValueError("Expected a public HTTPS registry URL")
    request = Request(url, headers={"User-Agent": "SoterAI-OpenVSX-Release"})
    with urlopen(request, timeout=25) as response:
        if response.status != 200 or urlsplit(response.geturl()).scheme != "https":
            raise ValueError("Unexpected registry response")
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError("Registry response exceeds the release size limit")
        return data


def registry_state(version, expected, wait=False, *, channel="pre-release"):
    preview_channel = is_pre_release(channel)
    url = f"{API}/{release_version(version)}"
    attempts = 24 if wait else 1
    for attempt in range(attempts):
        try:
            metadata = json.loads(read_public(url, MAX_METADATA))
        except HTTPError as error:
            if error.code != 404:
                raise
            if not wait:
                return "absent"
            if attempt + 1 < attempts:
                time.sleep(10)
            continue
        fields = {"namespace": PUBLISHER, "name": EXTENSION, "version": version, "targetPlatform": TARGET}
        if not isinstance(metadata, dict) or any(metadata.get(key) != value for key, value in fields.items()):
            raise ValueError("Registry returned unexpected extension identity, version or target")
        if metadata.get("preRelease") is not preview_channel:
            raise ValueError(f"Registry did not confirm the {channel} channel")
        verify_digest(read_public(metadata["files"]["download"], MAX_VSIX), expected)
        return "published"
    raise ValueError("Upload not yet visible. Run verify-only later; do not retry the upload blindly.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("inspect", "check", "confirm"))
    parser.add_argument("subject", help="VSIX file for inspect; extension version for registry checks")
    parser.add_argument("sha256", help="Reviewed SHA-256 of the VSIX itself")
    parser.add_argument("--channel", choices=CHANNELS, default="pre-release", help="Expected package and registry channel")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-fA-F0-9]{64}", args.sha256):
        parser.exit(1, "Expected a 64-character SHA-256\n")
    try:
        if args.command == "inspect":
            print(inspect_package(Path(args.subject), args.sha256, channel=args.channel))
        else:
            print(registry_state(args.subject, args.sha256, wait=args.command == "confirm", channel=args.channel))
    except (OSError, ValueError, KeyError, TypeError, ElementTree.ParseError, BadZipFile) as error:
        parser.exit(1, f"Open VSX verification failed: {error}\n")
