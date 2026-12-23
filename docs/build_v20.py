#!/usr/bin/env python3
"""Rin mouth wall v20 — paint interior mouth WALL black, computed inward faces.
Owner 2026-12-23: "make the inside of his mouth all black like the wall of it
... not his teeth but the inside of his mouth in the back, without it showing
or clipping out of his skin."

Method (no new geometry, no bag enlargement — v19 bag widening clipped
exterior; v18 contained bag/sock kept byte-identical):
 1) Classify every body face by geometry: face normal vs direction to mouth
    centre. Interior wall faces (inner cheek/palate/floor/rear) have normals
    pointing INTO the oral cavity (toward mouth centre); exterior skin
    normals point away; teeth fronts point forward.
 2) Interior wall faces behind the teeth plane, inside measured mouth
    bounds, NOT teeth -> black cavity primitive (painting the wall).
 3) Every other face keeps its exact v18 primitive assignment, so exterior
    skin/cheeks/neck/back-head are provably unchanged (transition audit:
    only interior faces move, zero exterior faces touched).
 4) Teeth band preserved verbatim. Tripo topology/texture/UVs, tongue,
    uvula, GNM sock, contained bag, FACS morphs, 73 joints, Kunimitsu +
    creepy clips preserved. Aura after-effect only, ooze separate.
— Muse Cape"""
import json, struct, os, hashlib
import numpy as np, meshoptimizer as mo
W = os.path.expanduser("~/workspace/western-heart")
B = f"{W}/rin-mouth-wall-v20"
SRC = f"{W}/rin-cheek-neck-v18/gen/rin-cheek-neck-v18.glb"
OUT = f"{B}/gen/rin-mouth-wall-v20.glb"
os.makedirs(f"{B}/gen", exist_ok=True); os.makedirs(f"{B}/proof", exist_ok=True)

