#!/usr/bin/env python3
"""Rin COMBINED v16 — one model (owner 2026-12-23).
Base: v15 armpit/arm pivot fix (v13 REJECTED armpit weights reverted,
v14 measured hand/finger weights preserved, v12 twist fix, v11 legs).
Combine in:
 - Mouth containment: v10 computed-seal lining was a whole-head-shell
   copy (372k verts, jaw-weighted) -> black phasing out back of head /
   under chin / side of neck. Here: contained open-front oral bag
   (head-bound only, rear x=-0.042 vs rear shell ~-0.058, |z|<=0.070
   tapering, front rim behind teeth), GNM sock shrunk inside mouth,
   tongue/uvula unchanged (already contained), black cavity material
   only on front-interior body faces (cavity11 mask mapped by vertex
   triple; exterior back/cheek/ear faces reverted to skin material).
 - FACS v10 morph targets (AU25/26/27/12/20/10/16/17 + creepy grin)
   ported verbatim (same 2,523,898-vert order, pos maxdiff 0.0) +
   facs_mouth_open/talk/creepy_grin clips (weights + jaw channels;
   lip/cheek joint channels dropped, morphs carry lip stretch).
Preserved: original Tripo topology/texture (no simplify/retopo/flat),
measured aperture + teeth, Kunimitsu stance + creepy_smile +
finger_curl clips, 73 joints. Aura = engine after-effect only (not
baked); ooze = separate goo mesh/clip (not baked).
— Muse Cape"""
import json, struct, os, math, hashlib
import numpy as np, meshoptimizer as mo
W = os.path.expanduser("~/workspace/western-heart")
SRC = f"{W}/rin-armpit-v15/gen/rin-kunimitsu-rigged-v15.glb"
OUT = f"{W}/rin-combined/gen/rin-kunimitsu-combined-v16.glb"
os.makedirs(os.path.dirname(OUT), exist_ok=True)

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
skin = g['skins'][0]['joints']
JN = [g['nodes'][j]['name'] for j in skin]
head_skin = JN.index('head')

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

# ---- body faces: map cavity11 front-interior mask by vertex triple ----
bp = g['meshes'][0]['primitives'][0]; at = bp['attributes']
pos = dec(at['POSITION']).astype(np.float64)
body_idx = dec(bp['indices']).astype(np.uint32)
g10, _, dec10 = load(f"{W}/rin-v6-tripo/gen/rin-tripo-fullres-rigged-v10.glb")
mask = np.fromfile(f"{W}/rin-v6-tripo/gen/cavity.bin", np.uint8)
mask11 = np.fromfile(f"{W}/rin-v6-tripo/gen/cavity11.bin", np.uint8)
recon = np.zeros((len(mask), 3), np.uint32)
recon[mask == 0] = dec10(g10['meshes'][0]['primitives'][0]['indices'])
recon[mask == 1] = dec10(g10['meshes'][0]['primitives'][1]['indices'])
def keys(idx):
    s = np.sort(idx, axis=1)
    return s[:, 0].astype(np.uint64) * (1 << 42) + s[:, 1].astype(np.uint64) * (1 << 21) + s[:, 2]
# vertex ids < 2^21? 2,523,898 > 2,097,152 -> use void view instead
def vkeys(idx):
    s = np.ascontiguousarray(np.sort(idx, axis=1))
    return s.view(np.dtype((np.void, s.dtype.itemsize * 3))).ravel()
rk, bk = vkeys(recon), vkeys(body_idx)
order = np.argsort(rk); pos_in_recon = np.searchsorted(rk[order], bk)
assert (rk[order][pos_in_recon] == bk).all(), "face set mismatch v15 vs v10"
cav0 = mask[order[pos_in_recon]] == 1
_cc = pos[body_idx].mean(1)
cav = (cav0 & (_cc[:,0] >= -0.035) & (np.abs(_cc[:,2]) <= 0.062) & (_cc[:,1] >= 0.255) & (_cc[:,1] <= 0.350)) | (mask11[order[pos_in_recon]] == 1)
cent = pos[body_idx[cav]].mean(1)
print(f"cavity front-interior faces {cav.sum()} centroid x[{cent[:,0].min():.3f},{cent[:,0].max():.3f}] "
      f"y[{cent[:,1].min():.3f},{cent[:,1].max():.3f}] |z|<={np.abs(cent[:,2]).max():.3f}", flush=True)

