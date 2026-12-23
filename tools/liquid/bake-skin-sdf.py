#!/usr/bin/env python3
"""Bake whole-topology skin SDF collider from a rigged Tripo GLB.

Industry route (Niagara Fluids / Houdini FLIP collision volumes, SPlisHSPlasH
boundary handling): liquid particles collide against a signed-distance field
of the character mesh, not capsules/spheres, so ooze senses the actual skin
topology everywhere. Grid stores int8 signed distance (clamped band) plus
uint8 dominant skin joint per voxel, so contact can inherit bone velocity
when the fighter animates.

Uses EVERY vertex of the body mesh (2.5M+ Tripo topology, no simplify) as
the surface sample set; sign by exterior flood fill; distance by EDT to surface shell. Game frame matches
the rig build scripts: game = [orig_z, orig_y, orig_x] * scale.

Usage: bake-skin-sdf.py <glb> <scale> <out-prefix> [voxel]
Outputs <out-prefix>.bin (dist int8 then joint uint8) and .json manifest.
— Muse Cape
"""
import json, struct, sys
import numpy as np
import meshoptimizer as mo
from scipy import ndimage

glb, scale, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
voxel = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0125
band = 0.06  # metres of SDF band kept; beyond = free space / deep inside

d = open(glb, 'rb').read()
ln = struct.unpack('<I', d[12:16])[0]
g = json.loads(d[20:20 + ln]); off = 20 + ln
bln = struct.unpack('<I', d[off:off + 4])[0]; buf = d[off + 8:off + 8 + bln]
prim = g['meshes'][0]['primitives'][0]  # body mesh only (not goo/tongue)

def decode(attr):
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

pos = np.frombuffer(decode('POSITION')[0], np.float32).reshape(-1, 3).astype(np.float64)
nrm_raw, na = decode('NORMAL')
nrm = np.frombuffer(nrm_raw, np.int8).reshape(-1, 4)[:, :3].astype(np.float64) / 127.0
# dominant joint per vertex
j_raw, ja = decode('JOINTS_0')
jdt = {5121: np.uint8, 5123: np.uint16}[ja['componentType']]
joints = np.frombuffer(j_raw, jdt).reshape(-1, 4)
w_raw, wa = decode('WEIGHTS_0')
wdt = {5121: (np.uint8, 255.0), 5123: (np.uint16, 65535.0), 5126: (np.float32, 1.0)}[wa['componentType']]
weights = np.frombuffer(w_raw, wdt[0]).reshape(-1, 4).astype(np.float64) / wdt[1]
dom_joint = joints[np.arange(len(pos)), weights.argmax(1)].astype(np.uint8)

# game frame: x=span, y=up, z=front
gp = np.stack([pos[:, 2], pos[:, 1], pos[:, 0]], 1) * scale
gn = np.stack([nrm[:, 2], nrm[:, 1], nrm[:, 0]], 1)
gn /= np.maximum(np.linalg.norm(gn, axis=1, keepdims=True), 1e-9)
print('verts', len(gp), 'bounds', gp.min(0).round(3), gp.max(0).round(3))

pad = band + voxel
lo = gp.min(0) - pad; hi = gp.max(0) + pad
dims = np.ceil((hi - lo) / voxel).astype(int) + 1
print('grid', dims, 'voxels', int(np.prod(dims)))
xs = [lo[a] + np.arange(dims[a]) * voxel for a in range(3)]
grid = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)  # x-major

# Narrow-band voxel SDF: splat EVERY body vertex into the grid (whole
# topology), Euclidean distance transform to the surface shell, sign by
# exterior flood fill. Same construction as FLIP/Niagara collision volumes.
ijk = np.round((gp - lo) / voxel).astype(int)
occ = np.zeros(dims, bool)
occ[ijk[:,0], ijk[:,1], ijk[:,2]] = True
print('surface voxels', int(occ.sum()))
dist_vox, inds = ndimage.distance_transform_edt(~occ, return_indices=True)
dist = dist_vox * voxel
# sign: flood exterior through unoccupied space from the border
lab, _ = ndimage.label(~occ)
border = np.unique(np.concatenate([lab[0].ravel(), lab[-1].ravel(),
    lab[:,0].ravel(), lab[:,-1].ravel(), lab[:,:,0].ravel(), lab[:,:,-1].ravel()]))
exterior = np.isin(lab, border[border > 0])
inside = ~occ & ~exterior
dist = np.where(inside, -dist, dist)
dist[occ] = 0.0
dist = dist.ravel()
# dominant joint: nearest surface voxel's joint (EDT indices), splat first
joint_grid = np.zeros(dims, np.uint8)
joint_grid[ijk[:,0], ijk[:,1], ijk[:,2]] = dom_joint
joint = joint_grid[inds[0], inds[1], inds[2]].ravel()
q = np.clip(np.round(dist / band * 127), -127, 127).astype(np.int8)
open(out + '.bin', 'wb').write(q.tobytes() + joint.tobytes())
joint_names = []
skin = g['skins'][0]
for jn in skin['joints']:
    joint_names.append(g['nodes'][jn].get('name', str(jn)))
manifest = {
    'fighter': out.split('/')[-1].replace('-skin-sdf', ''),
    'sourceGlb': glb.split('/')[-1], 'sourceVerts': int(len(gp)),
    'frame': 'game bind pose: x=span y=up z=front, metres',
    'origin': lo.round(5).tolist(), 'voxel': voxel,
    'dims': dims.tolist(), 'band': band,
    'layout': 'dist int8 (value/127*band metres, +outside) then joint uint8; x-major index=(x*ny+y)*nz+z',
    'joints': joint_names,
    'insideVoxels': int((dist < 0).sum()),
    'nearSkinVoxels': int((np.abs(dist) < 0.01).sum()),
}
json.dump(manifest, open(out + '.json', 'w'), indent=1)
print(json.dumps(manifest)[:400])
print('bin bytes', len(q) * 2)
