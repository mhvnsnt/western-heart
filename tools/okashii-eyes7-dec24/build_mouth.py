# Okashii eyes7 mouth rebuild (industry method, no slab patching):
# - Skin mouth morphs: weld-unified deltas (duplicate verts move together),
#   Laplacian-smoothed corrective fields + PBD edge-stretch limiting in the
#   mouth band (aperture opens by jaw/lower-lip travel, upper lip translates
#   as a coherent band instead of stretching sparse Tripo triangles).
# - GNM_LIP_UPPER slab REMOVED (UNUSED): replaced by GNM_LIP_ROLL, a proper
#   upper+lower lip-loop strip with inner roll cross-section following the
#   measured lip line, exact source texture projected from skin underneath,
#   morphs sampled from the corrected skin fields, lower roll Jaw-weighted.
# - Teeth arch reseated/rescaled: crowns extended to full height, recentered,
#   upper front recessed behind the lip line, lower teeth in front of tongue,
#   tongue/sock recessed. Eyelids/colors/blink baked: untouched.
# Signed: Muse Fringe
import sys, json, struct, hashlib, copy
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/src')
from acc2 import *
import numpy as np
from scipy.spatial import cKDTree
from scipy import sparse

SRC = '/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/okashii-eyes6.glb'
OUT = '/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/okashii-eyes7.glb'
j, b = load(SRC); j = copy.deepcopy(j); buf = bytearray(b)
nodes = {n['name']: n for n in j['nodes'] if 'mesh' in n}
def prim_of(name): return j['meshes'][nodes[name]['mesh']]['primitives'][0]
def pos_of(name): return acc2(j, b, prim_of(name)['attributes']['POSITION'])
def patch_acc(ai, arr, dtype=np.float32):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv or bv['byteStride'] == arr.shape[1] * np.dtype(dtype).itemsize
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    data = np.ascontiguousarray(arr, dtype=dtype).tobytes()
    assert len(data) == a['count'] * arr.shape[1] * np.dtype(dtype).itemsize, (len(data), a['count'])
    buf[off:off+len(data)] = data
    if 'min' in a: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
def normals(p, tri):
    fn = np.cross(p[tri[:,1]]-p[tri[:,0]], p[tri[:,2]]-p[tri[:,0]])
    vn = np.zeros_like(p)
    for k in range(3): np.add.at(vn, tri[:,k], fn)
    return vn / np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
def sstep(a, bb, x):
    t = np.clip((x-a)/(bb-a), 0, 1); return t*t*(3-2*t)
report = {}
def append_acc(arr, comp, typ, normalized=False):
    data = np.ascontiguousarray(arr).tobytes()
    while len(buf) % 4: buf.append(0)
    off = len(buf); buf.extend(data)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data)})
    acc = {'bufferView': len(j['bufferViews'])-1, 'componentType': comp, 'count': len(arr), 'type': typ}
    if normalized: acc['normalized'] = True
    if typ == 'VEC3' and comp == 5126:
        acc['min'] = arr.min(0).astype(float).tolist(); acc['max'] = arr.max(0).astype(float).tolist()
    j['accessors'].append(acc)
    return len(j['accessors'])-1
def append_sparse_vec3(arr):
    idx = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0].astype(np.uint32)
    while len(buf) % 4: buf.append(0)
    ioff = len(buf); buf.extend(idx.tobytes())
    j['bufferViews'].append({'buffer': 0, 'byteOffset': ioff, 'byteLength': len(idx)*4})
    ibv = len(j['bufferViews'])-1
    vals = arr[idx].astype(np.float32)
    while len(buf) % 4: buf.append(0)
    voff = len(buf); buf.extend(vals.tobytes())
    j['bufferViews'].append({'buffer': 0, 'byteOffset': voff, 'byteLength': len(vals)*12})
    vbv = len(j['bufferViews'])-1
    j['accessors'].append({'componentType': 5126, 'count': len(arr), 'type': 'VEC3',
        'min': arr.min(0).astype(float).tolist(), 'max': arr.max(0).astype(float).tolist(),
        'sparse': {'count': len(idx),
                   'indices': {'bufferView': ibv, 'componentType': 5125},
                   'values': {'bufferView': vbv}}})
    return len(j['accessors'])-1