# ---- contained oral bag (head-bound) + shrunk sock ----
def make_bag(cx, cy, rx, ry, rz):
    xs = np.concatenate([np.linspace(rx, -0.015, 14), np.linspace(-0.022, cx, 10)])
    th = np.linspace(0, 2*np.pi, 64, endpoint=False); rings = []
    for x in xs:
        s = 1.0 if x >= -0.015 else math.sqrt(max(0.02, 1 - ((-0.015-x)/max(0.01, (-0.015-cx)))**2))
        if x > 0.010: s *= 1.0 - 0.22*((x-0.010)/max(0.01, (rx-0.010)))**1.5
        rings.append(np.stack([np.full(64, x), cy + 0.014*(1-s) + ry*s*np.sin(th), rz*s*np.cos(th)], 1))
    v = np.vstack(rings)
    f = np.array([[i*64+j, i*64+(j+1) % 64, i*64+j+64] for i in range(len(xs)-1) for j in range(64)] +
                 [[i*64+(j+1) % 64, i*64+(j+1) % 64+64, i*64+j+64] for i in range(len(xs)-1) for j in range(64)], np.uint32)
    return v, f
bag_v, bag_f = make_bag(-0.033, 0.313, 0.048, 0.032, 0.058)
# taper lower sides inward: jaw-open hinge gap must not reveal bag beside neck
_t = np.clip((bag_v[:,1]-0.275)/0.045, 0, 1)
bag_v[:,2] *= 0.45 + 0.55*_t
bag_v[:,0] = np.where(bag_v[:,1] < 0.295, np.maximum(bag_v[:,0], -0.018), bag_v[:,0])
_fw = np.clip((bag_v[:,0]-0.015)/0.033, 0, 1)  # widen front rim behind teeth only
bag_v[:,2] *= 1 + 0.30*_fw
bag_v[:,1] = 0.313 + (bag_v[:,1]-0.313)*(1 + 0.18*_fw)
n = np.zeros_like(bag_v)
fn = np.cross(bag_v[bag_f[:, 1]]-bag_v[bag_f[:, 0]], bag_v[bag_f[:, 2]]-bag_v[bag_f[:, 0]])
for k in range(3): np.add.at(n, bag_f[:, k], fn)
n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
def jaw_blend(ys):
    t = np.clip((0.315 - ys) / 0.025, 0, 1); t = t*t*(3-2*t) * 0.40
    jj = np.zeros((len(ys), 4), np.uint8); jj[:, 0] = head_skin; jj[:, 1] = JN.index('jaw')
    ww = np.zeros((len(ys), 4), np.uint8)
    ww[:, 1] = np.round(t*255).astype(np.uint8); ww[:, 0] = 255 - ww[:, 1]
    return jj, ww
jj, ww = jaw_blend(bag_v[:, 1])
g['meshes'][2]['name'] = 'oral_cavity_bag_contained_v16'
g['meshes'][2]['primitives'] = [{"attributes": {
    "POSITION": add_plain(bag_v.astype(np.float32), "VEC3", 5126),
    "NORMAL": add_plain(n.astype(np.float32), "VEC3", 5126),
    "JOINTS_0": add_plain(jj, "VEC4", 5121),
    "WEIGHTS_0": add_plain(ww, "VEC4", 5121, True)},
    "indices": add_idx(bag_f), "material": 2}]
sock_pr = g['meshes'][1]['primitives'][0]
sock_pos = dec(sock_pr['attributes']['POSITION']).astype(np.float64)
c = np.array([0.0, 0.312, 0.0])
sock_new = c + (sock_pos - c) * np.array([0.70, 0.85, 0.62]); sock_new[:, 1] += 0.002
_t = np.clip((sock_new[:,1]-0.275)/0.045, 0, 1); sock_new[:,2] *= 0.55 + 0.45*_t
sj, sw = jaw_blend(sock_new[:, 1])
g['meshes'][1]['primitives'] = [{"attributes": {**sock_pr['attributes'],
    "POSITION": add_plain(sock_new.astype(np.float32), "VEC3", 5126),
    "JOINTS_0": add_plain(sj, "VEC4", 5121),
    "WEIGHTS_0": add_plain(sw, "VEC4", 5121, True)},
    "indices": sock_pr['indices'], "material": sock_pr['material']}]
print("bag bounds", bag_v.min(0).round(3), bag_v.max(0).round(3),
      "sock bounds", sock_new.min(0).round(3), sock_new.max(0).round(3), flush=True)

# goo: blend jaw/head weights (was 100% jaw -> strands orbited off chin)
goo_pr = g['meshes'][5]['primitives'][0]
gj = np.zeros((480, 4), np.uint8); gj[:, 0] = JN.index('jaw'); gj[:, 1] = head_skin
gw = np.zeros((480, 4), np.uint8); gw[:, 0] = 166; gw[:, 1] = 89
g['meshes'][5]['primitives'] = [{"attributes": {**goo_pr['attributes'],
    "JOINTS_0": add_plain(gj, "VEC4", 5121),
    "WEIGHTS_0": add_plain(gw, "VEC4", 5121, True)},
    "indices": goo_pr['indices'], "material": goo_pr['material']}]

