#!/usr/bin/env python3
"""Bake fine mouth SDF collider (teeth/tongue/cavity/lips) from Rin GLB.

Whole-body skin SDF is 12.5mm voxels - teeth/tongue detail is below that
grid, so ooze could clip through teeth and tongue. This bakes a second,
fine (4mm game = 2mm model) narrow-band SDF over the mouth ROI only, from
the actual meshes: body mesh verts in the measured grin band = teeth,
GNM tongue mesh = tongue, mouth sock + sealed cavity bag + uvula =
cavity walls, remaining body verts in ROI = lips/skin. Each voxel stores
signed distance (EDT to surface shell, sign by exterior flood fill - the
mouth interior floods through the aperture, so cavity space is free and
teeth/tongue solids are negative) plus a material id from the nearest
surface voxel, so runtime wetting differs per surface: enamel slides,
tongue sticks, cavity walls stick, lips creep. Same construction as
FLIP/Niagara collision volumes and bake-skin-sdf.py. Game frame:
x=span y=up z=front, game = [orig_z, orig_y, orig_x] * scale.
Usage: bake-mouth-sdf.py <glb> <scale> <out-prefix> [voxel]
— Muse Cape
"""
import json, struct, sys
import numpy as np
import meshoptimizer as mo
from scipy import ndimage

glb, scale, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
voxel = float(sys.argv[4]) if len(sys.argv) > 4 else 0.004
band = 0.03
# mouth ROI in game metres (grin x +-0.14, y 0.56-0.70, front z to 0.12)
lo = np.array([-0.22, 0.46, -0.18]); hi = np.array([0.22, 0.78, 0.26])

d = open(glb, 'rb').read()
ln = struct.unpack('<I', d[12:16])[0]
g = json.loads(d[20:20 + ln]); off = 20 + ln
bln = struct.unpack('<I', d[off:off + 4])[0]; buf = d[off + 8:off + 8 + bln]

def decode(prim, attr):
    a = g['accessors'][prim['attributes'][attr]]
    bv = g['bufferViews'][a['bufferView']]
    ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
    if ext:
        raw = mo.decode_vertex_buffer(ext['count'], ext['byteStride'],
              buf[ext['byteOffset']:ext['byteOffset'] + ext['byteLength']])
        if ext.get('filter') == 'EXPONENTIAL':
            raw = mo.decode_filter_exp(raw, ext['count'], ext['byteStride'])
        return raw, a
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return buf[o:o + bv['byteLength']], a

def positions(mesh_idx):
    prim = g['meshes'][mesh_idx]['primitives'][0]
    raw, a = decode(prim, 'POSITION')
    return np.frombuffer(raw, np.float32).reshape(-1, 3).astype(np.float64)

def game(p):  # orig [front, up, span] -> game [span, up, front]
    return np.stack([p[:, 2], p[:, 1], p[:, 0]], 1) * scale

MAT = {'teeth': 0, 'tongue': 1, 'cavity': 2, 'lip': 3}
surfaces = []  # (game points, material id, label)
body = positions(0)
in_roi = np.all((game(body) >= lo) & (game(body) <= hi), 1)
b = body[in_roi]
# measured grin band (rin-teeth-measured.json): front, mouth height, grin width
teeth = (b[:, 0] > 0.015) & (b[:, 1] > 0.282) & (b[:, 1] < 0.350) & (np.abs(b[:, 2]) < 0.078)
surfaces.append((game(b[teeth]), MAT['teeth'], 'teeth(body grin band)'))
surfaces.append((game(b[~teeth]), MAT['lip'], 'lips/skin(body ROI)'))
for mi, m in enumerate(g['meshes']):
    name = m.get('name', '')
    if 'tongue' in name:
        surfaces.append((game(positions(mi)), MAT['tongue'], name))
    elif any(k in name for k in ('mouth_sock', 'oral_cavity', 'uvula')):
        p = game(positions(mi))
        p = p[np.all((p >= lo) & (p <= hi), 1)]
        surfaces.append((p[::2], MAT['cavity'], name))

dims = np.ceil((hi - lo) / voxel).astype(int) + 1
occ = np.zeros(dims, bool)
mat_grid = np.full(dims, 255, np.uint8)
counts = {}
# splat low priority first so teeth/tongue win shared voxels
for pts, mat, label in sorted(surfaces, key=lambda s: -s[1]):
    ijk = np.round((pts - lo) / voxel).astype(int)
    ok = np.all((ijk >= 0) & (ijk < dims), 1)
    ijk = ijk[ok]
    if len(ijk) < 5000:
        # sparse meshes (tongue/sock/uvula: <1k verts) leave shell gaps at
        # 4mm voxels; splat 3x3x3 so flood fill seals their interior
        ijk = np.concatenate([ijk + np.array(o) for o in
            [(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]])
        ijk = ijk[np.all((ijk >= 0) & (ijk < dims), 1)]
    occ[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True
    mat_grid[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = mat
    counts[label] = int(len(ijk))
print('grid', dims, 'surface voxels', int(occ.sum()), counts)

dist_vox, inds = ndimage.distance_transform_edt(~occ, return_indices=True)
dist = dist_vox * voxel
lab, _ = ndimage.label(~occ)
border = np.unique(np.concatenate([lab[0].ravel(), lab[-1].ravel(),
    lab[:, 0].ravel(), lab[:, -1].ravel(), lab[:, :, 0].ravel(), lab[:, :, -1].ravel()]))
exterior = np.isin(lab, border[border > 0])
inside = ~occ & ~exterior
dist = np.where(inside, -dist, dist); dist[occ] = 0.0
mat = mat_grid[inds[0], inds[1], inds[2]]
q = np.clip(np.round(dist.ravel() / band * 127), -127, 127).astype(np.int8)
open(out + '.bin', 'wb').write(q.tobytes() + mat.ravel().tobytes())
manifest = {
    'fighter': 'rin', 'sourceGlb': glb.split('/')[-1],
    'frame': 'game bind pose: x=span y=up z=front, metres',
    'origin': lo.tolist(), 'voxel': voxel, 'dims': dims.tolist(), 'band': band,
    'layout': 'dist int8 (value/127*band, +outside/free) then material uint8; x-major index=(x*ny+y)*nz+z',
    'materials': {v: k for k, v in MAT.items()},
    'surfaceVerts': counts,
    'insideVoxels': int((dist < 0).sum()),
}
json.dump(manifest, open(out + '.json', 'w'), indent=1)
print(json.dumps(manifest)[:500]); print('bin bytes', len(q) * 2)
