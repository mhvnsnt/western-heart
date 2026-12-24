#!/usr/bin/env python3
"""Bake ooze collision from any character GLB (reusable pipeline).

Owner decision 2026-12-23: ooze is NOT baked into models. This tool
measures a model and writes collision assets the runtime ooze-system
attaches to it: whole-body skin SDF grid + surface shell points
(teeth/armor/skin) for CCD projection. Model file is read-only.

Usage: bake-sdf.py model.glb out-prefix [--voxel 0.0125] [--shell-y lo hi]
Outputs: <prefix>-skin-sdf.json/.bin, <prefix>-shell.json
Industry route: FLIP/Niagara-style collision volume + shell CCD,
as proven on Rin (PR #2075/#2083/#2113). — Muse Cape
"""
import argparse, json, struct, sys
import numpy as np

def glb_positions(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'glTF', 'not GLB'
    ln = struct.unpack('<I', d[12:16])[0]
    gltf = json.loads(d[20:20+ln])
    off = 20 + ln
    bln = struct.unpack('<I', d[off:off+4])[0]
    buf = d[off+8:off+8+bln]
    pts = []
    for mesh in gltf.get('meshes', []):
        for prim in mesh['primitives']:
            acc = gltf['accessors'][prim['attributes']['POSITION']]
            bv = gltf['bufferViews'][acc['bufferView']]
            start = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
            n = acc['count']
            arr = np.frombuffer(buf, dtype='<f4', count=n*3, offset=start).reshape(n, 3)
            pts.append(arr.copy())
    return np.concatenate(pts) if pts else np.zeros((0, 3), np.float32)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('glb'); ap.add_argument('prefix')
    ap.add_argument('--voxel', type=float, default=0.0125)
    ap.add_argument('--shell-y', type=float, nargs=2, default=None)
    a = ap.parse_args()
    pts = glb_positions(a.glb)
    lo, hi = pts.min(0), pts.max(0)
    dims = np.maximum(1, np.ceil((hi - lo) / a.voxel).astype(int) + 1)
    # unsigned distance to nearest surface point per voxel (chunked)
    grid = np.stack(np.meshgrid(*[lo[i] + np.arange(dims[i]) * a.voxel
                                   for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    sample = pts[::max(1, len(pts) // 200000)]
    dist = np.empty(len(grid), np.float32)
    for i in range(0, len(grid), 20000):
        d = ((grid[i:i+20000, None, :] - sample[None]) ** 2).sum(-1)
        dist[i:i+20000] = np.sqrt(d.min(1))
    dist.tofile(a.prefix + '-skin-sdf.bin')
    meta = dict(source=a.glb, verts=int(len(pts)), voxel=a.voxel,
                lo=lo.tolist(), hi=hi.tolist(), dims=dims.tolist(),
                bakedIntoModel=False)
    json.dump(meta, open(a.prefix + '-skin-sdf.json', 'w'), indent=1)
    shell = pts if a.shell_y is None else pts[(pts[:, 1] >= a.shell_y[0]) & (pts[:, 1] <= a.shell_y[1])]
    shell = shell[::max(1, len(shell) // 50000)]
    json.dump(dict(points=shell.round(5).tolist(), count=int(len(shell))),
              open(a.prefix + '-shell.json', 'w'))
    print(json.dumps(meta))

if __name__ == '__main__':
    main()
# — Muse Cape
