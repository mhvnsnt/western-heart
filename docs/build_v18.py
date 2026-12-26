#!/usr/bin/env python3
"""Rin cheek/neck v18 (owner 2026-12-23): mouth corners/cheeks white skin,
black removed from back of neck behind jaw.
Base: combined v16 (v15 arms, v14 hands, v11 legs, contained cavity,
FACS v17 masked morphs, Kunimitsu stance).
Computed face reclassification (measured, no hand-tool):
 - Interior corner walls: recessed (x<0.038, behind teeth plane),
   |z| 0.040-0.068, y 0.280-0.335, pink-textured -> black cavity prim
   (pink triangles inside grin corners gone; black stays INSIDE mouth).
 - Exterior cheek: |z|>=0.057 (beyond teeth), y 0.270-0.355, x>=0.025,
   dark grin-line or pink texture -> white-skin prim (cheek = white skin).
 - Cavity-prim faces at exterior corner / low-back chin -> white skin.
 - Oral bag + GNM sock shrunk/tapered further inside head shell
   (rear/lower/lateral), so nothing black shows at back neck/behind jaw.
Preserved: Tripo topology/texture elsewhere, teeth, tongue/uvula,
73 joints, clips, morphs. Aura after-effect, ooze separate.
— Muse Cape"""
import json, struct, os, math, hashlib
import numpy as np, meshoptimizer as mo
W = os.path.expanduser("~/workspace/western-heart")
B = f"{W}/rin-cheek-neck-v18"
SRC = f"{W}/rin-combined/gen/rin-kunimitsu-combined-v16.glb"
OUT = f"{B}/gen/rin-cheek-neck-v18.glb"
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

# ---- body face classification ----
bp = g['meshes'][0]['primitives'][0]; at = bp['attributes']
targets = bp.get('targets')
pos = dec(at['POSITION']).astype(np.float64)
uv = dec(at['TEXCOORD_0']).astype(np.float64)
idx0 = dec(g['meshes'][0]['primitives'][0]['indices']).astype(np.uint32).reshape(-1, 3)
idx1 = dec(g['meshes'][0]['primitives'][1]['indices']).astype(np.uint32).reshape(-1, 3)
idx = np.vstack([idx0, idx1])
prim = np.concatenate([np.zeros(len(idx0), int), np.ones(len(idx1), int)])
cent = pos[idx].mean(1)
# embedded Tripo textures from the GLB itself (external bins are shared/mutable)
import io
from PIL import Image
def tex_bin(img_i, linear):
    bv = g['bufferViews'][g['images'][img_i]['bufferView']]
    raw = buf[bv.get('byteOffset', 0):bv.get('byteOffset', 0)+bv['byteLength']]
    im = Image.open(io.BytesIO(raw)).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255.0
    if linear:
        a = np.where(a <= 0.04045, a/12.92, ((a+0.055)/1.055)**2.4)
    return a
base_srgb = tex_bin(0, False)
tex_bin(0, True).astype(np.float32).tofile(f"{B}/gen/pbr_base.bin")
tex_bin(1, False).astype(np.float32).tofile(f"{B}/gen/pbr_orm.bin")
tex_bin(2, False).astype(np.float32).tofile(f"{B}/gen/pbr_nrm.bin")
base = base_srgb
cuv = uv[idx].mean(1)
xi = np.clip((cuv[:, 0] % 1 * 1023).astype(int), 0, 1023)
yi = np.clip((cuv[:, 1] % 1 * 1023).astype(int), 0, 1023)
col = base[yi, xi]
pink = (col[:, 0] > 0.55) & (col[:, 0] - col[:, 1] > 0.12) & (col[:, 0] - col[:, 2] > 0.08)
dark = col.max(1) < 0.30
x, y, z = cent[:, 0], cent[:, 1], np.abs(cent[:, 2])

# pink corner/cheek/jaw skin (exterior + grin-corner walls) -> white skin;
# proof v18a showed blackening these creates black jaw/back-neck patch
interior_corner = pink & (z > 0.042) & (z < 0.075) & (y > 0.260) & (y < 0.350) & (x < 0.060) & (x > -0.02)
exterior_cheek = (z >= 0.057) & (y > 0.270) & (y < 0.355) & (x >= 0.025) & (dark | pink)
cavity_exterior = (prim == 1) & ((z > 0.055) | (x > 0.048) | ((y < 0.275) & (x < 0.020)))