# ================= 1. Skin morph corrective rebuild =================
skin_pr = j['meshes'][0]['primitives'][0]
skin = acc2(j, b, skin_pr['attributes']['POSITION'])
skin_uv = acc2(j, b, skin_pr['attributes']['TEXCOORD_0'])
tri = acc2(j, b, skin_pr['indices']).ravel().astype(int).reshape(-1, 3)
names = j['meshes'][0]['extras']['targetNames']
morphs = {n: acc2(j, b, t['POSITION']) for n, t in zip(names, skin_pr['targets'])}
# weld map (0.1mm) so duplicate seam verts share one delta: no cracked triangles
key = np.round(skin/0.0001).astype(np.int64)
uniq, inv = np.unique(key, axis=0, return_inverse=True)
wp = np.zeros((len(uniq), 3)); np.add.at(wp, inv, skin); wp /= np.bincount(inv)[:, None]
wtri = inv[tri]; wtri = wtri[(wtri[:,0]!=wtri[:,1]) & (wtri[:,1]!=wtri[:,2]) & (wtri[:,0]!=wtri[:,2])]
# welded adjacency (head region only for speed)
head = wp[:, 1] > 1.42
htri = wtri[head[wtri].all(1)]
e = np.vstack([htri[:,[0,1]], htri[:,[1,2]], htri[:,[2,0]]]); e = np.vstack([e, e[:, ::-1]])
A = sparse.csr_matrix((np.ones(len(e)), (e[:,0], e[:,1])), shape=(len(wp), len(wp))); A.data[:] = 1
deg = np.asarray(A.sum(1)).ravel()

# snap sawtooth aperture boundary onto smooth lip lines (lip-loop retopo)
from collections import Counter as _Counter
_wtri0 = inv[tri]; _wtri0 = _wtri0[(_wtri0[:,0]!=_wtri0[:,1]) & (_wtri0[:,1]!=_wtri0[:,2]) & (_wtri0[:,0]!=_wtri0[:,2])]
_e0 = np.vstack([_wtri0[:,[0,1]], _wtri0[:,[1,2]], _wtri0[:,[2,0]]]); _e0 = np.sort(_e0, axis=1)
_eu, _cnt = np.unique(_e0, axis=0, return_counts=True); _bnd = _eu[_cnt==1]
_bv = np.unique(_bnd); _q = wp[_bv]
_mouth_bv = _bv[(np.abs(_q[:,0])<0.035) & (_q[:,1]>1.50) & (_q[:,1]<1.55) & (_q[:,2]>0.035)]
def _upper_line_y(x): return 1.5309-0.0011*np.clip(np.abs(x)/0.019,0,1.2)**2
def _upper_line_z(x): return 0.0700-0.0056*np.clip(np.abs(x)/0.019,0,1.2)**2.5
def _lower_line_y(x): return 1.5270+0.0026*np.clip(np.abs(x)/0.019,0,1.2)**2
def _lower_line_z(x): return 0.0694-0.0049*np.clip(np.abs(x)/0.019,0,1.2)**2.5
_snap = np.zeros_like(wp); _snap_w = np.zeros(len(wp))
for v in _mouth_bv:
    x = wp[v,0]
    if wp[v,1] >= 1.5292: ty, tz = _upper_line_y(x), _upper_line_z(x)
    else: ty, tz = _lower_line_y(x), _lower_line_z(x)
    _snap[v] = [0, ty-wp[v,1], tz-wp[v,2]]; _snap_w[v] = 1.0
