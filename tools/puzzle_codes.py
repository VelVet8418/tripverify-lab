"""Rebuild local puzzle QR codes from the configured website and browser inputs.

Optional maintainer task. Requires Node.js, segno, numpy and opencv-python-headless.
The reader and ordinary unit tests have no dependency on these packages.
Run from the repository root after changing ORIGIN in tools/build_site.py.
"""
import argparse
from base64 import b64encode
import json
import subprocess

if __package__:
    from . import build_site as site
else:
    import build_site as site


def fragments():
    """Get the exact numeric-only fragments from the same code as the reader."""
    source = """
    const m = require('./docs/assets/arrival.js');
    const out = [];
    for (let w = 0; w <= m.limits.wait; ++w) {
      for (let q = 0; q <= m.limits.queue; ++q) out.push(m.encode(w, q));
      out.push(m.encode(w, null));
    }
    process.stdout.write(JSON.stringify(out));
    """
    raw = subprocess.check_output(["node", "-e", source], cwd=site.DOCS.parent)
    return json.loads(raw)


def make_symbol(url, detector):
    """Require an independent optical decode before distributing a symbol."""
    import cv2
    import numpy as np
    import segno

    for mask in (None, *range(8)):
        qr = segno.make_qr(url, error="m", boost_error=False, mask=mask)
        grid = np.array([list(row) for row in qr.matrix], np.uint8)
        if (len(grid)+8)*7 > 390:
            raise ValueError("URL too long for the QR area. Shorten the path or enlarge the print layout.")
        sample = 255 - np.pad(grid, 4) * 255
        sample = cv2.resize(sample, None, fx=7, fy=7, interpolation=cv2.INTER_NEAREST)
        if detector.detectAndDecode(sample)[0] == url:
            return len(grid), b64encode(np.packbits(grid).tobytes()).decode("ascii")
    raise ValueError(f"No readable QR symbol for {url}")


def render():
    import cv2
    cv2.setNumThreads(1)
    detector = cv2.QRCodeDetector()
    keys = fragments()
    payloads = {}
    for en, locale in ((False, "zh"), (True, "en")):
        prefix = site.absolute(en, site.rain_page.CITY)
        codes = {key: make_symbol(prefix+key, detector) for key in keys}
        header = "/* Precomputed QR symbols for the task parameters only. See SOURCES.md. */\n"
        script = header + "window.RainCodes=" + json.dumps(codes, separators=(",", ":")) + ";\n"
        payloads[site.DOCS/f"assets/rain/codes-{locale}.js"] = script.encode("ascii")
    return payloads, len(keys)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="replace both QR tables after validating all symbols")
    args = parser.parse_args()
    payloads, count = render()
    for path, payload in payloads.items():
        if args.write:
            path.write_bytes(payload)
        elif path.read_bytes() != payload:
            raise SystemExit(f"Check the origin, encoder versions or QR masks for {path.name}")
        print(path.name, count, "symbols", "written" if args.write else "matched")


if __name__ == "__main__":
    main()
