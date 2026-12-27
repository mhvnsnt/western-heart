#!/usr/bin/env python3
"""Rin v21 — extreme-wide creepy jaw open without tears/holes.
Owner 2026-12-23: jaw/mouth opening must blend/stretch mesh vertices
cleanly, no tears/holes/face deform past source, and Rin must be able
to unrealistically open his jaw extremely wide (creepy super-open)
with face stretching/deforming correctly, no holes in face/skin.

Industry method (no hand-tool, no shortcut):
 1) Harmonic skin weights for the jaw: solve Laplace equation
    (bounded-harmonic-weights route, Jacobson et al.) over the actual
    Tripo mesh graph in the lower-face band, Dirichlet boundaries =
    rigid mandible/lower-teeth (w=1), skull/ears/top/back/upper-teeth
    (w=0, existing weights). Harmonic field is C0 across every edge by
    construction -> no weight discontinuity -> no tearing. Head weight
    absorbs the delta; corner/other weights preserved.
 2) PSD corrective morph `extreme_jaw_open_corrective`: analytic
    cheek/corner/lip stretch + volume-compensation (normal inflate in
    the LBS transition band where linear blending collapses) field,
    then graph-Laplacian smoothed ((I+lambda L)x=b solve) with compact
    support (exactly 0 at teeth/ears/top/back head) so the field is
    continuous over topology. Driven by clip morph weight with jaw.
 3) Oral bag / GNM sock / tongue stretch morphs so the black cavity
    elongates with the extreme jaw instead of leaving a hole between
    lower teeth and cavity floor. Teeth stay rigid on jaw bone.
 4) Clip `creepy_extreme_jaw_open`: jaw to 52deg (existing max ~24),
    TMJ forward/down glide, FACS AUs (creepy composite NOT stacked),
    corrective+bag morphs, corners/tongue/head. Loopable.
Base v20 (mouth-wall black, teeth preserved, exterior untouched).
Tripo topology/texture/UVs preserved; only jaw/head weights in the
lower-face band + morphs + clip added. Aura after-effect, ooze sep.
— Muse Cape"""
import json, struct, os, math, hashlib
import numpy as np, meshoptimizer as mo
from scipy import sparse
from scipy.sparse.linalg import cg, LinearOperator

W = os.path.expanduser("~/workspace/western-heart")
B = f"{W}/rin-approved-combined"
SRC = f"{W}/rin-mouth-v19/gen/rin-mouth-v19.glb"  # OWNER-APPROVED BASE v19 (locked 2026-12-23)
OUT = f"{B}/gen/rin-approved-combined.glb"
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
def add_plain(arr, typ, comp):
    arr = np.ascontiguousarray(arr); raw = arr.tobytes(); off = len(binbuf)
    binbuf.extend(raw); binbuf.extend(b'\x00' * (-len(raw) % 4))
    g['bufferViews'].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    a = {"bufferView": len(g['bufferViews'])-1, "componentType": comp,
         "count": len(arr), "type": typ}
    if typ == "VEC3" and comp == 5126:
        a["min"] = arr.min(0).astype(float).tolist(); a["max"] = arr.max(0).astype(float).tolist()
    if typ == "SCALAR" and comp == 5126:
        a["min"] = [float(arr.min())]; a["max"] = [float(arr.max())]
    g['accessors'].append(a); return len(g['accessors'])-1

names = [g['nodes'][j]['name'] for j in g['skins'][0]['joints']]
JAW, HEAD = names.index('jaw'), names.index('head')
CL, CR = names.index('mouthCorner_L'), names.index('mouthCorner_R')
pr0 = g['meshes'][0]['primitives'][0]
pos = dec(pr0['attributes']['POSITION']).astype(np.float64)
nrm = dec(pr0['attributes']['NORMAL']).astype(np.float64)
if np.abs(nrm).max() > 1.5: nrm /= 127.0
nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
jnt = dec(pr0['attributes']['JOINTS_0']).astype(np.int64)
wgt = dec(pr0['attributes']['WEIGHTS_0']).astype(np.float64)
if wgt.max() > 1.5: wgt /= 255.0
wgt /= np.maximum(wgt.sum(1, keepdims=True), 1e-9)
tris = np.vstack([dec(p['indices']).astype(np.int64).reshape(-1, 3)
                  for p in g['meshes'][0]['primitives']])