# feather snap to neighbours within 7mm (smooth blend into lip surface)
_d, _idx = cKDTree(wp[_mouth_bv]).query(wp, k=1)
_fw = np.clip(1-_d/0.007, 0, 1)**2 * 0.85
_fw[_mouth_bv] = 1.0
_snap_all = _snap[_mouth_bv][_idx] * _fw[:,None]
_snap_all[_mouth_bv] = _snap[_mouth_bv]
wp = wp + _snap_all
skin = skin + _snap_all[inv]
patch_acc(skin_pr['attributes']['POSITION'], skin)
patch_acc(skin_pr['attributes']['NORMAL'], normals(skin, tri))
report['aperture_snap'] = {'boundary_verts_welded': int(len(_mouth_bv)),
    'max_snap_mm': float(np.linalg.norm(_snap[_mouth_bv],axis=1).max()*1000)}
print('aperture snap', report['aperture_snap'])

# mouth band weight: full in lip/aperture zone, feather to cheeks/chin/nose base
band = ((1-sstep(0.030, 0.052, np.abs(wp[:,0]))) *
        sstep(1.492, 1.512, wp[:,1]) * (1-sstep(1.545, 1.562, wp[:,1])) *
        sstep(0.018, 0.038, wp[:,2]))
# mouth edges for stretch limiting
cent = wp[wtri].mean(1)
mtri = wtri[(np.abs(cent[:,0]) < 0.042) & (cent[:,1] > 1.498) & (cent[:,1] < 1.552) & (cent[:,2] > 0.030)]
medges = np.vstack([mtri[:,[0,1]], mtri[:,[1,2]], mtri[:,[2,0]]])
medges = np.unique(np.sort(medges, axis=1), axis=0)
rest_len = np.linalg.norm(wp[medges[:,1]]-wp[medges[:,0]], axis=1)
keep_e = rest_len > 0.0004
medges, rest_len = medges[keep_e], rest_len[keep_e]
def stretch_stats(posed):
    r = np.linalg.norm(posed[medges[:,1]]-posed[medges[:,0]], axis=1)/rest_len
    return {'p50': float(np.percentile(r,50)), 'p95': float(np.percentile(r,95)),
            'p99': float(np.percentile(r,99)), 'max': float(r.max()),
            'frac_gt_1.3': float((r > 1.3).mean())}
