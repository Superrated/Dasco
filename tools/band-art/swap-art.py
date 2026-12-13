#!/usr/bin/env python3
"""Swap one embedded artwork image in src/shell.html.

The band strips and the layer-sheet icons ship as data URIs on hidden <img>
elements in src/shell.html (ids: bandsrc-<part>, tilesrc-<icon>). This script
replaces one of them with a new .webp file and rebuilds.

    python3 tools/band-art/swap-art.py bandsrc-bass new-bass.webp
    python3 tools/band-art/swap-art.py tilesrc-vox  new-mic.webp

Band strips must be 768x128 (6 frames of 128x128). Icons must be 128x128.
After swapping, run the covering tests:
    python tests/run.py layer_sheet band_batch_b
"""
import base64
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHELL = ROOT / 'src' / 'shell.html'


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    img_id, webp = sys.argv[1], Path(sys.argv[2])
    if not webp.exists():
        sys.exit(f'no such file: {webp}')
    data = base64.b64encode(webp.read_bytes()).decode()
    s = SHELL.read_text()
    pat = re.compile(r'(id="' + re.escape(img_id) + r'" src="data:image/webp;base64,)([^"]+)')
    if not pat.search(s):
        sys.exit(f'id {img_id!r} not found in {SHELL} (see tools/band-art/README.md for the ids)')
    SHELL.write_text(pat.sub(lambda m: m.group(1) + data, s, count=1))
    print(f'{img_id} <- {webp} ({len(webp.read_bytes())} bytes)')
    subprocess.run([sys.executable, 'build.py'], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
