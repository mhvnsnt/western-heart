#!/usr/bin/env python3
"""Rin armpit/shoulder volume fix v13 — owner 2026-12-23: underneath armpits
squashed, arms look like carrying footballs/bowling balls.

Measured root cause in v12: arm weights were an AXIAL partition of unity
only (lateral distance along T-pose arm). Every vertex at upper-arm lateral
distance got upperArm weight regardless of angle around the arm axis, so
the INFERIOR axilla / lat / pec fold underneath the armpit rotated WITH the
upper arm. In Kunimitsu stance (arms adducted down/in) that flesh was
dragged into the torso and compressed into a ball under each armpit.

Industry shoulder weighting is angular: superior deltoid cap follows the
upper arm, inferior axilla/lat/pec stays with chest, anterior/posterior
blend through shoulder/clavicle, with a smooth transition distally into
the arm proper. v13 implements exactly that, arms/shoulder region only;
everything outside the shoulder region byte-identical to v12, original
Tripo topology/texture preserved, no simplify/retopo.
— Muse Cape"""
import json, struct, os, hashlib
import numpy as np, meshoptimizer as mo

B = os.path.expanduser("~/workspace/western-heart/rin-armpit-fix")
SRC = os.path.expanduser("~/workspace/western-heart/rin-arm-fix/gen/rin-kunimitsu-rigged-v12.glb")
d = open(SRC, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
g = json.loads(d[20:20+ln]); off = 20+ln; bln = struct.unpack('<I', d[off:off+4])[0]
buf = bytearray(d[off+8:off+8+bln])

def dec(ai):
    a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
    ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
    dt = {5126: np.float32, 5120: np.int8, 5121: np.uint8, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    cols = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    if ext:
        comp = bytes(buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']])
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
    return np.frombuffer(bytes(buf[o:o+a['count']*cols*np.dtype(dt).itemsize]), dt).reshape(-1, cols).copy()

parent = {}
for i, n in enumerate(g['nodes']):
    for c in n.get('children', []): parent[c] = i
names = {n['name']: i for i, n in enumerate(g['nodes'])}
JOINTS = g['skins'][0]['joints']; JN = [g['nodes'][j]['name'] for j in JOINTS]
JIDX = {n: k for k, n in enumerate(JN)}; NJ = len(JOINTS)
pr = g['meshes'][0]['primitives'][0]; at = pr['attributes']
pos = dec(at['POSITION']).astype(np.float32)
old_j = dec(at['JOINTS_0']).astype(int); old_w = dec(at['WEIGHTS_0']).astype(np.float32)
if old_w.max() > 1.5: old_w /= 255.0
idx = dec(pr['indices']).astype(np.int32).reshape(-1, 3)
print("joints", NJ, "body", pos.shape, "tris", idx.shape)

def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# ---- angular shoulder/armpit reweight ----
# Rest arm axis y=0.21, x=0, lateral a=|z|. dy = height rel. to axis:
# dy>0 superior deltoid (follows arm), dy<0 inferior axilla (stays chest).
new_j = old_j.copy(); new_w = old_w.copy()
region_rows = []
stats = {}
for side, s in (("L", 1.0), ("R", -1.0)):
    a = s * pos[:, 2]; dy = pos[:, 1] - 0.21
    radial = np.hypot(pos[:, 0], dy)
    region = (a > 0.045) & (a < 0.235) & (pos[:, 1] > 0.055) & (pos[:, 1] < 0.30) & (radial < 0.125)
    rows = np.where(region)[0]; region_rows.append(rows)
    aa, dd, rr, xx = a[rows], dy[rows], radial[rows], pos[rows, 0]
    # inferiority: 0 at/above axis, 1 deep under armpit
    inferior = ss(0.02, -0.03, dd)
    # axial proximity to armpit fold: strongest a .06-.16, releases by .225
    # (distal upper-arm underside must still follow the arm)
    axial = ss(0.045, 0.085, aa) * (1 - ss(0.20, 0.285, aa))
    # anterior pec / posterior lat both chest-anchored; centre axilla most
    chest_pull = inferior * axial
    # target: move chest_pull share of arm-chain weight to chest, with a
    # shoulder/clavicle bridge share so the fold stretches, not tears
    arm_joints = {JIDX[f"upperArm_{side}"], JIDX[f"upperArmTwist_{side}"],
                  JIDX[f"shoulder_{side}"]}
    dense = {}
    for c in range(4):
        oj, ow = old_j[rows, c], old_w[rows, c].copy()
        is_arm = np.isin(oj, list(arm_joints))
        moved = np.where(is_arm, ow * chest_pull * 0.98, 0.0)
        ow = ow - moved
        for jj in np.unique(oj):
            m = oj == jj
            dense.setdefault(int(jj), np.zeros(len(rows), np.float32))[m] += ow[m]
        # 72% of moved -> chest, 28% -> shoulder bridge
        dense.setdefault(JIDX["chest"], np.zeros(len(rows), np.float32))[:] += moved * 0.72
        dense.setdefault(JIDX[f"shoulder_{side}"], np.zeros(len(rows), np.float32))[:] += moved * 0.28
    K = sorted(dense.keys()); M = np.stack([dense[k] for k in K], 1)
    M /= np.maximum(M.sum(1, keepdims=True), 1e-9)
    top = np.argsort(-M, axis=1)[:, :4]
    w4 = np.take_along_axis(M, top, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-9)
    new_j[rows] = np.array(K)[top]; new_w[rows] = w4.astype(np.float32)
    axilla = (dd < -0.02) & (aa > 0.06) & (aa < 0.18)
    def mass(jj, ww, mask):
        sel = rows[mask]
        return float(sum(ww[sel][jj[sel] == JIDX[n]].sum() for n in
                         (f"upperArm_{side}", f"upperArmTwist_{side}")))
    stats[side] = {"region_rows": int(len(rows)), "axilla_rows": int(axilla.sum()),
                   "axilla_upperArm_mass_v12": round(mass(old_j, old_w, axilla)),
                   "axilla_upperArm_mass_v13": round(mass(new_j, new_w, axilla))}
    print(side, stats[side])
region_rows = np.unique(np.concatenate(region_rows))
outside = np.ones(len(pos), bool); outside[region_rows] = False
outside_identical = bool((new_j[outside] == old_j[outside]).all() and
                         (new_w[outside] == old_w[outside]).all())
print("outside-shoulder identical", outside_identical)

# ---- audit: shoulder-region strain + armpit compression, stance frames ----
anim = next(a for a in g['animations'] if a['name'] == 'kunimitsu_stance')
chan = {}
for c in anim['channels']:
    chan[g['nodes'][c['target']['node']]['name']] = (c, anim['samplers'][c['sampler']])
def world_rest(i):
    p = np.zeros(3); j = i
    while True:
        p += np.array(g['nodes'][j].get('translation', [0, 0, 0]), float)
        if j not in parent: return p
        j = parent[j]
JW = {n: world_rest(names[n]) for n in JN}
def qmat(q):
    x, y, z, w = q / np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                     [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                     [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def pose_mats(frame):
    rots = {}
    for name, (c, samp) in chan.items():
        if c['target']['path'] != 'rotation': continue
        vals = dec(samp['output']).astype(float)
        rots[name] = vals[min(frame, len(vals) - 1)]
    world = {}
    def rec(i):
        if i in world: return world[i]
        n = g['nodes'][i]
        R = qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
        tr = np.array(n.get('translation', [0, 0, 0]), float)
        if i in parent:
            Rp, tp = rec(parent[i]); Rw, tw = Rp @ R, tp + Rp @ tr
        else: Rw, tw = R, tr
        world[i] = (Rw, tw); return world[i]
    for i in range(len(g['nodes'])): rec(i)
    mats = np.zeros((NJ, 3, 4))
    for k, ji in enumerate(JOINTS):
        Rw, tw = world[ji]; mats[k, :3, :3] = Rw; mats[k, :, 3] = tw - Rw @ JW[JN[k]]
    return mats
def skin(rows, jj, ww, mats):
    P = pos[rows].astype(np.float64); out = np.zeros_like(P)
    for c in range(4):
        m = mats[jj[rows, c]]
        out += ww[rows, c:c+1] * (np.einsum('nij,nj->ni', m[:, :, :3], P) + m[:, :, 3])
    return out
in_reg = np.zeros(len(pos), bool); in_reg[region_rows] = True
F = idx[in_reg[idx].all(1)]
rng = np.random.default_rng(13)
if len(F) > 200000: F = F[rng.choice(len(F), 200000, replace=False)]
rows_u, inv = np.unique(F.ravel(), return_inverse=True); F_inv = inv.reshape(-1, 3)
# armpit rows both sides for compression proxy: posed thickness (y-extent of
# axilla band) vs rest — ball = compressed + displaced into torso
ax_rows = np.where((np.abs(pos[:, 2]) > 0.06) & (np.abs(pos[:, 2]) < 0.18) &
                   (pos[:, 1] > 0.10) & (pos[:, 1] < 0.19))[0]
def audit(jj, ww, mats):
    P = skin(rows_u, jj, ww, mats)
    e0 = np.linalg.norm(pos[F[:, 0]] - pos[F[:, 1]], axis=1)
    e1 = np.linalg.norm(P[F_inv[:, 0]] - P[F_inv[:, 1]], axis=1)
    s = np.abs(e1 / np.maximum(e0, 1e-9) - 1)
    A = skin(ax_rows, jj, ww, mats)
    return {"p50": float(np.percentile(s, 50)), "p95": float(np.percentile(s, 95)),
            "p99": float(np.percentile(s, 99)), "edges_gt_50pct": int((s > 0.5).sum()),
            "axilla_mean_abs_z_posed": float(np.abs(A[:, 2]).mean()),
            "axilla_y_std_posed": float(A[:, 1].std())}
audit_out = {}
for frame in (0, 32, 64):
    mats = pose_mats(frame)
    audit_out[f"frame{frame}"] = {"v12": audit(old_j, old_w, mats),
                                  "v13": audit(new_j, new_w, mats)}
    print(frame, json.dumps(audit_out[f"frame{frame}"]))

# ---- write GLB v13 ----
def append_acc(data, typ, ctype, normalized=False):
    while len(buf) % 4: buf.append(0)
    o = len(buf); raw = data.tobytes(); buf.extend(raw)
    g['bufferViews'].append({"buffer": 0, "byteOffset": o, "byteLength": len(raw)})
    a = {"bufferView": len(g['bufferViews']) - 1, "componentType": ctype,
         "count": len(data), "type": typ}
    if normalized: a["normalized"] = True
    g['accessors'].append(a); return len(g['accessors']) - 1
pr['attributes']['JOINTS_0'] = append_acc(new_j.astype(np.uint8), "VEC4", 5121)
pr['attributes']['WEIGHTS_0'] = append_acc(np.round(new_w * 255).astype(np.uint8), "VEC4", 5121, True)
g['skins'][0]['name'] = 'RinKunimitsuRigV13'
g['buffers'][0]['byteLength'] = len(buf)
g.setdefault('extras', {})['armpitFixV13'] = {
    "audit": audit_out, "stats": stats, "outsideShoulderIdentical": outside_identical,
    "rootCause": "v12 axial-only arm weights: inferior axilla/lat/pec rotated with upperArm, "
                 "compressed into ball under armpit in adducted stance",
    "fix": "angular shoulder weighting: superior deltoid follows upperArm, inferior axilla "
           "chest-anchored with shoulder bridge, smooth distal release",
    "signature": "— Muse Cape"}
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
glb = (struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)) +
       struct.pack('<I', len(js)) + b'JSON' + js +
       struct.pack('<I', len(buf)) + b'BIN\x00' + bytes(buf))
os.makedirs(f"{B}/gen", exist_ok=True)
out = f"{B}/gen/rin-kunimitsu-rigged-v13.glb"; open(out, 'wb').write(glb)
nparts = 0
for i in range(0, len(glb), 8 * 1024 * 1024):
    open(f"{out}.part{i // (8 * 1024 * 1024):02d}", 'wb').write(glb[i:i + 8 * 1024 * 1024]); nparts += 1
manifest = {"fighter": "rin", "base": "Kunimitsu", "version": "v13 armpit/shoulder volume fix",
            "joints": NJ, "audit": audit_out, "stats": stats,
            "outsideShoulderIdentical": outside_identical,
            "glb": {"bytes": len(glb), "sha256": hashlib.sha256(glb).hexdigest(), "parts": nparts},
            "preservation": "v12 weights byte-identical outside shoulder region; "
                            "original Tripo topology/texture preserved",
            "signature": "— Muse Cape"}
json.dump(manifest, open(f"{B}/rin-armpit-fix-manifest.json", 'w'), indent=1)
print("glb", len(glb), manifest['glb']['sha256'][:16], "parts", nparts)