TALK = ['AA','OH','OO','EE','MM','FV','smile','mouth_seal']
for nm in TALK + ['jaw_open']:
    d0 = morphs[nm]
    # weld-unify
    wd = np.zeros_like(wp); np.add.at(wd, inv, d0); wd /= np.bincount(inv)[:, None]
    before = stretch_stats(wp + wd)
    # Laplacian smoothing of the delta field, band-weighted (corrective shape)
    d = wd.copy()
    for _ in range(14):
        avg = A @ d / np.maximum(deg, 1)[:, None]
        d = d + (0.45*band)[:, None]*(avg-d)
    # PBD stretch limiting: preserve rest edge lengths in mouth band
    cap = 1.45 if nm == 'jaw_open' else 1.26
    anchor = 1.0 - band                      # 1 = pinned to smoothed field
    posed = wp + d
    for _ in range(60):
        delta_e = posed[medges[:,1]]-posed[medges[:,0]]
        L = np.linalg.norm(delta_e, axis=1)
        over = L - cap*rest_len
        act = over > 0
        if not act.any(): break
        corr = np.zeros_like(posed); wsum = np.zeros(len(wp))
        u = delta_e[act]/np.maximum(L[act], 1e-9)[:, None]
        c = u*(over[act]*0.5)[:, None]
        np.add.at(corr, medges[act,0], c); np.add.at(corr, medges[act,1], -c)
        np.add.at(wsum, medges[act,0], 1); np.add.at(wsum, medges[act,1], 1)
        move = np.where(wsum[:,None] > 0, corr/np.maximum(wsum,1)[:,None], 0)
        posed += move*(1-anchor)[:, None]*0.9
        # re-anchor outside band exactly to smoothed field
        posed = posed*band[:,None] + (wp+d)*(1-band)[:,None] if False else posed
        posed[band < 0.02] = (wp+d)[band < 0.02]
    d_new_w = posed - wp
    # outside band keep original (weld-unified only where band>0, else exact original)
    d_new = d0.copy()
    blended = wd[inv]*(1-band[inv])[:,None] + d_new_w[inv]*band[inv][:,None]
    m = band[inv] > 0.001
    d_new[m] = blended[m]
    # weld-unify final in band so duplicates identical
    wd2 = np.zeros_like(wp); np.add.at(wd2, inv, d_new); wd2 /= np.bincount(inv)[:, None]
    d_new[m] = wd2[inv][m]
    if nm in ('AA','OH'):
        _up = (skin[:,1] > 1.5285) & (skin[:,1] < 1.548) & (np.abs(skin[:,0]) < 0.032) & (skin[:,2] > 0.04)
        d_new[_up,1] *= 0.60   # jaw opens mouth; upper lip translates modestly, no stretch
    morphs[nm] = d_new
    k = names.index(nm)
    skin_pr['targets'][k]['POSITION'] = append_sparse_vec3(d_new)
    # aperture separation at center: upper boundary mean y - lower boundary mean y
    up = (np.abs(wp[:,0]) < 0.012) & (wp[:,1] > 1.5295) & (wp[:,1] < 1.533) & (wp[:,2] > 0.06)
    lo = (np.abs(wp[:,0]) < 0.012) & (wp[:,1] > 1.5255) & (wp[:,1] < 1.5285) & (wp[:,2] > 0.06)
    sep0 = (wp[up,1].mean()-wp[lo,1].mean())*1000
    sep1 = ((wp[up]+wd2[up])[:,1].mean()-(wp[lo]+wd2[lo])[:,1].mean())*1000
    report['morph_'+nm] = {'stretch_before': before, 'stretch_after': stretch_stats(wp+wd2),
        'aperture_sep_mm_rest': float(sep0), 'aperture_sep_mm_posed': float(sep1),
        'max_delta_mm': float(np.linalg.norm(d_new,axis=1).max()*1000)}
    print(nm, 'stretch p99', round(before['p99'],2), '->', round(report['morph_'+nm]['stretch_after']['p99'],2),
          'max', round(before['max'],2), '->', round(report['morph_'+nm]['stretch_after']['max'],2),
          'aperture mm', round(sep0,1), '->', round(sep1,1))

# smooth talk-morph deltas along aperture boundary chains (clean lip line in motion)
for nm in TALK:
    d = morphs[nm].copy()
    for chain_mask in [wp[_mouth_bv,1] >= 1.5292, wp[_mouth_bv,1] < 1.5292]:
        chain = _mouth_bv[chain_mask]
        chain = chain[np.argsort(wp[chain,0])]
        # original vert indices for welded chain verts
        for _ in range(3):
            vals = np.array([d[inv == v].mean(0) for v in chain])
            sm = vals.copy()
            sm[1:-1] = 0.5*vals[1:-1] + 0.25*(vals[:-2]+vals[2:])
            for v, val in zip(chain, sm):
                d[inv == v] = val
    morphs[nm] = d
    skin_pr['targets'][names.index(nm)]['POSITION'] = append_sparse_vec3(d)
# ================= 2. Teeth / gums / tongue / sock reseat =================
def xform_part(name, fn, color=None):
    pr = prim_of(name); at = pr['attributes']; p = pos_of(name)
    t = acc2(j, b, pr['indices']).ravel().astype(int).reshape(-1, 3)
    q = fn(p.copy())
    patch_acc(at['POSITION'], q); patch_acc(at['NORMAL'], normals(q, t))
    if color is not None and 'COLOR_0' in at:
        patch_acc(at['COLOR_0'], np.tile(np.array(color), (len(q), 1)))
    report[name] = {'bbox_mm': [[float(x) for x in (q.min(0)*1000)], [float(x) for x in (q.max(0)*1000)]]}
    print(name, report[name]['bbox_mm'])
    return q