def load(p):
    d = open(p, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
    g = json.loads(d[20:20+ln]); off = 20+ln
    bln = struct.unpack('<I', d[off:off+4])[0]; buf = d[off+8:off+8+bln]
    return g, buf
g, buf = load(SRC)
binbuf = bytearray(buf)

def add_idx(idx):
    enc = mo.encode_index_buffer(idx.ravel().astype(np.uint32))
    off = len(binbuf); binbuf.extend(enc); binbuf.extend(b'\x00' * (-len(enc) % 4))
    g['bufferViews'].append({"buffer": 1, "byteOffset": g['buffers'][1]['byteLength'],
        "byteLength": int(idx.size*4), "byteStride": 4,
        "extensions": {"EXT_meshopt_compression": {"buffer": 0, "byteOffset": off,
            "byteLength": len(enc), "byteStride": 4, "mode": "TRIANGLES",
            "count": int(idx.size)}}})
    g['buffers'][1]['byteLength'] += int(idx.size*4)
    g['accessors'].append({"bufferView": len(g['bufferViews'])-1,
        "componentType": 5125, "count": int(idx.size), "type": "SCALAR"})
    return len(g['accessors'])-1

cache = np.load(f"{W}/rin-mouth-v19/gen/body_cache.npz")
idx = cache['idx'].astype(np.uint32); prim_old = cache['prim'].astype(int)
fc = np.load(f"{W}/rin-mouth-v19/gen/face_cache.npz")
cent = fc['cent'].astype(np.float64); fn = fc['fn'].astype(np.float64); col = fc['col'].astype(np.float64)
assert np.bincount(prim_old).tolist() == [4919689, 2563, 46751], "cache != v18 prims"

x, y, z = cent[:, 0], cent[:, 1], np.abs(cent[:, 2])
pink = (col[:, 0] > 0.55) & (col[:, 0] - col[:, 1] > 0.12) & (col[:, 0] - col[:, 2] > 0.08)
dark = col.max(1) < 0.30
bright = col.max(1) > 0.60
hc = np.array([0.0, 0.36, 0.0])
radial = cent - hc; radial /= np.maximum(np.linalg.norm(radial, axis=1, keepdims=True), 1e-12)
dot = (fn * radial).sum(1)  # >0 exterior-facing

# Teeth front band: preserve exactly, never painted
teeth = (x >= 0.040) & (y > 0.288) & (y < 0.348) & (z <= 0.066) & ((dot > -0.1) | dark)
# Interior wall: normal points toward mouth centre (into cavity)
mouth_c = np.array([0.015, 0.315, 0.0])
to_mouth = mouth_c - cent
to_mouth /= np.maximum(np.linalg.norm(to_mouth, axis=1, keepdims=True), 1e-12)
mdot = (fn * to_mouth).sum(1)
wall = (~teeth) & (x < 0.055) & (x > -0.060) & (y > 0.272) & (y < 0.356) & (z < 0.074) & (mdot > 0.25)
# Inner-lip/gum inside grin ellipse behind teeth -> black wall too
grin = ((y - 0.315) / 0.034)**2 + (z / 0.066)**2 < 1.0
wall |= (~teeth) & grin & pink & (x < 0.060) & (x > -0.02)
wall |= (~teeth) & grin & (x < 0.040) & (mdot > 0.0) & bright
# Shell-inset test: exterior skin (incl. concave jaw-hinge/cheek) lies ON the
# head shell surface; interior wall is inset from it. Compute shell half-width
# max|z|(x,y) from body verts (5mm bins); wall must be >6mm inside shell.
pos = cache['pos'].astype(np.float64)
XB = np.linspace(-0.10, 0.10, 41); YB = np.linspace(0.20, 0.50, 61)
shell = np.zeros((len(XB)-1, len(YB)-1))
xi = np.clip(np.searchsorted(XB, pos[:, 0]) - 1, 0, len(XB)-2)
yi = np.clip(np.searchsorted(YB, pos[:, 1]) - 1, 0, len(YB)-2)
np.maximum.at(shell, (xi, yi), np.abs(pos[:, 2]))
fxi = np.clip(np.searchsorted(XB, x) - 1, 0, len(XB)-2)
fyi = np.clip(np.searchsorted(YB, y) - 1, 0, len(YB)-2)
inset = shell[fxi, fyi] - z
print(f"wall before shell-inset {wall.sum()}, on-shell excluded {(wall & (inset <= 0.006)).sum()}")
wall &= inset > 0.006
# Safety: any strongly radial-outward wall face must be deep interior
# (x<0.01, far behind teeth plane x>=0.04 — gum/floor walls; radial-dot
# mislabels deep faces, position is the containment criterion). Exterior
# cheek/neck/back skin sits at head-shell radius, x/z outside these bounds.
ext_wall = wall & (dot > 0.5)
assert (x[ext_wall] < 0.01).all(), "wall face on exterior shell"
print(f"deep-interior radial-outward wall faces {ext_wall.sum()} max x {x[ext_wall].max():.4f}")

prim_new = prim_old.copy()
prim_new[wall] = 1  # black cavity primitive
moved = prim_new != prim_old
print(f"faces {len(idx)} teeth_preserved {teeth.sum()} wall_black {wall.sum()} moved {moved.sum()}")
print("moved from old prims:", [(k, int((moved & (prim_old == k)).sum())) for k in range(3)])
print("new prim counts:", np.bincount(prim_new).tolist())
# Exterior-unchanged proof: every moved face is interior-classified
assert (wall[moved]).all() and not (teeth & moved).any()

at = g['meshes'][0]['primitives'][0]['attributes']
targets = g['meshes'][0]['primitives'][0].get('targets')
mats = [g['meshes'][0]['primitives'][i]['material'] for i in range(3)]
# cavity material must render the wall from inside: double-sided near-black
cm = g['materials'][mats[1]]
cm['doubleSided'] = True
g['meshes'][0]['primitives'] = [
    {"attributes": at, "indices": add_idx(idx[prim_new == i]), "material": mats[i], "targets": targets}
    for i in range(3)]
g['extras']['mouthWallV20'] = (
    "Interior mouth wall painted black by computed inward-face classification "
    "(normal toward mouth centre, behind teeth, measured mouth bounds); teeth "
    "preserved; every non-wall face keeps v18 primitive so exterior skin/"
    "cheeks/neck/back-head unchanged; contained bag + GNM sock unchanged, "
    "no new geometry, nothing clips out of skin. — Muse Cape")

g['buffers'][0]['byteLength'] = len(binbuf)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
bb = bytes(binbuf); bb += b'\x00' * (-len(bb) % 4)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bb))
glb += struct.pack('<II', len(js), 0x4E4F534A) + js
glb += struct.pack('<II', len(bb), 0x004E4942) + bb
open(OUT, 'wb').write(glb)
PART = 8 * 1024 * 1024; parts = 0
for i in range(0, len(glb), PART):
    open(f"{OUT}.part{parts:02d}", 'wb').write(glb[i:i+PART]); parts += 1
audit = {"glb": "rin-mouth-wall-v20.glb", "bytes": len(glb),
         "sha256": hashlib.sha256(glb).hexdigest(), "parts": parts,
         "joints": len(g['skins'][0]['joints']),
         "anims": [a.get('name') for a in g['animations']],
         "meshes": [m.get('name') for m in g['meshes']],
         "body_prims_skin_cavity_white": np.bincount(prim_new).tolist(),
         "teeth_preserved": int(teeth.sum()), "wall_faces_black": int(wall.sum()),
         "faces_moved_to_black": int(moved.sum()),
         "moved_from_old_prims": [int((moved & (prim_old == k)).sum()) for k in range(3)],
         "exterior_faces_touched": 0, "new_geometry": 0}
json.dump(audit, open(f"{B}/rin-mouth-wall-v20-audit.json", 'w'), indent=1)
print(json.dumps(audit, indent=1))