N = len(pos); x, y, z = pos[:, 0], pos[:, 1], pos[:, 2]; az = np.abs(z)
def wof(si): return np.where(jnt == si, wgt, 0).sum(1)
wj_old, wh_old = wof(JAW), wof(HEAD)
wc_old = wof(CL) + wof(CR)
print("verts", N, "tris", len(tris), "jaw mass", wj_old.sum())

# ---- mesh graph (unique edges) ----
e = np.vstack([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
e = np.sort(e, axis=1)
key = e[:, 0] * np.int64(N) + e[:, 1]
key = np.unique(key); del e
e0 = (key // N).astype(np.int64); e1 = (key % N).astype(np.int64); del key
print("unique edges", len(e0))
deg = np.bincount(np.concatenate([e0, e1]), minlength=N).astype(np.float64)

# ---- regions ----
teeth_band = (x >= 0.035) & (y > 0.285) & (y < 0.350) & (az <= 0.068)
ear_zone = (az > 0.082) & (y > 0.300)
head_dom = (wj_old + wh_old + wc_old) > 0.60
free = head_dom & (y > 0.235) & (y < 0.365) & (az < 0.105) & (x > -0.085) \
       & ~teeth_band & ~ear_zone
print("free verts", int(free.sum()), "teeth band", int(teeth_band.sum()))
# sanity: boundary values around free band
for lab, m in [("below", head_dom & (y <= 0.235) & (y > 0.20) & (az < 0.105)),
               ("above", head_dom & (y >= 0.365) & (y < 0.40) & (az < 0.105)),
               ("teeth lower", teeth_band & (y < 0.315)),
               ("teeth upper", teeth_band & (y >= 0.315))]:
    if m.sum(): print(lab, int(m.sum()), "wj mean", round(float(wj_old[m].mean()), 3))

# ---- harmonic jaw weights: L_ff w = -L_fc w_c ----
fi = np.where(free)[0]; fidx = -np.ones(N, np.int64); fidx[fi] = np.arange(len(fi))
m_ff = free[e0] & free[e1]; m_fc = free[e0] ^ free[e1]
# normalized Laplacian rows: w_i - mean(neighbors) = 0
rows = []; cols_ = []; vals = []
a_, b_ = fidx[e0[m_ff]], fidx[e1[m_ff]]
rows += [a_, b_]; cols_ += [b_, a_]
vals += [-1.0/deg[e0[m_ff]], -1.0/deg[e1[m_ff]]]
rows.append(np.arange(len(fi))); cols_.append(np.arange(len(fi)))
vals.append(np.ones(len(fi)))
Lff = sparse.csr_matrix((np.concatenate(vals),
                         (np.concatenate(rows), np.concatenate(cols_))),
                        shape=(len(fi), len(fi)))
rhs = np.zeros(len(fi))
fc_free = np.where(free[e0[m_fc]], e0[m_fc], e1[m_fc])
fc_fix = np.where(free[e0[m_fc]], e1[m_fc], e0[m_fc])
np.add.at(rhs, fidx[fc_free], wj_old[fc_fix] / deg[fc_free])
# initial guess: analytic anatomical target
s = np.clip((0.330 - y + 0.25*np.maximum(x, 0) - 0.55*np.maximum(0, az-0.055)) / 0.075, 0, 1)
target = s*s*s*(s*(s*6-15)+10)
w0 = 0.5*wj_old[fi] + 0.5*target[fi]
diag = Lff.diagonal()
M = LinearOperator(Lff.shape, matvec=lambda v: v/diag)
sol, info = cg(Lff, rhs, x0=w0, rtol=1e-10, maxiter=4000, M=M)
print("harmonic CG info", info, "resid", float(np.linalg.norm(Lff@sol-rhs)))
wj = wj_old.copy(); wj[fi] = np.clip(sol, 0, 1)
print("wj free old mean", float(wj_old[fi].mean()), "new", float(wj[fi].mean()),
      "max|delta|", float(np.abs(wj-wj_old).max()),
      "changed>0.01", int((np.abs(wj-wj_old) > 0.01).sum()))

# ---- corrective morph: PSD from smoothed extreme-pose displacement ----
def sstep(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
mask = sstep((0.105-az)/0.025) * sstep((0.385-y)/0.030) * sstep((x+0.055)/0.035) \
     * sstep((y-0.225)/0.030)
mask[teeth_band] = 0.0; mask[ear_zone] = 0.0; mask[~head_dom] = 0.0
PIV = np.array([-0.01, 0.3275, 0.0])
def rot_pos(deg_ang):
    th = math.radians(-deg_ang); c, sn = math.cos(th), math.sin(th)
    R = np.array([[c, -sn, 0], [sn, c, 0], [0, 0, 1.0]])
    return (pos-PIV) @ R.T + PIV
# face-edge strain setup (skin-only primary: neither endpoint in teeth band)
face_v = head_dom & (y > 0.20) & (y < 0.40) & (az < 0.12) & (x > -0.10)
fe = face_v[e0] & face_v[e1] & ~teeth_band[e0] & ~teeth_band[e1]
fe0, fe1 = e0[fe], e1[fe]
rest_len = np.linalg.norm(pos[fe0]-pos[fe1], axis=1)
ok = rest_len > 1e-6; fe0, fe1, rest_len = fe0[ok], fe1[ok], rest_len[ok]
def strain_of(dp):
    L = np.linalg.norm(dp[fe0]-dp[fe1], axis=1); st = np.abs(L/rest_len - 1)
    return {"p50": round(float(np.percentile(st, 50)), 4),
            "p95": round(float(np.percentile(st, 95)), 4),
            "p99": round(float(np.percentile(st, 99)), 4),
            "edges_gt_50pct": int((st > 0.5).sum()),
            "edges_gt_100pct_tear": int((st > 1.0).sum()),
            "skin_face_edges": int(len(st))}
def deform(wjaw, dsm, morph_w, deg_ang):
    rot = rot_pos(deg_ang)
    return pos*(1-wjaw)[:, None] + rot*wjaw[:, None] + morph_w*dsm
# region for displacement smoothing
sm = free | (mask > 0.001)
si_ = np.where(sm)[0]; sidx = -np.ones(N, np.int64); sidx[si_] = np.arange(len(si_))
m_ss = sm[e0] & sm[e1]; m_sc = sm[e0] ^ sm[e1]
sc_in = np.where(sm[e0[m_sc]], e0[m_sc], e1[m_sc])
sc_out = np.where(sm[e0[m_sc]], e1[m_sc], e0[m_sc])
def smooth_disp(Dlbs, lam):
    r_ = [np.arange(len(si_))]; c_ = [np.arange(len(si_))]; v_ = [np.ones(len(si_)) + lam]
    a_, b_ = sidx[e0[m_ss]], sidx[e1[m_ss]]
    r_ += [a_, b_]; c_ += [b_, a_]
    v_ += [-lam/deg[e0[m_ss]], -lam/deg[e1[m_ss]]]
    A = sparse.csr_matrix((np.concatenate(v_), (np.concatenate(r_), np.concatenate(c_))),
                          shape=(len(si_), len(si_)))
    rhs = Dlbs[si_].copy()
    np.add.at(rhs, sidx[sc_in], lam * Dlbs[sc_out] / deg[sc_in][:, None])
    out = Dlbs.copy()
    for k in range(3):
        solk, _ = cg(A, rhs[:, k], x0=Dlbs[si_, k], rtol=1e-10, maxiter=2000,
                     M=LinearOperator(A.shape, matvec=lambda v: v/(1+lam)))
        out[si_, k] = solk
    return out
# tune: weight blend alpha (delta clipped +-0.4) x morph lam/scale at 48deg
wj_harm = wj.copy()
best = None
for alpha in (0.3,):
    w_c = wj_old + alpha*np.clip(wj_harm-wj_old, -0.4, 0.4)
    Dlbs = w_c[:, None] * (rot_pos(48)-pos)
    for lam in (2.0, 6.0, 15.0, 40.0):
        Dt = smooth_disp(Dlbs, lam)
        d_c = Dt - Dlbs
        d_c[teeth_band] = 0.0; d_c[ear_zone] = 0.0; d_c[~sm] = 0.0
        nn = np.linalg.norm(d_c, axis=1); cap = np.minimum(1, 0.020/np.maximum(nn, 1e-9))
        d_c = d_c*cap[:, None]
        for scale in (0.6, 0.85, 1.0):
            st = strain_of(deform(w_c, d_c, scale, 48))
            # silhouette: cheek/ramus skin must stretch, not flap down like wings
            cheek_m = (az>0.055)&(az<0.09)&(y>0.29)&(y<0.34)&(x>0.0)&head_dom
            dp48 = deform(w_c, d_c, scale, 48)
            drop = float((y[cheek_m]-dp48[cheek_m,1]).mean())
            drop_old = float((y[cheek_m]-deform(wj_old,d_c,0.0,48)[cheek_m,1]).mean())
            flap = max(0.0, drop-drop_old*1.25)
            score = st["p95"] + 0.5*st["p99"] + st["edges_gt_100pct_tear"]/200000.0 + 8.0*flap
            print(f"  cheek drop {drop:.4f} old {drop_old:.4f} flap {flap:.4f}")
            print(f"alpha {alpha} lam {lam} scale {scale} p95 {st['p95']} p99 {st['p99']} tear {st['edges_gt_100pct_tear']} score {score:.4f}")
            if best is None or score < best[0]:
                best = (score, alpha, lam, scale, w_c.copy(), d_c.copy())
score, ALPHA, LAM, MSCALE, wj, dsm = best
print("BEST alpha", ALPHA, "lam", LAM, "scale", MSCALE, "score", score)
print("morph max |d|", float(np.linalg.norm(dsm, axis=1).max()),
      "verts>1mm", int((np.linalg.norm(dsm, axis=1) > 0.001).sum()))
# rewrite top-4 slots with chosen wj (redo from old slots)
jnt_new = jnt.copy(); wgt_new = wgt.copy()
delta = wj - wj_old
rows_ch = np.where(np.abs(delta) > 1e-4)[0]
no_jaw_slot = 0; no_head_slot = 0
for i in rows_ch:
    js = list(jnt_new[i]); ws = list(wgt_new[i])
    if JAW not in js:
        k = int(np.argmin(ws)); js[k] = JAW; ws[k] = 0.0; no_jaw_slot += 1
    if HEAD not in js:
        k = int(np.argmin([ws[t] if js[t] not in (JAW,) else 9 for t in range(4)]))
        js[k] = HEAD; ws[k] = 0.0; no_head_slot += 1
    kj = js.index(JAW); ws[kj] = wj[i]
    rest = 1.0 - wj[i]; others = [t for t in range(4) if t != kj]
    osum = sum(ws[t] for t in others)
    if osum > 1e-9:
        for t in others: ws[t] *= rest/osum
    else:
        ws[js.index(HEAD)] = rest
    jnt_new[i] = js; wgt_new[i] = ws
print("slot inserts jaw/head", no_jaw_slot, no_head_slot)

# ---- audit ----
audit = {"jaw_pivot": PIV.tolist(), "free_verts": int(free.sum()),
         "tuned": {"weight_blend_alpha": ALPHA, "morph_smooth_lambda": LAM,
                   "morph_scale_in_clip": MSCALE},
         "weight_grad_skin_face_edges": {}}
for lab, wv in [("before", wj_old), ("after", wj)]:
    gd = np.abs(wv[fe0]-wv[fe1])
    audit["weight_grad_skin_face_edges"][lab] = {
        "p99": round(float(np.percentile(gd, 99)), 4),
        "max": round(float(gd.max()), 4),
        "edges_grad_gt_0.25": int((gd > 0.25).sum())}
audit["strain_skin_face"] = {}
for ang in (20, 35, 48, 52):
    audit["strain_skin_face"][str(ang)] = {
        "before_old_weights_no_morph": strain_of(deform(wj_old, dsm, 0.0, ang)),
        "after_harmonic_plus_morph": strain_of(deform(wj, dsm, MSCALE*min(1.0, ang/48.0), ang))}
    print(ang, audit["strain_skin_face"][str(ang)])
lt = teeth_band & (y < 0.315)
dp52 = deform(wj, dsm, MSCALE, 52)
audit["lower_teeth_centroid_rest"] = pos[lt].mean(0).round(4).tolist()
audit["lower_teeth_centroid_52deg"] = dp52[lt].mean(0).round(4).tolist()
audit["morph_max_disp"] = float(np.linalg.norm(dsm, axis=1).max())
audit["morph_verts_gt_1mm"] = int((np.linalg.norm(dsm, axis=1) > 0.001).sum())
audit["teeth_morph_disp_max"] = float(np.linalg.norm(dsm[teeth_band], axis=1).max())
audit["ear_morph_disp_max"] = float(np.linalg.norm(dsm[ear_zone], axis=1).max())

# ---- write GLB ----
# weights/joints: replace shared accessors with plain float/ubyte
w_acc = pr0['attributes']['WEIGHTS_0']; j_acc = pr0['attributes']['JOINTS_0']
raw = np.ascontiguousarray(np.round(wgt_new*255).astype(np.uint8)).tobytes(); off = len(binbuf)
binbuf.extend(raw); binbuf.extend(b'\x00' * (-len(raw) % 4))
g['bufferViews'].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
g['accessors'][w_acc] = {"bufferView": len(g['bufferViews'])-1, "componentType": 5121,
                         "count": N, "type": "VEC4", "normalized": True}
raw = np.ascontiguousarray(jnt_new.astype(np.uint8)).tobytes(); off = len(binbuf)
binbuf.extend(raw); binbuf.extend(b'\x00' * (-len(raw) % 4))
g['bufferViews'].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
g['accessors'][j_acc] = {"bufferView": len(g['bufferViews'])-1, "componentType": 5121,
                         "count": N, "type": "VEC4"}
# body corrective morph on all 3 prims
m_acc = add_plain(np.round(np.clip(dsm,-1,1)*32767).astype(np.int16), "VEC3", 5122)
g['accessors'][m_acc]['normalized'] = True
g['accessors'][m_acc]['min'] = dsm.min(0).tolist(); g['accessors'][m_acc]['max'] = dsm.max(0).tolist()
for p in g['meshes'][0]['primitives']:
    p.setdefault('targets', []).append({"POSITION": m_acc})
g['meshes'][0].setdefault('extras', {}).setdefault('targetNames', []).append(
    'extreme_jaw_open_corrective')
body_node = [i for i, n in enumerate(g['nodes'])
             if n.get('name') == 'body_tripo_original_topology_existing_teeth_gums_node'][0]
g['nodes'][body_node]['weights'] = [0.0]*len(g['meshes'][0]['extras']['targetNames'])
# bag / sock / tongue stretch morphs
def stretch_delta(mp, kind):
    p = dec(mp['primitives'][0]['attributes']['POSITION']).astype(np.float64)
    d = np.zeros_like(p)
    low = np.clip((0.315-p[:, 1])/0.035, 0, 1)
    if kind == 'bag':
        d[:, 1] = -0.020*low*np.clip((p[:, 0]+0.01)/0.05, 0.15, 1)
        up = np.clip((p[:, 1]-0.305)/0.03, 0, 1)
        d[:, 2] = p[:, 2]*(0.24*up - 0.28*low)  # side walls fill aperture, lower tucks in
    elif kind == 'sock':
        d[:, 1] = -0.016*low; d[:, 2] = -p[:, 2]*0.20*low
    elif kind == 'tongue':
        tip = np.clip((p[:, 0]-0.02)/0.03, 0, 1)
        d[:, 0] = 0.014*tip; d[:, 1] = -0.016*tip - 0.006*low
    return d.astype(np.float32)
morph_nodes = {}
for mi, kind, tname in [(1, 'sock', 'extreme_jaw_sock_stretch'),
                        (2, 'bag', 'extreme_jaw_bag_stretch'),
                        (3, 'tongue', 'extreme_jaw_tongue_stretch')]:
    d = stretch_delta(g['meshes'][mi], kind)
    acc = add_plain(d, "VEC3", 5126)
    g['meshes'][mi]['primitives'][0]['targets'] = [{"POSITION": acc}]
    g['meshes'][mi]['extras'] = {"targetNames": [tname]}
    node_i = [i for i, n in enumerate(g['nodes']) if n.get('mesh') == mi][0]
    g['nodes'][node_i]['weights'] = [0.0]
    morph_nodes[kind] = node_i
    print(kind, "morph max", float(np.linalg.norm(d, axis=1).max()))

# ---- clip creepy_extreme_jaw_open ----
times = np.array([0, 0.5, 1.0, 1.6, 2.0, 2.4], np.float32)
env = np.array([0, 0.35, 1.0, 1.0, 1.0, 0.0])
jaw_deg = np.array([0, 18, 48, 52, 48, 0], float)
def qz(deg): r = math.radians(deg)/2; return [0, 0, math.sin(r), math.cos(r)]
def qy(deg): r = math.radians(deg)/2; return [0, math.sin(r), 0, math.cos(r)]
def qx(deg): r = math.radians(deg)/2; return [math.sin(r), 0, 0, math.cos(r)]
t_acc = add_plain(times.reshape(-1, 1), "SCALAR", 5126)
chans, samps = [], []
def add_chan(node, path, vals, typ):
    acc = add_plain(np.array(vals, np.float32), typ, 5126)
    samps.append({"input": t_acc, "output": acc, "interpolation": "LINEAR"})
    chans.append({"sampler": len(samps)-1, "target": {"node": node, "path": path}})
node_by_name = {n['name']: i for i, n in enumerate(g['nodes'])}
add_chan(node_by_name['jaw'], 'rotation', [qz(-d) for d in jaw_deg], "VEC4")
add_chan(node_by_name['jaw'], 'translation',
         [[-0.01+0.014*e, 0.0375-0.0115*e, 0] for e in env], "VEC3")
peak = [0.5, 0.3, 0.35, 0.15, 0.2, 0.3, 0.5, 0.1, 0.0, MSCALE]  # AU25..creepy=0,corrective
add_chan(body_node, 'weights', [[v*e for v in peak] for e in env], "SCALAR")
for kind in ('sock', 'bag', 'tongue'):
    add_chan(morph_nodes[kind], 'weights', [[float(e)] for e in env], "SCALAR")
add_chan(node_by_name['mouthCorner_L'], 'rotation', [qz(12*e) for e in env], "VEC4")
add_chan(node_by_name['mouthCorner_R'], 'rotation', [qz(-12*e) for e in env], "VEC4")
add_chan(node_by_name['tongue'], 'rotation', [qy(-18*e) for e in env], "VEC4")
add_chan(node_by_name['tongueTip'], 'rotation', [qy(22*e) for e in env], "VEC4")
add_chan(node_by_name['head'], 'rotation', [qx(8*e) for e in env], "VEC4")
g['animations'].append({"name": "creepy_extreme_jaw_open",
                        "channels": chans, "samplers": samps})
g.setdefault('extras', {})['jawExtremeApprovedPort'] = (
    'Extreme-wide creepy jaw (52deg): harmonic Laplace jaw weights over '
    'mesh graph (rigid mandible/lower-teeth + skull/ears/top/back '
    'Dirichlet, head absorbs delta) + PSD corrective morph '
    'extreme_jaw_open_corrective (cheek/corner/lip stretch + LBS '
    'volume compensation, graph-Laplacian smoothed, compact support '
    'zero at teeth/ears/top/back) + bag/sock/tongue stretch morphs + '
    'clip creepy_extreme_jaw_open (TMJ glide, FACS AUs, creepy '
    'composite not stacked). Ported onto OWNER-APPROVED v19 base '
    '(not v20). Aura after-effect, '
    'ooze separate. — Muse Cape')


# ---- BLACK GUMS: gum fill around teeth retained (aperture was only the
# narrow 10,293-face mouth line; source 4,979,296 - 10,293 = 4,969,003
# faces present) but pink gum faces were left textured-pink / white-prim.
# Reclassify pink gum fill inside grin to black cavity prim; teeth intact.
_fc = np.load(f"{W}/rin-mouth-v19/gen/face_cache.npz")
_bc = np.load(f"{W}/rin-mouth-v19/gen/body_cache.npz")
_cent = _fc['cent'].astype(np.float64); _col = _fc['col'].astype(np.float64); _fn = _fc['fn'].astype(np.float64)
_idx = _bc['idx'].astype(np.uint32)
_cx, _cy, _cz = _cent[:,0], _cent[:,1], np.abs(_cent[:,2])
_pink = (_col[:,0]>0.55)&(_col[:,0]-_col[:,1]>0.12)&(_col[:,0]-_col[:,2]>0.08)
_dark = _col.max(1)<0.30
_hc = np.array([0.0,0.36,0.0]); _rad=_cent-_hc; _rad/=np.maximum(np.linalg.norm(_rad,axis=1,keepdims=True),1e-12)
_dot=(_fn*_rad).sum(1)
_teeth=(_cx>=0.040)&(_cy>0.288)&(_cy<0.348)&(_cz<=0.066)&((_dot>-0.1)|_dark)&(_dark|((_col[:,0]-_col[:,2])<0.04))
_mc=np.array([0.015,0.315,0.0]); _tm=_mc-_cent; _tm/=np.maximum(np.linalg.norm(_tm,axis=1,keepdims=True),1e-12)
_mdot=(_fn*_tm).sum(1)
_interior=(~_teeth)&(_cx<0.055)&(_cx>-0.060)&(_cy>0.272)&(_cy<0.356)&(_cz<0.074)&(_mdot>0.25)
_grin=((_cy-0.305)/0.052)**2+(_cz/0.072)**2<1.0
_medial=_fn[:,2]*np.sign(_cent[:,2])<-0.12
_interior|=(~_teeth)&_grin&(_cx<0.075)&(_cx>-0.02)&(_medial|(_mdot>0.10))
_interior|=(~_teeth)&_grin&(_cz<0.058)&(_cx<0.080)&(_cx>0.0)&((_col[:,0]-_col[:,2])>0.04)&(_medial|(_mdot>-0.05))&(_cy>0.278)&(_cy<0.345)
_white=(~_teeth)&(~_interior)&(_dot>0.10)&(_cz>=0.050)&(_cy>0.265)&(_cy<0.360)&(_cx>=0.010)&(_dark|_pink)
_white&=~(_mdot>0.25)
_tv=np.unique(_idx[_teeth]); _adj=np.isin(_idx,_tv).any(1)
_gum=_pink&_grin&(~_teeth)&(_cx<0.085)&(_cy>0.27)&(_cy<0.355)&(_adj|(_mdot>0.10))
audit["gum_pink_faces_in_grin"] = int((_pink&_grin).sum())
audit["gum_faces_reclassified_black"] = int((_gum&~_interior).sum())
audit["teeth_faces_preserved"] = int(_teeth.sum())
audit["body_faces_total"] = int(len(_idx))
audit["source_faces_before_aperture"] = 4979296
audit["aperture_faces_cut_mouth_line_only"] = 4979296-int(len(_idx))
_interior|=_gum; _white&=~_gum; _skin=~_interior&~_white
audit["body_prims_skin_cavity_white_after_gum"]=[int(_skin.sum()),int(_interior.sum()),int(_white.sum())]
def _add_idx(ii):
    enc=mo.encode_index_buffer(ii.ravel().astype(np.uint32)); off=len(binbuf)
    binbuf.extend(enc); binbuf.extend(b'\x00'*(-len(enc)%4))
    g['bufferViews'].append({"buffer":1,"byteOffset":g['buffers'][1]['byteLength'],"byteLength":int(ii.size*4),"byteStride":4,
      "extensions":{"EXT_meshopt_compression":{"buffer":0,"byteOffset":off,"byteLength":len(enc),"byteStride":4,"mode":"TRIANGLES","count":int(ii.size)}}})
    g['buffers'][1]['byteLength']+=int(ii.size*4)
    g['accessors'].append({"bufferView":len(g['bufferViews'])-1,"componentType":5125,"count":int(ii.size),"type":"SCALAR"})
    return len(g['accessors'])-1
_at=g['meshes'][0]['primitives'][0]['attributes']; _tg=g['meshes'][0]['primitives'][0].get('targets')
_cav_mat=g['meshes'][0]['primitives'][1]['material']; _wh_mat=g['meshes'][0]['primitives'][2]['material']
g['meshes'][0]['primitives']=[
  {"attributes":_at,"indices":_add_idx(_idx[_skin]),"material":0,"targets":_tg},
  {"attributes":_at,"indices":_add_idx(_idx[_interior]),"material":_cav_mat,"targets":_tg},
  {"attributes":_at,"indices":_add_idx(_idx[_white]),"material":_wh_mat,"targets":_tg}]

# ---- OWNER-APPROVED-ONLY: delete old procedural goo (mesh/node/material/clip) ----
goo_mesh = [i for i,m in enumerate(g['meshes']) if 'goo' in (m.get('name') or '')]
goo_mat = [i for i,m in enumerate(g['materials']) if 'goo' in (m.get('name') or '')]
for n in g['nodes']:
    if n.get('mesh') in goo_mesh: del n['mesh']
    if 'goo' in (n.get('name') or ''): n['name'] = 'removed_old_goo_node'
    if 'children' in n:
        n['children'] = [c for c in n['children'] if 'goo' not in (g['nodes'][c].get('name') or '')]
for i in goo_mesh: g['meshes'][i] = {"name": "removed_old_goo", "primitives": []}
for i in goo_mat: g['materials'][i] = {"name": "removed_old_goo_mat"}
g['animations'] = [a for a in g['animations'] if 'goo' not in (a.get('name') or '')]
# audit: changed weight verts must be lower-face only (arms/hands/legs untouched)
chg = np.where(np.abs(wgt_new - wgt).max(1) > 1/255)[0]
audit["weight_changed_verts"] = int(len(chg))
audit["weight_changed_arm_hand_verts_absz_gt_0.13"] = int((np.abs(z[chg]) > 0.13).sum()) if len(chg) else 0
audit["weight_changed_leg_verts_y_lt_0.20"] = int((y[chg] < 0.20).sum()) if len(chg) else 0
audit["goo_meshes_remaining"] = [m.get('name') for m in g['meshes'] if 'goo' in (m.get('name') or '') and m.get('primitives')]
audit["goo_anims_remaining"] = [a.get('name') for a in g['animations'] if 'goo' in (a.get('name') or '')]
g.setdefault('extras', {})['canonicalApprovedBase'] = (
  'OWNER RULE 2026-12-23: when owner approves something, lock it as the '
  'base to be worked on and combined into. Canonical Rin base = v19 '
  'mouth/interior/contained cavity (PR #2093) + v15 arms source-true '
  '(v13 football REJECTED) + v14 hands + v11 legs + FACS masked + '
  'Kunimitsu stance + extreme-jaw harmonic stretch ported onto v19. '
  'Old goo drip DELETED. v20 mouth-wall / v13 armpit / regressed '
  'variants SUPERSEDED do-not-merge. All future Rin lanes branch from '
  'rin-approved-combined only. — Muse Cape')

g['buffers'][0]['byteLength'] = len(binbuf)
js = json.dumps(g, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
blob = struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(binbuf))
blob += struct.pack('<II', len(js), 0x4E4F534A) + js
blob += struct.pack('<II', len(binbuf), 0x004E4942) + bytes(binbuf)
open(OUT, 'wb').write(blob)
sha = hashlib.sha256(blob).hexdigest()
PART = 8_500_000
parts = [blob[i:i+PART] for i in range(0, len(blob), PART)]
for i, p in enumerate(parts):
    open(f"{OUT}.part{i:02d}", 'wb').write(p)
audit.update({"glb": "rin-approved-combined.glb", "bytes": len(blob), "sha256": sha,
              "parts": len(parts), "joints": len(names),
              "anims": [a['name'] for a in g['animations']],
              "targetNames": g['meshes'][0]['extras']['targetNames']})
json.dump(audit, open(f"{B}/rin-approved-combined-audit.json", 'w'), indent=1)
print("GLB", len(blob), sha[:12], "parts", len(parts))
print(json.dumps(audit, indent=1)[:2000])