# upper teeth: recenter, arch width to mouth, full crown height, front recessed
def up_teeth(p):
    p[:,0] = (p[:,0]-0.0016)*0.90
    p[:,1] = 1.5262 + (p[:,1]-1.5263)*1.15
    p[:,2] -= 0.0020
    # flatten/widen front incisors (donor crowns read as balls): per-component
    from scipy import sparse as _sp
    from scipy.sparse.csgraph import connected_components as _cc
    _pr = prim_of('GNM_TEETH_UPPER')
    _t = acc2(j, b, _pr['indices']).ravel().astype(int).reshape(-1,3)
    _e = np.vstack([_t[:,[0,1]],_t[:,[1,2]],_t[:,[2,0]]])
    _A = _sp.csr_matrix((np.ones(len(_e)),(_e[:,0],_e[:,1])),shape=(len(p),len(p)))
    _n, _lab = _cc(_A, directed=False)
    for c in range(_n):
        m = _lab == c
        if p[m,2].max() > 0.055:  # front teeth only
            cx = p[m,0].mean(); fz = p[m,2].max()
            p[m,0] = cx + (p[m,0]-cx)*1.14
            p[m,2] = fz - (fz-p[m,2])*0.62
    return p
teeth_u = xform_part('GNM_TEETH_UPPER', up_teeth, color=[0.96,0.93,0.87])
def up_gums(p):
    p[:,0] = (p[:,0]-0.0016)*0.90; p[:,1] += 0.0010; p[:,2] -= 0.0020; return p
xform_part('GNM_GUMS_UPPER', up_gums, color=[0.22,0.08,0.08])
def lo_teeth(p):
    p[:,0] = (p[:,0]-0.0010)*0.92
    p[:,1] = 1.5222 - (1.5218-p[:,1])*1.55
    p[:,2] -= 0.0015
    return p
teeth_l = xform_part('GNM_TEETH_LOWER', lo_teeth, color=[0.96,0.93,0.87])
def lo_gums(p):
    p[:,0] = (p[:,0]-0.0010)*0.92; p[:,1] += 0.0008; p[:,2] += 0.0030; return p
xform_part('GNM_GUMS_LOWER', lo_gums, color=[0.22,0.08,0.08])
def tongue(p):
    p[:,1] -= 0.0025; p[:,2] -= 0.0080; return p
xform_part('GNM_TONGUE', tongue, color=[0.17,0.065,0.065])
def sock(p):
    p[:,2] -= 0.0010; return p
xform_part('GNM_MOUTH_SOCK', sock, color=[0.05,0.02,0.02])

# ================= 3. Lip-loop roll (replaces slab) =================
# skin surface z lookup for outer seam rows (exact source surface)
sf_mask = (skin[:,2] > 0.035) & (skin[:,1] > 1.495) & (skin[:,1] < 1.560) & (np.abs(skin[:,0]) < 0.05)
sf = skin[sf_mask]
def skin_z(xy):
    d, idx = cKDTree(sf[:,:2]).query(xy, k=8)
    w = 1.0/np.maximum(d, 1e-5)**2; w /= w.sum(1, keepdims=True)
    return (w*sf[idx,2]).sum(1)
