#!/usr/bin/env python3
"""Rin arm deformation fix v12 — owner 2026-12-23: legs better, fix arms.

Measured root causes in v11 arms:
 1. Twist helpers double-rotated. upperArmTwist/forearmTwist are CHILDREN of
    upperArm/forearm, so they inherit the full parent bend; v11 then added
    50% of the parent rotation again. Distal arm verts therefore rotated
    ~150% of the shoulder/elbow bend (upperArm 74-82deg, forearm 83/129deg
    in Kunimitsu stance) -> folded/candy-wrapper elbows and forearms.
    Industry twist helpers are driven by the CHILD joint's axial twist
    component only (swing-twist decomposition about the bone axis), never
    by the parent's full bend.
 2. Arm weight transitions were Gaussian segment falloff with a hard axial
    taper (0.15 floor at the child joint): a sharp weight step at elbow/
    wrist and deltoid verts split between chest/shoulder/upperArm by radial
    distance, collapsing the shoulder cap and creasing the elbow.
 3. Finger joints were zero-weight: whole hand+fingers rode hand rigidly,
    stretching at the wrist under the 60deg hand rotation.

Fix (arms only; legs/torso/head/mouth v11 weights byte-preserved outside the
arm region; original Tripo topology/texture preserved):
 - Smooth axial partition-of-unity along each arm chain (chest -> shoulder
   -> upperArm -> forearm -> hand) with smoothstep transitions centred on
   the anatomical joints, radial region mask around the arm axis, blended
   into v11 weights at the region boundary (no seam).
 - Twist distribution kept (distal grading to twist helpers) but helpers now
   driven by 50% of child axial twist only (swing-twist about bone axis).
 - Finger weights: nearest finger chain by rest-pose x-band, axial segments
   thumb/index/middle/ring/pinky 1-3, blended from hand at the knuckles.
 - Arm-region edge-strain audit v11 vs v12 across stance frames.
— Muse Cape"""
import json, struct, os, hashlib, math
import numpy as np, meshoptimizer as mo

B = os.path.expanduser("~/workspace/western-heart/rin-arm-fix")
SRC = os.path.expanduser("~/workspace/western-heart/rin-deform-fix/gen/rin-kunimitsu-rigged-v11.glb")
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
JIDX = {n: k for k, n in enumerate(JN)}
NJ = len(JOINTS); print("joints", NJ)

pr = g['meshes'][0]['primitives'][0]; at = pr['attributes']
pos = dec(at['POSITION']).astype(np.float32)
old_j = dec(at['JOINTS_0']).astype(int); old_w = dec(at['WEIGHTS_0']).astype(np.float32)
if old_w.max() > 1.5: old_w /= 255.0
idx = dec(pr['indices']).astype(np.int32).reshape(-1, 3)
print("body", pos.shape, "tris", idx.shape)

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