# ---- FACS morphs ported verbatim (compressed blobs) ----
gf, buff, _ = load(f"{W}/rin-head-attach/gen/rin-head-attach-v17.glb")
targets = []
for t in gf['meshes'][0]['primitives'][0]['targets']:
    a = gf['accessors'][t['POSITION']]; bv = gf['bufferViews'][a['bufferView']]
    ext = bv['extensions']['EXT_meshopt_compression']
    blob = buff[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
    off = len(binbuf); binbuf.extend(blob); binbuf.extend(b'\x00' * (-len(blob) % 4))
    g['bufferViews'].append({"buffer": 1, "byteOffset": g['buffers'][1]['byteLength'],
        "byteLength": bv['byteLength'],
        "extensions": {"EXT_meshopt_compression": {"buffer": 0, "byteOffset": off,
            "byteLength": len(blob), "byteStride": ext['byteStride'],
            "mode": ext['mode'], "count": ext['count']}}})
    g['buffers'][1]['byteLength'] += bv['byteLength']
    na = {"bufferView": len(g['bufferViews'])-1, "componentType": a['componentType'],
          "count": a['count'], "type": a['type']}
    if 'min' in a: na['min'] = a['min']; na['max'] = a['max']
    g['accessors'].append(na)
    targets.append({"POSITION": len(g['accessors'])-1})
target_names = gf['meshes'][0]['extras']['targetNames']
g['meshes'][0]['extras'] = {"targetNames": target_names}
g['meshes'][0]['weights'] = [0.0] * len(targets)

# ---- body split: skin prim + black front-interior cavity prim ----
g['materials'].append({"name": "oral_cavity_black_interior_contained_v16",
    "pbrMetallicRoughness": {"baseColorFactor": [0.003, 0.003, 0.005, 1],
                             "roughnessFactor": 0.3, "metallicFactor": 0.0},
    "doubleSided": True})
g['meshes'][0]['primitives'] = [
    {"attributes": at, "indices": add_idx(body_idx[~cav]), "material": 0, "targets": targets},
    {"attributes": at, "indices": add_idx(body_idx[cav]),
     "material": len(g['materials'])-1, "targets": targets}]

# ---- FACS clips (weights + jaw; lip/cheek joints absent in v15) ----
_, _, decf = load(f"{W}/rin-head-attach/gen/rin-head-attach-v17.glb")
node_by_name = {n['name']: i for i, n in enumerate(g['nodes'])}
for anim in gf['animations']:
    if not anim['name'].startswith('facs_'): continue
    samplers, channels = [], []
    for ch in anim['channels']:
        tname = gf['nodes'][ch['target']['node']]['name']
        if tname not in node_by_name: continue
        s = anim['samplers'][ch['sampler']]
        tin = decf(s['input']).astype(np.float32).ravel()
        out = decf(s['output']).astype(np.float32)
        cols = out.shape[1] if out.ndim > 1 else 1
        typ = {1: 'SCALAR', 3: 'VEC3', 4: 'VEC4'}[cols] if cols != len(targets) else 'SCALAR'
        samplers.append({"input": add_plain(tin.reshape(-1, 1), 'SCALAR', 5126),
                         "output": add_plain(out.reshape(-1, cols), typ, 5126),
                         "interpolation": s.get('interpolation', 'LINEAR')})
        channels.append({"sampler": len(samplers)-1,
                         "target": {"node": node_by_name[tname], "path": ch['target']['path']}})
    g['animations'].append({"name": anim['name'], "samplers": samplers, "channels": channels})
    print("facs clip", anim['name'], len(channels), "channels", flush=True)

g['extras']['combinedV16'] = (
    "ONE combined model: v15 arm/armpit pivot fix (v13 rejected reverted, "
    "v14 hands, v12 twist, v11 legs) + contained black oral bag/sock "
    "(head-bound, nothing outside head shell) + front-interior black "
    "cavity faces + FACS v17 masked morphs (head-attach)/clips + Kunimitsu stance/creepy_smile/"
    "finger_curl. Aura after-effect only, ooze separate mesh/clip, "
    "neither baked. — Muse Cape")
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
         "joints": len(JN), "anims": [a['name'] for a in g['animations']],
         "meshes": [m['name'] for m in g['meshes']],
         "body_prims": [int((~cav).sum()), int(cav.sum())],
         "bag_bounds_min": bag_v.min(0).tolist(), "bag_bounds_max": bag_v.max(0).tolist(),
         "sock_bounds_min": sock_new.min(0).tolist(), "sock_bounds_max": sock_new.max(0).tolist(),
         "cavity_face_centroid_min": cent.min(0).tolist(),
         "cavity_face_centroid_max": cent.max(0).tolist(),
         "facs_targets": target_names}
json.dump(audit, open(f"{W}/rin-combined/rin-combined-v16-audit.json", 'w'), indent=1)
print(json.dumps(audit, indent=1))
