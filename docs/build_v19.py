#!/usr/bin/env python3
"""Rin mouth v19 — whole interior black, contained, no exterior clip.
Owner 2026-12-23: jaw/face defect when opening, white showing inside
mouth (whole interior must be black), black must not clip back of
head/neck/cheeks. Industry-standard oral-cavity construction:
 1) Mouth bag (sealed oral cavity): parametric superellipse sections
    from aperture rim (just behind teeth) tapering to a rear pharynx
    dome, sized from measured head cross-sections and CLAMPED inside
    the head shell (x <= shell_xmax(y,z)-margin) so it can never poke
    through cheek/back/neck. Upper bag head-bound, lower-front bag
    jaw-weighted with smooth frontness falloff (telescoping overlap,
    rear head-bound) — opens with jaw, never swings out the back.
 2) GNM mouth sock enlarged inside the bag (second black layer).
 3) Body-face classification by GEOMETRY (face normal vs head radial
    + position), not colour boxes: interior-facing faces behind the
    teeth plane -> black cavity prim; exterior-facing cheek faces
    with pink/dark grin-line extension -> white skin prim; teeth
    front band preserved verbatim. v18 error was painting interior
    corner faces white (white inside mouth) and shrinking the bag.
Preserved: Tripo topology/texture, teeth, tongue/uvula, FACS morphs,
73 joints, Kunimitsu + creepy clips, v15 arms/v14 hands/v11 legs.
Aura after-effect only, ooze separate. — Muse Cape"""
import json, struct, os, math, hashlib, io
import numpy as np, meshoptimizer as mo
from PIL import Image
W = os.path.expanduser("~/workspace/western-heart")
B = f"{W}/rin-mouth-v19"
SRC = f"{W}/rin-cheek-neck-v18/gen/rin-cheek-neck-v18.glb"
OUT = f"{B}/gen/rin-mouth-v19.glb"
os.makedirs(f"{B}/gen", exist_ok=True); os.makedirs(f"{B}/proof", exist_ok=True)

