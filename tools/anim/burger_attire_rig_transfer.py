#!/usr/bin/env python3
"""Rig Burger attires 2-7 by weight transfer from attire 1 (2026-12-23).

Attires 2-7 shipped as unrigged statues (0 skins): selecting one
could not animate. They are the same body at the same proportions
as attire 1's raw model (measured: ~1.0M verts, height span
0.978-0.982 vs attire1 raw 0.957, arm span along Z), and attire 1
model-rigged.glb is that raw model uniformly scaled x1.827 to
1.75 m with the template skeleton. So each attire is scaled to the
same 1.75 m, given attire 1's nodes/skin/animation verbatim, and
its JOINTS_0/WEIGHTS_0 are transferred from the nearest attire-1
vertex in normalized body space. Runtime rig-frame alignment +
defective-weight reweight (game/js/rig-frame-fix.js,
skin-reweight.js) then apply exactly as they do to attire 1.

Usage: burger_attire_rig_transfer.py <donor.glb> <donor-dump-dir> <in.glb> <in-dump-dir> <out.glb>
Dumps come from burger_attire_extract.mjs (vendored three.js
MeshoptDecoder; the GLBs are EXT_meshopt_compression, so plain
accessor reads are compressed bytes, not geometry).
"""
import json
import struct
import sys

import numpy as np
from scipy.spatial import cKDTree

COMP = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def load(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'glTF'
    ln = struct.unpack('<I', d[12:16])[0]
    js = json.loads(d[20:20 + ln])
    off = 20 + ln
    bln = struct.unpack('<I', d[off:off + 4])[0]
    bin_ = d[off + 8:off + 8 + bln]
    return js, bin_


def accessor(js, bin_, idx):
    a = js['accessors'][idx]
    bv = js['bufferViews'][a['bufferView']]
    dt = np.dtype(COMP[a['componentType']])
    n = a['count'] * NCOMP[a['type']]
    arr = np.frombuffer(bin_, dtype=dt, count=n,
                        offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0))
    if bv.get('byteStride') and bv['byteStride'] != dt.itemsize * NCOMP[a['type']]:
        arr = np.lib.stride_tricks.as_strided(
            np.frombuffer(bin_, dtype=np.uint8, offset=bv.get('byteOffset', 0)),
            shape=(a['count'], NCOMP[a['type']]),
            strides=(bv['byteStride'], dt.itemsize)).view(dt).reshape(a['count'], -1)
    return arr.reshape(a['count'], NCOMP[a['type']]).copy(), a


def dump_arr(dump_dir, name, dtype, cols):
    return np.fromfile(f'{dump_dir}/{name}.bin', dtype=dtype).reshape(-1, cols)


