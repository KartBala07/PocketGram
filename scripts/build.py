#!/usr/bin/env python3
"""Validate and package PocketGram as a reproducible Chrome extension ZIP."""
import json
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"


def fail(msg):
    print("FAIL:", msg)
    sys.exit(1)


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text())
    version = manifest["version"]

    # Every file the manifest names must exist.
    refs = []
    for size, rel in manifest.get("icons", {}).items():
        refs.append(rel)
    action = manifest.get("action", {})
    if action.get("default_popup"):
        refs.append(action["default_popup"])
    for size, rel in action.get("default_icon", {}).items():
        refs.append(rel)
    for cs in manifest.get("content_scripts", []):
        refs.extend(cs.get("js", []))
        refs.extend(cs.get("css", []))
    for ref in refs:
        if not (ROOT / ref).exists():
            fail(f"manifest references missing file: {ref}")

    # Syntax-check every bundled script.
    for js in sorted({*refs}):
        if js.endswith(".js"):
            r = subprocess.run(["node", "--check", str(ROOT / js)], capture_output=True, text=True)
            if r.returncode:
                fail(f"node --check {js}\n{r.stderr}")

    files = ["manifest.json", "README.md", "RESEARCH.md", "LICENSE"]
    for pattern in ("src/*.js", "src/*.css", "popup/*", "icons/*.png"):
        files.extend(str(p.relative_to(ROOT)) for p in sorted(ROOT.glob(pattern)))
    files = sorted(set(files))

    DIST.mkdir(exist_ok=True)
    out = DIST / f"PocketGram-{version}.zip"
    epoch = (2026, 1, 1, 0, 0, 0)  # fixed: reproducible bytes
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for rel in files:
            data = (ROOT / rel).read_bytes()
            info = zipfile.ZipInfo(rel, date_time=epoch)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zf.writestr(info, data)

    print(f"wrote {out} ({out.stat().st_size:,} bytes, {len(files)} files)")
    print("manifest:", manifest["name"], version)


if __name__ == "__main__":
    main()