NC = 97
xs = np.linspace(-0.0192, 0.0192, NC)
u = np.abs(xs)/0.019
taper = 1 - 0.78*sstep(0.0145, 0.0192, np.abs(xs))     # converge at corners
upper_line = np.c_[xs, 1.5309-0.0011*np.clip(u,0,1.2)**2, 0.0700-0.0056*np.clip(u,0,1.2)**2.5]
lower_line = np.c_[xs, 1.5270+0.0026*np.clip(u,0,1.2)**2, 0.0694-0.0049*np.clip(u,0,1.2)**2.5]
# cross-section rows (dy,dz) mm: outer seam -> vermilion -> line -> inner roll -> mucosa
UP_ROWS = [(0.7,0.3),(0.0,0.2),(-0.9,-1.4),(-0.3,-4.2)]
LO_ROWS = [(-0.7,0.35),(0.0,0.2),(0.9,-1.4),(0.3,-4.2)]
def build_strip(line, rows, outer_rows=1):
    verts = []
    for r, (dy, dz) in enumerate(rows):
        v = line.copy()
        v[:,1] += dy/1000*taper
        v[:,2] += dz/1000*taper
        if r < outer_rows:  # conform outer seam to exact skin surface, 0.06mm proud
            v[:,2] = skin_z(v[:,:2]) + 0.00006
        verts.append(v)
    return np.vstack(verts)
up_v = build_strip(upper_line, UP_ROWS)
lo_v = build_strip(lower_line, LO_ROWS)
roll = np.vstack([up_v, lo_v])
NR = len(UP_ROWS)
def strip_tris(off):
    t = []
    for r in range(NR-1):
        for c in range(NC-1):
            a = off+r*NC+c; bb = a+1; cc = a+NC; d = cc+1
            t += [[a, bb, cc], [bb, d, cc]]
    return t
roll_tri = np.array(strip_tris(0) + strip_tris(NR*NC), dtype=np.int64)
roll_n = normals(roll, roll_tri)  # replaced below by skin-interpolated normals
# exact source UV: nearest skin triangle barycentric (mouth region tris)
mtri_skin = tri[(np.abs(skin[tri].mean(1)[:,0]) < 0.05) & (skin[tri].mean(1)[:,1] > 1.49) &
                (skin[tri].mean(1)[:,1] < 1.56) & (skin[tri].mean(1)[:,2] > 0.03)]
cent_s = skin[mtri_skin].mean(1)
d, idx = cKDTree(cent_s).query(roll, k=1)
sel = mtri_skin[idx]
A_, B_, C_ = skin[sel[:,0]], skin[sel[:,1]], skin[sel[:,2]]
v0, v1, v2 = B_-A_, C_-A_, roll-A_
den = (v0*v0).sum(1)*(v1*v1).sum(1) - (v0*v1).sum(1)**2
den = np.maximum(den, 1e-12)
wb = ((v2*v0).sum(1)*(v1*v1).sum(1) - (v2*v1).sum(1)*(v0*v1).sum(1))/den
wc = ((v2*v1).sum(1)*(v0*v0).sum(1) - (v2*v0).sum(1)*(v0*v1).sum(1))/den
wa = 1-wb-wc
wa,wb,wc = [np.clip(x,0,1) for x in (wa,wb,wc)]; ws = wa+wb+wc; wa,wb,wc = wa/ws,wb/ws,wc/ws
roll_uv = wa[:,None]*skin_uv[sel[:,0]] + wb[:,None]*skin_uv[sel[:,1]] + wc[:,None]*skin_uv[sel[:,2]]
# continuous UV from the face island only (Tripo UVs fragment across islands;
# nearest-tri projection interpolates across the atlas = blue stripe).
_fm = (np.abs(skin[:,0])<0.03)&(skin[:,1]>1.51)&(skin[:,1]<1.55)&(skin[:,2]>0.05)&(skin_uv[:,0]>0.84)&(skin_uv[:,1]>0.50)
_X = np.c_[skin[_fm,0], skin[_fm,1]-1.529, np.ones(_fm.sum())]
_coef, *_ = np.linalg.lstsq(_X, skin_uv[_fm], rcond=None)
roll_uv = np.c_[roll[:,0], roll[:,1]-1.529, np.ones(len(roll))] @ _coef
print('face-island UV fit verts', int(_fm.sum()), 'coef', _coef.round(3).tolist())
# inpaint UV seam outliers (jump vs column neighbours) from neighbour median
_g = roll_uv.reshape(2,NR,NC,2)
for _ in range(3):
    med = np.median(np.stack([np.roll(_g,1,axis=2),_g,np.roll(_g,-1,axis=2)]),axis=0)
    bad = np.linalg.norm(_g-med,axis=-1) > 0.004
    _g[bad] = med[bad]