# ---------- new arm weights (dense only over arm-region rows) ----------
# rest arm axis: y=0.21, x=0, lateral a=|z|; joints a: shoulder .10,
# upperArm .14, elbow .28, wrist .42, fingertips .53
new_j = old_j.copy(); new_w = old_w.copy()
arm_rows = []
FINGERS = [("thumb", -0.024), ("index", -0.012), ("middle", 0.0), ("ring", 0.012), ("pinky", 0.024)]
for side, s in (("L", 1.0), ("R", -1.0)):
    a = s * pos[:, 2]
    radial = np.hypot(pos[:, 0], pos[:, 1] - 0.21)
    # region: lateral of torso, around arm axis, below head band
    region = (a > 0.075) & (pos[:, 1] > 0.09) & (pos[:, 1] < 0.285) & (radial < 0.105)
    rows = np.where(region)[0]
    arm_rows.append(rows)
    aa = a[rows]; rr = radial[rows]
    # axial partition of unity: cumulative smoothsteps at joint centres
    # chest|shoulder .105, shoulder|upper .14, upper|fore .28, fore|hand .42
    c1 = smoothstep(0.085, 0.125, aa)   # -> shoulder
    c2 = smoothstep(0.115, 0.165, aa)   # -> upperArm (deltoid cap)
    c3 = smoothstep(0.255, 0.305, aa)   # -> forearm (elbow, +-25mm)
    c4 = smoothstep(0.400, 0.440, aa)   # -> hand (wrist)
    w_chest = 1 - c1
    w_sh = c1 * (1 - c2)
    w_up = c2 * (1 - c3)
    w_fo = c3 * (1 - c4)
    w_ha = c4
    # twist grading: distal upper arm / forearm share to twist helpers
    g_up = smoothstep(0.19, 0.28, aa) * 0.5
    g_fo = smoothstep(0.33, 0.42, aa) * 0.5
    cols = {
        "chest": w_chest, f"shoulder_{side}": w_sh,
        f"upperArm_{side}": w_up * (1 - g_up), f"upperArmTwist_{side}": w_up * g_up,
        f"forearm_{side}": w_fo * (1 - g_fo), f"forearmTwist_{side}": w_fo * g_fo,
        f"hand_{side}": w_ha,
    }
    # fingers: a>0.435, nearest x-band chain, axial segments at .455/.483/.511
    fing = aa > 0.435
    if fing.any():
        fx = pos[rows[fing], 0]; fa = aa[fing]
        hand_share = 1 - smoothstep(0.435, 0.460, fa)
        cols[f"hand_{side}"][fing] *= hand_share
        seg = [1 - smoothstep(0.470, 0.496, fa),
               smoothstep(0.470, 0.496, fa) * (1 - smoothstep(0.498, 0.524, fa)),
               smoothstep(0.498, 0.524, fa)]
        for fname, fx0 in FINGERS:
            band = np.exp(-((fx - fx0) ** 2) / (2 * 0.0075 ** 2))
            for si in range(3):
                w = np.zeros(len(rows), np.float32)
                w[fing] = (1 - hand_share) * band * seg[si]
                cols[f"{fname}{si+1}_{side}"] = w
    # region blend: full new weights near axis/lateral, fade to v11 at edge
    blend = smoothstep(0.105, 0.075, rr) * smoothstep(0.075, 0.105, aa)
    blend = np.clip(blend, 0, 1).astype(np.float32)
    # dense union with old top-4 for these rows
    keys = list(cols.keys())
    dense = {}
    for k in keys:
        dense[JIDX[k]] = cols[k] * blend
    for c in range(4):
        oj = old_j[rows, c]; ow = old_w[rows, c] * (1 - blend)
        for jj in np.unique(oj):
            m = oj == jj
            if jj in dense:
                dense[jj][m] += ow[m]
            else:
                v = np.zeros(len(rows), np.float32); v[m] = ow[m]; dense[jj] = v
    K = sorted(dense.keys())
    M = np.stack([dense[k] for k in K], 1)
    M /= np.maximum(M.sum(1, keepdims=True), 1e-9)
    top = np.argsort(-M, axis=1)[:, :4]
    w4 = np.take_along_axis(M, top, 1)
    w4 = w4 / np.maximum(w4.sum(1, keepdims=True), 1e-9)
    new_j[rows] = np.array(K)[top]
    new_w[rows] = w4.astype(np.float32)
    print(side, "arm rows", len(rows), "blend>0.99", int((blend > 0.99).sum()))
arm_rows = np.unique(np.concatenate(arm_rows))
changed = int((np.abs(new_w - old_w).max(1) > 1e-4).sum() + (new_j != old_j).any(1).sum())
print("arm rows total", len(arm_rows))

# ---------- correct twist drive in kunimitsu_stance ----------
def qnorm(q): return q / np.linalg.norm(q, axis=-1, keepdims=True)
def twist_about(q, axis):
    """Swing-twist decomposition: twist component of q about unit axis."""
    q = qnorm(q.astype(float))
    proj = (q[:, :3] @ axis)
    t = np.zeros_like(q); t[:, :3] = np.outer(proj, axis); t[:, 3] = q[:, 3]
    n = np.linalg.norm(t, axis=1)
    bad = n < 1e-8
    t[bad] = [0, 0, 0, 1]; n[bad] = 1
    return t / n[:, None]