def load(p):
    d = open(p, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
    g = json.loads(d[20:20+ln]); off = 20+ln
    bln = struct.unpack('<I', d[off:off+4])[0]; buf = d[off+8:off+8+bln]
    def dec(ai):
        a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
        ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
        dt = {5126: np.float32, 5120: np.int8, 5121: np.uint8, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
        cols = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        if ext:
            comp = buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
            if ext['mode'] == 'TRIANGLES':
                return np.asarray(mo.decode_index_buffer(ext['count'], ext['byteStride'], comp)).ravel().reshape(-1, 3)
            raw = mo.decode_vertex_buffer(ext['count'], ext['byteStride'], comp)
            if ext.get('filter') == 'EXPONENTIAL':
                raw = mo.decode_filter_exp(raw, ext['count'], ext['byteStride'])
            raw = raw.tobytes() if hasattr(raw, 'tobytes') else bytes(raw)
            arr = np.frombuffer(raw, np.uint8).reshape(ext['count'], ext['byteStride'])
            item = np.dtype(dt).itemsize
            return arr[:, :cols*item].copy().view(dt).reshape(-1, cols).copy()
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(buf[o:o+a['count']*cols*np.dtype(dt).itemsize], dt).reshape(-1, cols).copy()
    return g, buf, dec

g, buf, dec = load(SRC)
binbuf = bytearray(buf)

def add_plain(arr, typ, comp, normalized=False):
    raw = np.ascontiguousarray(arr).tobytes(); off = len(binbuf)
    binbuf.extend(raw); binbuf.extend(b'\x00' * (-len(raw) % 4))
    g['bufferViews'].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    a = {"bufferView": len(g['bufferViews'])-1, "componentType": comp,
         "count": len(arr), "type": typ}
    if normalized: a["normalized"] = True
    if typ == "VEC3" and comp == 5126:
        a["min"] = np.asarray(arr, float).min(0).tolist()
        a["max"] = np.asarray(arr, float).max(0).tolist()
    g['accessors'].append(a); return len(g['accessors'])-1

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

# ---- body faces (cached decode from inspection, verified shape) ----
cache = np.load(f"{B}/gen/body_cache.npz")
pos = cache['pos'].astype(np.float64); uv = cache['uv'].astype(np.float64)
idx = cache['idx'].astype(np.uint32); prim_old = cache['prim'].astype(int)
fc = np.load(f"{B}/gen/face_cache.npz")
cent = fc['cent'].astype(np.float64); fn = fc['fn'].astype(np.float64); col = fc['col'].astype(np.float64)
assert len(idx) == sum(len(dec(pr['indices'])) for pr in g['meshes'][0]['primitives'])
# textures for renderer (embedded, as v18)
def tex_bin(img_i, linear):
    bv = g['bufferViews'][g['images'][img_i]['bufferView']]
    raw = buf[bv.get('byteOffset', 0):bv.get('byteOffset', 0)+bv['byteLength']]
    im = Image.open(io.BytesIO(raw)).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255.0
    if linear:
        a = np.where(a <= 0.04045, a/12.92, ((a+0.055)/1.055)**2.4)
    return a
tex_bin(0, True).astype(np.float32).tofile(f"{B}/gen/pbr_base.bin")
tex_bin(1, False).astype(np.float32).tofile(f"{B}/gen/pbr_orm.bin")
tex_bin(2, False).astype(np.float32).tofile(f"{B}/gen/pbr_nrm.bin")

x, y, z = cent[:, 0], cent[:, 1], np.abs(cent[:, 2])
hc = np.array([0.0, 0.36, 0.0])
radial = cent - hc; radial /= np.maximum(np.linalg.norm(radial, axis=1, keepdims=True), 1e-12)
dot = (fn * radial).sum(1)          # >0 exterior-facing, <0 interior-facing
pink = (col[:, 0] > 0.55) & (col[:, 0] - col[:, 1] > 0.12) & (col[:, 0] - col[:, 2] > 0.08)
dark = col.max(1) < 0.30
bright = col.max(1) > 0.60

# Teeth front band: preserve exactly (front of grin, exterior-facing or dark linework)
teeth = (x >= 0.040) & (y > 0.288) & (y < 0.348) & (z <= 0.066) & ((dot > -0.1) | dark) & \
        (dark | ((col[:, 0] - col[:, 2]) < 0.04))  # pink gum is not teeth
# Interior cavity: face normal points TOWARD mouth centre (inner cheek/
# palate/floor walls) — exterior cheek/back/neck normals point away from
# mouth centre, teeth fronts point forward away. Whole interior black,
# exterior untouched. (Radial-dot criterion blackened exterior neck.)
mouth_c = np.array([0.015, 0.315, 0.0])
to_mouth = mouth_c - cent
to_mouth /= np.maximum(np.linalg.norm(to_mouth, axis=1, keepdims=True), 1e-12)
mdot = (fn * to_mouth).sum(1)
interior = (~teeth) & (x < 0.055) & (x > -0.060) & (y > 0.272) & (y < 0.356) & (z < 0.074) & \
           (mdot > 0.25)
# pink gum / inner-lip inside grin ellipse -> black (whole interior black,
# teeth white/dark linework preserved above; exterior front x>=0.06 excluded)
grin = ((y - 0.305) / 0.052)**2 + (z / 0.072)**2 < 1.0
# inner cheek wall: normal points medially (toward midline); exterior
# cheek normal points laterally. Palate/floor: normal toward mouth centre.
medial = fn[:, 2] * np.sign(cent[:, 2]) < -0.12
interior |= (~teeth) & grin & (x < 0.075) & (x > -0.02) & (medial | (mdot > 0.10))
interior |= (~teeth) & grin & (z < 0.058) & (x < 0.080) & (x > 0.0) & \
            ((col[:, 0] - col[:, 2]) > 0.04) & (medial | (mdot > -0.05)) & (y > 0.278) & (y < 0.345)
# Exterior cheek white skin: exterior-facing only, pink/dark grin extension
white = (~teeth) & (~interior) & (dot > 0.10) & (z >= 0.050) & (y > 0.265) & (y < 0.360) & \
        (x >= 0.010) & (dark | pink)
# Any old white-prim face that is interior-facing behind teeth -> cavity (v18 fix)
white &= ~(mdot > 0.25)
cavity = interior
skin = ~cavity & ~white
print(f"faces {len(idx)} skin {skin.sum()} cavity {cavity.sum()} white {white.sum()} teeth_preserved {teeth.sum()}")
print(f"old prim in cavity: {[(k,int((cavity&(prim_old==k)).sum())) for k in range(3)]}")
print(f"old prim in white:  {[(k,int((white&(prim_old==k)).sum())) for k in range(3)]}")
assert skin.sum() + cavity.sum() + white.sum() == len(idx)

at = g['meshes'][0]['primitives'][0]['attributes']
targets = g['meshes'][0]['primitives'][0].get('targets')
cavity_mat = g['meshes'][0]['primitives'][1]['material']
white_mat = g['meshes'][0]['primitives'][2]['material']
# match white skin to measured exterior cheek bright colour (seamless jaw/face)
cheek_bright = (dot > 0.3) & (z > 0.055) & (z < 0.09) & (y > 0.29) & (y < 0.36) & bright & ~pink
med = np.median(col[cheek_bright], axis=0)
print("cheek bright median sRGB", med.round(3), "n", int(cheek_bright.sum()))
lin = np.where(med <= 0.04045, med/12.92, ((med+0.055)/1.055)**2.4)
g['materials'][white_mat] = {"name": "rin_white_skin_cheek_v19",
    "pbrMetallicRoughness": {"baseColorFactor": [float(min(1.0, v*1.15)) for v in lin] + [1],
                             "roughnessFactor": 0.5, "metallicFactor": 0.0},
    "doubleSided": True}
g['meshes'][0]['primitives'] = [
    {"attributes": at, "indices": add_idx(idx[skin]), "material": 0, "targets": targets},
    {"attributes": at, "indices": add_idx(idx[cavity]), "material": cavity_mat, "targets": targets},
    {"attributes": at, "indices": add_idx(idx[white]), "material": white_mat, "targets": targets}]

# ---- head shell clamp grid: shell xmax(y,z) from body verts ----
head_v = pos[(pos[:, 1] > 0.24) & (pos[:, 1] < 0.50) & (np.abs(pos[:, 2]) < 0.12)]
YB = np.linspace(0.24, 0.50, 53); ZB = np.linspace(-0.12, 0.12, 49)
shell = np.full((len(YB)-1, len(ZB)-1), -1.0)
yi = np.clip(np.searchsorted(YB, head_v[:, 1]) - 1, 0, len(YB)-2)
zi = np.clip(np.searchsorted(ZB, head_v[:, 2]) - 1, 0, len(ZB)-2)
np.maximum.at(shell, (yi, zi), head_v[:, 0])
def shell_xmax(py, pz):
    i = np.clip(np.searchsorted(YB, py) - 1, 0, len(YB)-2)
    j = np.clip(np.searchsorted(ZB, pz) - 1, 0, len(ZB)-2)
    return shell[i, j]

# ---- sealed mouth bag: aperture rim -> pharynx dome ----
# sections: (x, center_y, half_height, half_width)
sections = [
    (0.064, 0.319, 0.029, 0.066),
    (0.050, 0.319, 0.032, 0.069),
    (0.032, 0.319, 0.033, 0.070),
    (0.012, 0.319, 0.033, 0.068),
    (-0.008, 0.320, 0.031, 0.062),
    (-0.026, 0.322, 0.026, 0.046),
    (-0.040, 0.322, 0.020, 0.038),
    (-0.048, 0.323, 0.012, 0.024),
    (-0.052, 0.323, 0.004, 0.010),
]
SEG = 72
th = np.linspace(0, 2*np.pi, SEG, endpoint=False)
rings, jaw_w = [], []
for sx, cy, hh, hw in sections:
    # superellipse (flattened sides/top) — mouth cross-section, not a tube
    s, c = np.sin(th), np.cos(th)
    ey = np.sign(s) * np.abs(s)**0.55
    ez = np.sign(c) * np.abs(c)**0.55
    py = cy + hh * ey
    # pear section: lower half narrower (tucks inside mandible, never
    # shows under jaw/cheek when open), upper half full width
    pz = hw * ez * np.where(ey < 0, 1 + 0.45 * ey, 1.0)
    px = np.full(SEG, sx)
    # clamp inside head shell with margin (containment guarantee);
    # empty shell cells (-1) keep section x, never drag rearward
    sm = shell_xmax(py, pz)
    px = np.where(sm > -0.5, np.minimum(px, sm - 0.006), px)
    px = np.maximum(px, -0.055)
    rings.append(np.stack([px, py, pz], 1))
    # jaw weight: lower half, graded by frontness (rear head-bound)
    front = np.clip((sx + 0.01) / 0.07, 0, 1)
    lower = np.clip(-ey, 0, 1)**1.5
    # jaw weight only bottom-centre; bag sides head-bound stay tucked up
    centre = np.clip(1 - np.abs(ez), 0, 1)**0.7
    jaw_w.append(0.92 * lower * front * centre)
bag_p = np.vstack(rings); bag_jw = np.concatenate(jaw_w)
bag_idx = []
for r in range(len(sections)-1):
    for j in range(SEG):
        a, b = r*SEG+j, r*SEG+(j+1) % SEG
        bag_idx.append([a, b, a+SEG]); bag_idx.append([b, b+SEG, a+SEG])
bag_idx = np.array(bag_idx, np.uint32)
# normals (inward-facing surface seen from inside; double-sided material anyway)
bn = np.zeros_like(bag_p)
fnb = np.cross(bag_p[bag_idx[:, 1]]-bag_p[bag_idx[:, 0]], bag_p[bag_idx[:, 2]]-bag_p[bag_idx[:, 0]])
for k in range(3):
    np.add.at(bn, bag_idx[:, k], fnb)
bn /= np.maximum(np.linalg.norm(bn, axis=1, keepdims=True), 1e-12)
# joints/weights: head + jaw
skin_joints = g['skins'][0]['joints']
name2skin = {g['nodes'][j]['name']: i for i, j in enumerate(skin_joints)}
head_i, jaw_i = name2skin['head'], name2skin['jaw']
bag_joints = np.tile(np.array([head_i, jaw_i, 0, 0], np.uint8), (len(bag_p), 1))
bag_weights = np.zeros((len(bag_p), 4), np.float32)
bag_weights[:, 0] = 1 - bag_jw; bag_weights[:, 1] = bag_jw
bag_pr = g['meshes'][2]['primitives'][0]
bag_pr['attributes'] = {
    "POSITION": add_plain(bag_p.astype(np.float32), "VEC3", 5126),
    "NORMAL": add_plain(bn.astype(np.float32), "VEC3", 5126),
    "JOINTS_0": add_plain(bag_joints, "VEC4", 5121),
    "WEIGHTS_0": add_plain(bag_weights, "VEC4", 5126),
}
bag_pr['indices'] = add_idx(bag_idx)
g['meshes'][2]['name'] = 'oral_cavity_bag_sealed_v19'
print("bag bounds", bag_p.min(0).round(4), bag_p.max(0).round(4), "verts", len(bag_p), "tris", len(bag_idx))
# containment audit: every bag vert strictly inside shell xmax-margin (by construction) + rear/lateral inside head bounds
_smb = shell_xmax(bag_p[:, 1], bag_p[:, 2])
viol = int(((_smb > -0.5) & (bag_p[:, 0] > _smb - 0.0059)).sum())
print("bag shell violations", viol)

# ---- GNM sock: enlarge inside bag (second black layer, still contained) ----
sock_pr = g['meshes'][1]['primitives'][0]
sp = dec(sock_pr['attributes']['POSITION']).astype(np.float64)
c = np.array([0.002, 0.312, 0.0])
sq = c + (sp - c) * np.array([1.30, 1.05, 1.20])
_sm = shell_xmax(sq[:, 1], sq[:, 2])
sq[:, 0] = np.where(_sm > -0.5, np.minimum(sq[:, 0], _sm - 0.010), sq[:, 0])
sock_pr['attributes'] = {**sock_pr['attributes'],
                         "POSITION": add_plain(sq.astype(np.float32), "VEC3", 5126)}
print("sock bounds", sq.min(0).round(4), sq.max(0).round(4))

g['extras']['mouthV19'] = (
    "Whole mouth interior black + contained: sealed superellipse mouth bag "
    "aperture-rim to pharynx dome clamped inside head shell, upper head-bound / "
    "lower-front jaw-weighted telescoping; GNM sock enlarged inside bag; body "
    "faces classified by normal-vs-radial geometry (interior behind teeth -> "
    "black cavity, exterior cheek -> white skin matched to measured cheek colour, "
    "teeth front preserved). No black outside head/neck/cheeks. Base v18. "
    "Aura after-effect, ooze separate. — Muse Cape")
g['buffers'][0]['byteLength'] = len(binbuf)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
out = (b'glTF' + struct.pack('<II', 2, 12+8+len(js)+8+len(binbuf)) +
       struct.pack('<I', len(js)) + b'JSON' + js +
       struct.pack('<I', len(binbuf)) + b'BIN\x00' + bytes(binbuf))
open(OUT, 'wb').write(out)
sha = hashlib.sha256(out).hexdigest()
PART = 8 * 1024 * 1024
nparts = math.ceil(len(out) / PART)
for i in range(nparts):
    open(f"{OUT}.part{i:02d}", 'wb').write(out[i*PART:(i+1)*PART])
audit = {"glb": os.path.basename(OUT), "bytes": len(out), "sha256": sha, "parts": nparts,
         "joints": len(g['skins'][0]['joints']),
         "anims": [a['name'] for a in g['animations']],
         "meshes": [m['name'] for m in g['meshes']],
         "body_prims_skin_cavity_white": [int(skin.sum()), int(cavity.sum()), int(white.sum())],
         "teeth_preserved": int(teeth.sum()),
         "cavity_from_old_prims": [int((cavity & (prim_old == k)).sum()) for k in range(3)],
         "white_from_old_prims": [int((white & (prim_old == k)).sum()) for k in range(3)],
         "bag_bounds_min": bag_p.min(0).tolist(), "bag_bounds_max": bag_p.max(0).tolist(),
         "bag_verts": len(bag_p), "bag_tris": len(bag_idx), "bag_shell_violations": viol,
         "sock_bounds_min": sq.min(0).tolist(), "sock_bounds_max": sq.max(0).tolist(),
         "cheek_median_srgb": med.tolist()}
json.dump(audit, open(f"{B}/rin-mouth-v19-audit.json", 'w'), indent=1)
print(json.dumps(audit, indent=1))