roll_uv = _g.reshape(-1,2)
# inpaint whole bad columns (UV island seam stripe) by interpolation
_g = roll_uv.reshape(2,NR,NC,2)
_jump = np.linalg.norm(np.diff(_g,axis=2),axis=-1).max(axis=(0,1))
_bad_cols = np.where(_jump > 0.004)[0]+1
for c in _bad_cols:
    lo = c-1
    while lo in _bad_cols and lo > 0: lo -= 1
    hi = c+1
    while hi in _bad_cols and hi < NC-1: hi += 1
    if hi < NC: _g[:,:,c] = _g[:,:,lo] + (_g[:,:,hi]-_g[:,:,lo])*(c-lo)/max(hi-lo,1)
roll_uv = _g.reshape(-1,2)
# smooth UV along columns/rows (kill seam speckles), keep within source island
for _ in range(6):
    g = roll_uv.reshape(2,NR,NC,2).copy()
    g[:,:,1:-1] = 0.5*g[:,:,1:-1] + 0.25*(g[:,:,:-2]+g[:,:,2:])
    g[:,1:-1] = 0.6*g[:,1:-1] + 0.2*(g[:,:-2]+g[:,2:])
    roll_uv = g.reshape(-1,2)
skin_nrm = acc2(j, b, skin_pr['attributes']['NORMAL'])
roll_n_skin = wa[:,None]*skin_nrm[sel[:,0]] + wb[:,None]*skin_nrm[sel[:,1]] + wc[:,None]*skin_nrm[sel[:,2]]
roll_n_skin /= np.maximum(np.linalg.norm(roll_n_skin,axis=1,keepdims=True),1e-9)
_blend = np.concatenate([np.repeat([0.85,0.6,0.35,0.15],NC)]*2)[:,None]
roll_n = roll_n_skin*_blend + roll_n*(1-_blend)
roll_n /= np.maximum(np.linalg.norm(roll_n,axis=1,keepdims=True),1e-9)
# inpaint roll UVs sampling blue/shirt texels (UV island seam) from neighbours
import io as _io
from PIL import Image as _Image
_bv = j['images'][0]['bufferView']; _bv = j['bufferViews'][_bv]
_tex = np.asarray(_Image.open(_io.BytesIO(b[_bv.get('byteOffset',0):_bv.get('byteOffset',0)+_bv['byteLength']])).convert('RGB')).astype(float)
for _ in range(8):
    _tx = np.clip((roll_uv[:,0]*(_tex.shape[1]-1)).astype(int),0,_tex.shape[1]-1)
    _ty = np.clip((roll_uv[:,1]*(_tex.shape[0]-1)).astype(int),0,_tex.shape[0]-1)
    _col = _tex[_ty,_tx]
    _bad = (_col[:,2] > _col[:,0]+18) & (_col[:,2] > 70)
    if not _bad.any(): break
    _g = roll_uv.reshape(2,NR,NC,2); _bg = _bad.reshape(2,NR,NC)
    _src = _g.copy()
    _g[:, :, 1:-1][_bg[:, :, 1:-1]] = 0.5*(_src[:, :, :-2][_bg[:, :, 1:-1]] + _src[:, :, 2:][_bg[:, :, 1:-1]])
    roll_uv = _g.reshape(-1,2)
print('blue texel verts remaining', int(_bad.sum()))
# joints: upper Head; lower Jaw-weighted like skin lower lip
joint_names = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
HEAD = joint_names.index('Head'); JAW = len(joint_names)-1
roll_ji = np.zeros((len(roll), 4), dtype=np.uint16); roll_jw = np.zeros((len(roll), 4))
roll_ji[:,0] = HEAD; roll_jw[:,0] = 1.0
lo_off = NR*NC
for r in range(NR):
    jaw_w = [0.8,0.75,0.7,0.6][r]
    s = lo_off + r*NC
    roll_ji[s:s+NC,0] = JAW; roll_jw[s:s+NC,0] = jaw_w
    roll_ji[s:s+NC,1] = HEAD; roll_jw[s:s+NC,1] = 1-jaw_w