white = exterior_cheek | cavity_exterior | interior_corner
cavity = (prim == 1) & ~white
skin = ~white & ~cavity
print(f"faces total {len(idx)} skin {skin.sum()} cavity {cavity.sum()} white_cheek {white.sum()}")
print(f"pink_corner_cheek->white {int(interior_corner.sum())} "
      f"exterior_cheek->white {int(exterior_cheek.sum())} cavity_exterior->white {int(cavity_exterior.sum())}")
assert skin.sum() + cavity.sum() + white.sum() == len(idx)

g['materials'].append({"name": "rin_white_skin_cheek_v18",
    "pbrMetallicRoughness": {"baseColorFactor": [0.96, 0.94, 0.95, 1],
                             "roughnessFactor": 0.45, "metallicFactor": 0.0},
    "doubleSided": True})
white_mat = len(g['materials']) - 1
cavity_mat = g['meshes'][0]['primitives'][1]['material']
g['meshes'][0]['primitives'] = [
    {"attributes": at, "indices": add_idx(idx[skin]), "material": 0, "targets": targets},
    {"attributes": at, "indices": add_idx(idx[cavity]), "material": cavity_mat, "targets": targets},
    {"attributes": at, "indices": add_idx(idx[white]), "material": white_mat, "targets": targets}]

# ---- bag + sock: pull fully inside head shell (back neck / behind jaw clean) ----
def shrink(mesh_i, center, scale, lower_taper=0.70, rear_pull=0.55):
    pr = g['meshes'][mesh_i]['primitives'][0]
    p = dec(pr['attributes']['POSITION']).astype(np.float64)
    c = np.array(center, float)
    q = c + (p - c) * np.array(scale, float)
    low = np.clip((q[:, 1] - 0.275) / 0.04, 0, 1)          # 0 low -> 1 high
    q[:, 2] *= lower_taper + (1 - lower_taper) * low        # narrow beside neck
    rear = q[:, 0] < 0
    q[rear, 0] *= rear_pull                                  # rear away from back shell
    if mesh_i == 2:  # widen FRONT rim behind teeth to fill grin corners
        fr = np.clip(q[:, 0] / 0.03, 0, 1)                   # (pink inner cheek shell wedge)
        q[:, 2] *= 1 + 0.36 * fr
        q[:, 0] += 0.014 * fr * fr
        q[:, 1] = c[1] + (q[:, 1] - c[1]) * (1 + 0.12 * fr)
    pr['attributes'] = {**pr['attributes'],
                        "POSITION": add_plain(q.astype(np.float32), "VEC3", 5126)}
    print(g['meshes'][mesh_i]['name'], "bounds", q.min(0).round(3), q.max(0).round(3))
    return q

bag_q = shrink(2, [0.012, 0.313, 0.0], [0.78, 0.90, 0.82])
g['meshes'][2]['name'] = 'oral_cavity_bag_contained_v18'
sock_q = shrink(1, [0.005, 0.310, 0.0], [0.85, 0.90, 0.85])

g['extras']['cheekNeckV18'] = (
    "Mouth corners/cheeks white skin (exterior dark/pink grin-line faces "
    "beyond teeth -> white-skin prim; recessed pink interior corner walls "
    "-> black cavity inside mouth only); oral bag + GNM sock shrunk/tapered "
    "inside head shell, no black at back of neck/behind jaw. Base combined "
    "v16. Aura after-effect, ooze separate. — Muse Cape")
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
         "pink_corner_cheek_to_white": int(interior_corner.sum()),
         "exterior_cheek_to_white": int(exterior_cheek.sum()),
         "cavity_exterior_to_white": int(cavity_exterior.sum()),
         "bag_bounds_min": bag_q.min(0).tolist(), "bag_bounds_max": bag_q.max(0).tolist(),
         "sock_bounds_min": sock_q.min(0).tolist(), "sock_bounds_max": sock_q.max(0).tolist()}
json.dump(audit, open(f"{B}/rin-cheek-neck-v18-audit.json", 'w'), indent=1)
print(json.dumps(audit, indent=1))