def main():
    donor_path, donor_dump, in_path, in_dump, out_path = sys.argv[1:6]
    dj, dbin = load(donor_path)
    ij, ibin = load(in_path)
    iprim = ij['meshes'][0]['primitives'][0]
    dpos = dump_arr(donor_dump, 'position', np.float32, 3)
    djoints = dump_arr(donor_dump, 'joints', np.uint16, 4)
    dweights = dump_arr(donor_dump, 'weights', np.float32, 4)
    ipos = dump_arr(in_dump, 'position', np.float32, 3)
    inorm = dump_arr(in_dump, 'normal', np.int8, 3).astype(np.float32) / 127.0
    ja = {'componentType': 5123}
    wa = {}

    # Fit: uniform scale to donor height, centred on donor x/z centre,
    # feet on donor floor.
    dmin, dmax = dpos.min(0), dpos.max(0)
    imin, imax = ipos.min(0), ipos.max(0)
    scale = (dmax[1] - dmin[1]) / (imax[1] - imin[1])
    pos = (ipos - (imin + imax) / 2) * scale
    pos[:, 0] += (dmin[0] + dmax[0]) / 2
    pos[:, 2] += (dmin[2] + dmax[2]) / 2
    pos[:, 1] += (dmin[1] + dmax[1]) / 2
    print(f'scale {scale:.4f} donor bbox {dmin}..{dmax} fitted {pos.min(0)}..{pos.max(0)}')

    # Nearest-vertex weight transfer in normalized body space.
    def norm(p):
        c = (p.min(0) + p.max(0)) / 2
        s = (p.max(0) - p.min(0))
        return (p - c) / s
    tree = cKDTree(norm(dpos.astype(np.float64)))
    dist, nn = tree.query(norm(pos.astype(np.float64)), workers=1)
    print(f'nn dist mean {dist.mean():.5f} p99 {np.percentile(dist, 99):.5f} max {dist.max():.5f}')
    joints = djoints[nn]
    weights = dweights[nn]

    # Rebuild GLB: input binary verbatim + appended rig accessors;
    # nodes/skin/animations copied from donor (node indices in the
    # donor skin/animation refer to donor nodes, copied whole).
    bin_ = bytearray(ibin)
    def append(arr, comp_type, typ, normalized=False, minmax=False):
        while len(bin_) % 4:
            bin_.append(0)
        off = len(bin_)
        bin_.extend(arr.tobytes())
        ij['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.nbytes})
        acc = {'bufferView': len(ij['bufferViews']) - 1, 'componentType': comp_type,
               'count': len(arr), 'type': typ}
        if normalized:
            acc['normalized'] = True
        if minmax:
            acc['min'] = arr.min(0).tolist()
            acc['max'] = arr.max(0).tolist()
        ij['accessors'].append(acc)
        return len(ij['accessors']) - 1

    # Donor inverse-bind matrices accessor must come along.
    ibm = dump_arr(donor_dump, 'ibm', np.float32, 16)
    ibm_idx = append(ibm.astype(np.float32), 5126, 'MAT4')
    # Replace position/normal with fitted ones (new accessors; the
    # originals stay in the binary, unreferenced, nothing deleted).
    iprim['attributes']['POSITION'] = append(pos.astype(np.float32), 5126, 'VEC3', minmax=True)
    iprim['attributes']['NORMAL'] = append(inorm.astype(np.float32), 5126, 'VEC3')
    iprim['attributes']['JOINTS_0'] = append(
        joints.astype(np.uint8 if ja['componentType'] == 5121 else np.uint16),
        ja['componentType'], 'VEC4')
    iprim['attributes']['WEIGHTS_0'] = append(
        weights.astype(np.float32), 5126, 'VEC4',
        normalized=bool(wa.get('normalized')))

    ij['nodes'] = dj['nodes']
    ij['skins'] = [dict(dj['skins'][0], inverseBindMatrices=ibm_idx)]
    ij['animations'] = dj.get('animations', [])
    # Donor animation samplers reference donor accessors; copy those
    # accessors' data too and remap.
    # Animation sampler data from the donor dump (track order ==
    # channel order in three.js GLTFLoader; sampler i pairs with
    # channel i in these exports, verified by count).
    meta = json.load(open(f'{donor_dump}/meta.json'))
    for anim in ij['animations']:
        tracks = meta['animations'][0]['tracks']
        assert len(tracks) == len(anim['channels']) == len(anim['samplers']), \
            (len(tracks), len(anim['channels']), len(anim['samplers']))
        for ti, s_ in enumerate(anim['samplers']):
            times = np.fromfile(f'{donor_dump}/anim0_{ti}_times.bin', dtype=np.float32)
            values = np.fromfile(f'{donor_dump}/anim0_{ti}_values.bin', dtype=np.float32)
            cols = len(values) // len(times)
            s_['input'] = append(times.reshape(-1, 1), 5126, 'SCALAR', minmax=True)
            s_['output'] = append(values.reshape(-1, cols), 5126,
                                  {1: 'SCALAR', 3: 'VEC3', 4: 'VEC4'}[cols])
    ij['scenes'] = dj['scenes']
    ij['scene'] = dj.get('scene', 0)
    # Mesh node in donor scene must point at input mesh 0.
    for node in ij['nodes']:
        if 'mesh' in node:
            node['mesh'] = 0
            node['skin'] = 0
    ij['buffers'][0]['byteLength'] = len(bin_)

    js = json.dumps(ij, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    while len(bin_) % 4:
        bin_.append(0)
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(out_path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(js), b'JSON'))
        f.write(js)
        f.write(struct.pack('<I4s', len(bin_), b'BIN\x00'))
        f.write(bin_)
    print(f'wrote {out_path} {total} bytes, verts {len(pos)}, skins {len(ij["skins"])}, nodes {len(ij["nodes"])}')


if __name__ == '__main__':
    main()