def slerp_id(q, f):
    q = qnorm(q.astype(float))
    q = np.where(q[:, 3:4] < 0, -q, q)
    th = np.arccos(np.clip(q[:, 3], -1, 1))
    s = np.sin(th); s = np.where(s < 1e-8, 1, s)
    out = np.empty_like(q)
    out[:, :3] = (np.sin(f * th) / s)[:, None] * q[:, :3]
    out[:, 3] = np.cos(f * th)
    return out

anim = next(a for a in g['animations'] if a['name'] == 'kunimitsu_stance')
chan = {}
for c in anim['channels']:
    chan[g['nodes'][c['target']['node']]['name']] = (c, anim['samplers'][c['sampler']])
twist_report = {}
new_twist_vals = {}
for side, s in (("L", 1.0), ("R", -1.0)):
    axis = np.array([0, 0, s])
    for helper, child in ((f"upperArmTwist_{side}", f"forearm_{side}"),
                          (f"forearmTwist_{side}", f"hand_{side}")):
        child_vals = dec(chan[child][1]['output']).astype(float)
        old_vals = dec(chan[helper][1]['output']).astype(float)
        vals = slerp_id(twist_about(child_vals, axis), 0.5)
        new_twist_vals[helper] = vals
        ang = lambda q: float(np.degrees(2 * np.arccos(np.clip(np.abs(qnorm(q)[:, 3]), 0, 1))).mean())
        twist_report[helper] = {"old_mean_deg": round(ang(old_vals), 1),
                                "new_mean_deg": round(ang(vals), 1),
                                "child": child}
        print(helper, twist_report[helper])

# ---------- arm-region strain audit v11 vs v12 ----------
parent_of = parent
def world_rest(i):
    p = np.zeros(3); j = i
    while True:
        p += np.array(g['nodes'][j].get('translation', [0, 0, 0]), float)
        if j not in parent_of: return p
        j = parent_of[j]