# roll morphs sampled from corrected skin fields, row-falloff into cavity
factors = np.concatenate([np.repeat([1,1,0.92,0.8], NC), np.repeat([1,1,0.92,0.8], NC)])
lip_names = list(names)  # all skin morphs: roll moves exactly with skin field
roll_morphs = {}
sf_idx = np.where(sf_mask)[0]
for nm in lip_names:
    delta = (wa[:,None]*morphs[nm][sel[:,0]] + wb[:,None]*morphs[nm][sel[:,1]] +
             wc[:,None]*morphs[nm][sel[:,2]])
    if nm.startswith('blink'):
        delta = np.zeros_like(delta)
    roll_morphs[nm] = delta*factors[:,None]
report['roll'] = {'verts': int(len(roll)), 'tris': int(len(roll_tri)),
    'upper_line_y_mm': [float(upper_line[:,1].min()*1000), float(upper_line[:,1].max()*1000)],
    'lower_line_y_mm': [float(lower_line[:,1].min()*1000), float(lower_line[:,1].max()*1000)],
    'teeth_upper_front_z_mm': float(teeth_u[:,2].max()*1000),
    'teeth_upper_tip_y_mm': float(teeth_u[:,1].min()*1000),
    'teeth_lower_front_z_mm': float(teeth_l[:,2].max()*1000),
    'teeth_lower_tip_y_mm': float(teeth_l[:,1].max()*1000)}
print('roll', report['roll'])

# ---- append new accessors for roll mesh, repurpose slab node/mesh ----
lip_node = nodes['GNM_LIP_UPPER']; lip_mesh = j['meshes'][lip_node['mesh']]
lip_node['name'] = 'GNM_LIP_ROLL'; lip_mesh['name'] = 'GNM_LIP_ROLL'
lip_mesh['extras'] = {'targetNames': lip_names}
lip_mesh['primitives'] = [{
    'attributes': {
        'POSITION': append_acc(roll.astype(np.float32), 5126, 'VEC3'),
        'NORMAL': append_acc(roll_n.astype(np.float32), 5126, 'VEC3'),
        'TEXCOORD_0': append_acc(roll_uv.astype(np.float32), 5126, 'VEC2'),
        'JOINTS_0': append_acc(roll_ji, 5123, 'VEC4'),
        'WEIGHTS_0': append_acc(roll_jw.astype(np.float32), 5126, 'VEC4')},
    'indices': append_acc(roll_tri.ravel().astype(np.uint32), 5125, 'SCALAR'),
    'material': 2,
    'targets': [{'POSITION': append_acc(roll_morphs[nm].astype(np.float32), 5126, 'VEC3')} for nm in lip_names]}]

# lip roll animation weights follow skin weights exactly (19 morphs)
_anim = j['animations'][0]
_skin_ch = [c for c in _anim['channels'] if c['target']['node'] == 0 and c['target']['path'] == 'weights'][0]
for _ch in _anim['channels']:
    if _ch['target']['node'] == 73 and _ch['target']['path'] == 'weights':
        _anim['samplers'][_ch['sampler']]['output'] = _anim['samplers'][_skin_ch['sampler']]['output']
j['buffers'][0]['byteLength'] = len(buf)
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
out = struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js \
    + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
open(OUT, 'wb').write(out)
report['model_sha256'] = hashlib.sha256(out).hexdigest(); report['bytes'] = len(out)
report['base_sha256'] = hashlib.sha256(open(SRC,'rb').read()).hexdigest()
json.dump(report, open('/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/build_report.json','w'), indent=1)
print('wrote', OUT, len(out), report['model_sha256'])
