#!/usr/bin/env python3
"""reencode_jpegs.py — memory-batched pre-step for fit_cdn_budget.py.

Re-encodes JPEG images >= --min-mb at --jpeg-q (full chroma 4:4:4),
keeping the re-encode only when smaller. Same rule as
fit_cdn_budget.py --jpeg-reencode-min, but in its own process so the
4096^2 float64 error arrays of the main script don't spike past this
VM's 6 GB while other lanes run. PIL-only: peak is one uint8 image
plus one float32 error pass (~250 MB), never the whole GLB as float64.

Usage: python3 reencode_jpegs.py --in IN.glb --out OUT.glb [--jpeg-q 85] [--min-mb 1.0]
"""
import argparse
import io
import json
import struct
import sys

import numpy as np
from PIL import Image


def read_glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    js = json.loads(b[20:20 + n])
    off = 20 + n
    blen = struct.unpack_from('<I', b, off)[0]
    return js, b[off + 8: off + 8 + blen]


def write_glb(path, js, views):
    blob = bytearray()
    for bv, data in zip(js['bufferViews'], views):
        blob += b'\0' * (-len(blob) % 4)
        bv['byteOffset'] = len(blob)
        bv['byteLength'] = len(data)
        bv['buffer'] = 0
        blob += data
    blob += b'\0' * (-len(blob) % 4)
    js['buffers'] = [{'byteLength': len(blob)}]
    jb = json.dumps(js, separators=(',', ':')).encode()
    jb += b' ' * (-len(jb) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(blob)))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A) + jb)
        f.write(struct.pack('<II', len(blob), 0x004E4942) + bytes(blob))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--in', dest='inp', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--jpeg-q', type=int, default=85)
    ap.add_argument('--min-mb', type=float, default=1.0)
    a = ap.parse_args()
    js, blob = read_glb(a.inp)
    views = [blob[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']] for bv in js['bufferViews']]
    for ii, im in enumerate(js.get('images', [])):
        if 'bufferView' not in im or im.get('mimeType') != 'image/jpeg':
            continue
        data = views[im['bufferView']]
        if len(data) < a.min_mb * 1e6:
            continue
        img = Image.open(io.BytesIO(data)).convert('RGB')
        buf = io.BytesIO()
        img.save(buf, 'JPEG', quality=a.jpeg_q, subsampling=0, optimize=True)
        jpg = buf.getvalue()
        if len(jpg) >= len(data):
            print(f"image {ii}: {len(data)} -> {len(jpg)} NOT smaller, kept original")
            continue
        # mean abs channel error, float32, one image at a time.
        A = np.asarray(img).astype(np.float32)
        B = np.asarray(Image.open(io.BytesIO(jpg)).convert('RGB')).astype(np.float32)
        err = float(np.abs(A - B).mean())
        del A, B
        print(f"image {ii}: {len(data)} -> {len(jpg)} B, channel_err_mean {err:.3f}")
        views[im['bufferView']] = jpg
    write_glb(a.out, js, views)
    print(f"wrote {a.out}")


if __name__ == '__main__':
    main()