JW = {n: world_rest(names[n]) for n in JN}
def qmat(q):
    x, y, z, w = q / np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                     [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                     [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def pose_mats(frame, twist_mode):
    rots = {}
    for name, (c, samp) in chan.items():
        if c['target']['path'] != 'rotation': continue
        vals = dec(samp['output']).astype(float)
        rots[name] = vals[min(frame, len(vals) - 1)]
    if twist_mode == 'v12':
        for h, vals in new_twist_vals.items():
            rots[h] = vals[min(frame, len(vals) - 1)]
    world = {}
    def rec(i):
        if i in world: return world[i]
        n = g['nodes'][i]
        R = qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
        tr = np.array(n.get('translation', [0, 0, 0]), float)
        if i in parent_of:
            Rp, tp = rec(parent_of[i]); Rw, tw = Rp @ R, tp + Rp @ tr
        else:
            Rw, tw = R, tr
        world[i] = (Rw, tw); return world[i]
    for i in range(len(g['nodes'])): rec(i)
    mats = np.zeros((NJ, 3, 4))
    for k, ji in enumerate(JOINTS):
        Rw, tw = world[ji]
        mats[k, :3, :3] = Rw; mats[k, :, 3] = tw - Rw @ JW[JN[k]]
    return mats
def skin(rows, jj, ww, mats):
    P = pos[rows].astype(np.float64)
    out = np.zeros_like(P)
    for c in range(4):
        m = mats[jj[rows, c]]
        out += ww[rows, c:c+1] * (np.einsum('nij,nj->ni', m[:, :, :3], P) + m[:, :, 3])
    return out
# faces fully inside arm region, sampled
in_arm = np.zeros(len(pos), bool); in_arm[arm_rows] = True
F = idx[in_arm[idx].all(1)]
rng = np.random.default_rng(11)
if len(F) > 200000: F = F[rng.choice(len(F), 200000, replace=False)]
rows_u, inv = np.unique(F.ravel(), return_inverse=True)
F_inv = inv.reshape(-1, 3)
def strain(jj, ww, mats):
    P = skin(rows_u, jj, ww, mats)
    e0 = np.linalg.norm(pos[F[:, 0]] - pos[F[:, 1]], axis=1)
    e1 = np.linalg.norm(P[F_inv[:, 0]] - P[F_inv[:, 1]], axis=1)
    s = np.abs(e1 / np.maximum(e0, 1e-9) - 1)
    return {"p50": float(np.percentile(s, 50)), "p95": float(np.percentile(s, 95)),
            "p99": float(np.percentile(s, 99)), "edges_gt_50pct": int((s > 0.5).sum()),
            "sampled_faces": len(F)}
audit = {}
for frame in (0, 32, 64):
    audit[f"frame{frame}"] = {
        "v11": strain(old_j, old_w, pose_mats(frame, 'v11')),
        "v12": strain(new_j, new_w, pose_mats(frame, 'v12'))}
    print(frame, json.dumps(audit[f"frame{frame}"]))
# legs untouched proof: rows outside arm region identical
outside = np.ones(len(pos), bool); outside[arm_rows] = False
legs_identical = bool((new_j[outside] == old_j[outside]).all() and
                      (new_w[outside] == old_w[outside]).all())
print("outside-arm identical", legs_identical)
mass = {}
for n in JN:
    if any(k in n for k in ("Arm", "forearm", "hand", "shoulder")):
        k = JIDX[n]; mass[n] = int(round(float(new_w[new_j == k].sum()))) if (new_j == k).any() else 0
print("arm mass", mass)
finger_mass = int(round(sum(float(new_w[new_j == JIDX[n]].sum())
    for n in JN if any(f in n for f in ("thumb", "index", "middle", "ring", "pinky"))
    and (new_j == JIDX[n]).any())))
print("finger mass", finger_mass)

# ---------- write GLB v12 ----------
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
for helper, vals in new_twist_vals.items():
    c, samp = chan[helper]
    samp['output'] = append_acc(vals.astype(np.float32), "VEC4", 5126)
g['skins'][0]['name'] = 'RinKunimitsuRigV12'
anim['extras'] = {"source": "T7 Kunimitsu stance.json REAL motion, retarget BAKED to Rin frame v11; "
                  "v12 arm twist helpers driven by child axial twist only (swing-twist, 50%)",
                  "frame": "Rin +X forward, anatomical L/R, hips leg-ratio 0.43 grounded"}
g['buffers'][0]['byteLength'] = len(buf)
g.setdefault('extras', {})['armFixV12'] = {
    "audit": audit, "twistDrive": twist_report, "armRows": int(len(arm_rows)),
    "outsideArmIdentical": legs_identical, "fingerWeightMass": finger_mass,
    "rootCause": "twist helpers double-rotated (inherited parent bend + 50% parent again); "
                 "sharp Gaussian axial weight steps at elbow/wrist; zero-weight fingers",
    "signature": "— Muse Cape"}
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
glb = (struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)) +
       struct.pack('<I', len(js)) + b'JSON' + js +
       struct.pack('<I', len(buf)) + b'BIN\x00' + bytes(buf))
out = f"{B}/gen/rin-kunimitsu-rigged-v12.glb"; open(out, 'wb').write(glb)
nparts = 0
for i in range(0, len(glb), 8 * 1024 * 1024):
    open(f"{out}.part{i // (8 * 1024 * 1024):02d}", 'wb').write(glb[i:i + 8 * 1024 * 1024]); nparts += 1
manifest = {"fighter": "rin", "base": "Kunimitsu", "version": "v12 arm fix",
            "joints": NJ, "audit": audit, "twistDrive": twist_report,
            "armRows": int(len(arm_rows)), "outsideArmIdentical": legs_identical,
            "fingerWeightMass": finger_mass, "armWeightMass": mass,
            "glb": {"bytes": len(glb), "sha256": hashlib.sha256(glb).hexdigest(), "parts": nparts},
            "preservation": "v11 legs/torso/head/mouth weights byte-identical outside arm region; "
                            "original Tripo topology/texture preserved",
            "signature": "— Muse Cape"}
json.dump(manifest, open(f"{B}/rin-arm-fix-manifest.json", 'w'), indent=1)
print("glb", len(glb), manifest['glb']['sha256'][:16], "parts", nparts)
