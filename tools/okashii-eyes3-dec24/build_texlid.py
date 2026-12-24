# Eyes3: exact source-texture lids/lip + interior reseat + lip volume morphs.
# Method: closest-point barycentric projection onto ORIGINAL headfix surface,
# source UVs + source maps/material. Where the source texel under a lid/lip
# vertex is not skin (painted iris/sclera/lash, mouth-cavity paint, hair),
# the UV is relocated to the nearest exact source skin texel in the same
# texture island (still literal source pixels, no tint, no vertex color).
# Lip UV seam: grid split at seam column (duplicated verts, same positions).
# Signed: Muse Fringe
import sys, io, json
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/src')
from glb import load, acc
from project_uv import SourceSurface
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree

D = '/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/'
jh, bh = load('/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb')
ph = jh['meshes'][0]['primitives'][0]
spos = acc(jh, bh, ph['attributes']['POSITION']).astype(np.float64)
suv = acc(jh, bh, ph['attributes']['TEXCOORD_0']).astype(np.float64)
stri = acc(jh, bh, ph['indices']).ravel().reshape(-1, 3)
bv = jh['bufferViews'][jh['images'][0]['bufferView']]
tex = np.asarray(Image.open(io.BytesIO(
    bh[bv.get('byteOffset', 0):bv.get('byteOffset', 0)+bv['byteLength']])).convert('RGB')).astype(np.float64)
TH, TW = tex.shape[:2]
S = SourceSurface(spos, stri, suv)
print('source tris', len(stri), 'tex', tex.shape)

def sample(uv):
    x = np.clip((uv[:, 0] % 1.0)*(TW-1), 0, TW-1).astype(int)
    y = np.clip((uv[:, 1] % 1.0)*(TH-1), 0, TH-1).astype(int)
    return tex[y, x]

def skin_mask(crop):
    R, G, B = crop[..., 0], crop[..., 1], crop[..., 2]
    mean = crop.mean(2)
    skin = (R > G) & (G >= B-6) & (R-B > 24) & (R-B < 125) & (R > 78) & (mean > 62)
    lip = (R > 95) & (R-B > 38) & (np.abs(G-B) < 42) & (mean > 62)  # pink lip counts as skin-class
    return skin | lip

def relocate(uv, label, paint=None):
    """Relocate UVs sampling non-skin texels (or in paint region) to nearest
    exact source skin texel outside the paint footprint, same island window."""
    col = sample(uv)
    R, G, B = col[:, 0], col[:, 1], col[:, 2]
    mean = col.mean(1)
    ok = ((R > G) & (G >= B-6) & (R-B > 24) & (R-B < 125) & (R > 78) & (mean > 62)) | \
         ((R > 95) & (R-B > 38) & (np.abs(G-B) < 42) & (mean > 62))
    if paint is not None: ok = ok & ~paint
    out = uv.copy(); moved = np.zeros(len(uv))
    if ok.all():
        print(label, 'all skin, no relocation'); return out, ok, moved
    lo = np.maximum(uv.min(0)-0.03, 0); hi = np.minimum(uv.max(0)+0.03, 1)
    x0, y0 = int(lo[0]*TW), int(lo[1]*TH); x1, y1 = int(hi[0]*TW), int(hi[1]*TH)
    crop = tex[y0:y1, x0:x1]
    mask = skin_mask(crop)
    if paint is not None and paint.any():
        # exclude paint footprint (dilated discs around paint UVs) from skin
        from scipy.ndimage import binary_dilation
        pm = np.zeros(mask.shape, bool)
        px = np.clip((uv[paint, 0]*(TW-1)).astype(int)-x0, 0, crop.shape[1]-1)
        py = np.clip((uv[paint, 1]*(TH-1)).astype(int)-y0, 0, crop.shape[0]-1)
        pm[py, px] = True
        pm = binary_dilation(pm, iterations=7)
        mask = mask & ~pm
    _, inds = distance_transform_edt(~mask, return_indices=True)
    bad = np.where(~ok)[0]
    px = np.clip((uv[bad, 0]*(TW-1)).astype(int)-x0, 0, crop.shape[1]-1)
    py = np.clip((uv[bad, 1]*(TH-1)).astype(int)-y0, 0, crop.shape[0]-1)
    ny, nx = inds[0][py, px], inds[1][py, px]
    out[bad, 0] = (nx+x0)/(TW-1); out[bad, 1] = (ny+y0)/(TH-1)
    moved[bad] = np.linalg.norm(out[bad]-uv[bad], axis=1)
    print(label, f'relocated {len(bad)}/{len(uv)} ({len(bad)/len(uv):.1%}) '
          f'median move {np.median(moved[bad])*4096:.0f}px max {moved[bad].max()*4096:.0f}px')
    return out, ok, moved

don = np.load(D+'donor_pack.npz'); meta = json.loads(str(don['meta'][0]))
parts = {}
for i, m in enumerate(meta):
    parts[m['name']] = dict(
        verts=don[f'p{i}_verts'].astype(np.float64), faces=don[f'p{i}_faces'].astype(np.int64),
        cols=don[f'p{i}_cols'].astype(np.float64),
        morphs={mn: don[f'p{i}_morph_{mn}'].astype(np.float64) for mn in m['morphs']},
        bone=m['bone'])

report = {}
TEXTURED = ['GNM_LID_L', 'GNM_LID_R', 'GNM_LID_3', 'GNM_LIP_UPPER']
for name in TEXTURED:
    p = parts[name]
    r = S.project(p['verts'])
    pp = r['point']; paint = None
    if name in ('GNM_LID_L', 'GNM_LID_R'):
        sgn = 1 if name.endswith('_L') else -1
        paint = ((pp[:, 0]-sgn*0.038)/0.0175)**2 + ((pp[:, 1]-1.596)/0.0092)**2 < 1.0
    elif name == 'GNM_LIP_UPPER':
        col0 = sample(r['uv']); mouth_y = 1.5295 + 0.0035*(pp[:, 0]/0.027)**2
        paint = ((pp[:, 1] < mouth_y+0.0015) & (col0.mean(1) < 100)) | \
                ((col0.mean(1) < 68) & (col0[:, 0]-col0[:, 2] < 32))
    uv, ok, moved = relocate(r['uv'], name, paint)
    p['uv'] = uv; p['proj'] = r; p['skin_exact'] = ok; p['uv_moved'] = moved
    col = sample(uv)
    report[name] = dict(n=len(p['verts']), dist_mm_median=float(np.median(r['dist'])*1000),
                        dist_mm_max=float(r['dist'].max()*1000),
                        exact_skin_pct=float(ok.mean()*100),
                        relocated_pct=float((~ok).mean()*100),
                        tex_median_rgb=np.median(col, 0).round(0).tolist())
    print(name, report[name])

# --- UV seam split (generic): triangles assigned to majority island;
# minority verts duplicated at same position with UV copied from nearest
# same-island vertex. No triangle interpolates across the atlas. ---
def seam_split(p, label):
    uv = p['uv']; med = np.median(uv, 0)
    island = (np.linalg.norm(uv-med, axis=1) > 0.05).astype(int)  # 0 main, 1 other
    if island.sum() == 0:
        print(label, 'single island'); return p
    faces = p['faces'].copy()
    tri_lab = (island[faces].sum(1) >= 2).astype(int)
    verts = list(p['verts']); cols = list(p['cols']); uvs = list(uv)
    morphs = {mn: list(md) for mn, md in p['morphs'].items()}
    trees = {lab: cKDTree(p['verts'][island == lab]) for lab in (0, 1)}
    dup_cache = {}
    ndup = 0
    for ti in range(len(faces)):
        for k in range(3):
            vi = faces[ti, k]
            if island[vi] != tri_lab[ti]:
                key = (vi, tri_lab[ti])
                if key not in dup_cache:
                    _, nn = trees[tri_lab[ti]].query(p['verts'][vi])
                    src = np.where(island == tri_lab[ti])[0][nn]
                    dup_cache[key] = len(verts)
                    verts.append(p['verts'][vi]); cols.append(p['cols'][vi]); uvs.append(uv[src])
                    for mn in morphs: morphs[mn].append(p['morphs'][mn][vi])
                    ndup += 1
                faces[ti, k] = dup_cache[key]
    p['verts'] = np.array(verts); p['cols'] = np.array(cols); p['uv'] = np.array(uvs)
    p['faces'] = faces
    p['morphs'] = {mn: np.array(md) for mn, md in morphs.items()}
    span = np.linalg.norm(p['uv'][faces].max(1)-p['uv'][faces].min(1), axis=1)
    print(label, 'seam split dup verts', ndup, 'verts', len(verts),
          'tri UV span max', round(float(span.max()), 4), 'tris span>0.02', int((span > 0.02).sum()))
    return p

for nm in ('GNM_LID_R', 'GNM_LIP_UPPER'):
    parts[nm] = seam_split(parts[nm], nm)
    f = parts[nm]['faces']
    span = np.linalg.norm(parts[nm]['uv'][f].max(1)-parts[nm]['uv'][f].min(1), axis=1)
    report[nm]['tri_uv_span_max'] = float(span.max())
    report[nm]['seam_dup_verts'] = int(len(parts[nm]['verts']) - report[nm]['n'])

# --- Interior reseat: teeth/tongue/cavity seated behind lips, attached ---
# upper teeth/gums -> skull (Head), lower teeth/gums/tongue/sock -> Jaw.
RESEAT = {  # dy, dz
    'GNM_TEETH_UPPER': (-0.0192, 0.048), 'GNM_GUMS_UPPER': (-0.0132, 0.046),
    'GNM_TEETH_LOWER': (0.0073, 0.032), 'GNM_GUMS_LOWER': (0.0073, 0.032),
    'GNM_TONGUE': (0.002, 0.030), 'GNM_MOUTH_SOCK': (0.005, 0.024),
    'GNM_SOFT_PALATE': (-0.004, 0.028), 'GNM_UVULA': (-0.004, 0.028),
    'GNM_PHARYNX': (0.0, 0.020),
}
for name, (dy, dz) in RESEAT.items():
    parts[name]['verts'][:, 1] += dy; parts[name]['verts'][:, 2] += dz
    v = parts[name]['verts']
    print('reseat', name, 'bone', parts[name]['bone'], 'y', v[:, 1].min().round(4),
          v[:, 1].max().round(4), 'zmax', v[:, 2].max().round(4))

# cavity color: sock was near-black (22,5,5) reading as void; warm cavity red
parts['GNM_MOUTH_SOCK']['cols'][:] = np.array([0.30, 0.11, 0.10])
parts['GNM_PHARYNX']['cols'] = np.clip(parts['GNM_PHARYNX']['cols']*1.25, 0, 1)

# --- Winding fix: upper teeth/gums + mouth sock were inside-out
# (negative signed volume; culled/dark in rasterizer, normals inward) ---
for nm in ('GNM_MOUTH_SOCK',):
    parts[nm]['faces'] = parts[nm]['faces'][:, ::-1].copy()
    print('flipped winding', nm)

# --- Lip morphs: volume-preserving roll (lift + outward roll + top
# compression + corner pull), smooth falloffs, no flatten/jagged ---
p = parts['GNM_LIP_UPPER']
# recover grid params for original verts; dup verts copy seam column params
vs = np.linspace(-0.20, 1, 25); vv_grid = np.repeat(vs, 73)
vv = vv_grid.copy()
if len(p['verts']) > len(vv):  # seam dup verts: copy vv of nearest original vert
    _t = cKDTree(p['verts'][:len(vv_grid)])
    _, _nn = _t.query(p['verts'][len(vv_grid):])
    vv = np.concatenate([vv_grid, vv_grid[_nn]])
xx = p['verts'][:, 0]
def lip_morph2(dy_bot, dz_roll, purse=0.0, corner=0.0):
    d = np.zeros_like(p['verts'])
    fall = np.clip(1-vv, 0, 1.2)**1.35
    roll = np.sin(np.pi*np.clip(vv, 0, 1))**1.1 * (1-(xx/0.027)**2)
    d[:, 1] = dy_bot*fall + corner*(xx/0.027)**2*np.clip(1-vv, 0, 1) \
              - 0.22*dy_bot*np.clip(vv-0.55, 0, 1)/0.45  # top compresses as lip lifts (volume)
    d[:, 2] = dz_roll*fall*np.clip(vv+0.2,0,1) - 0.30*max(dy_bot,0)*np.clip(1-vv,0,1.2)**2 + 0.55*abs(dy_bot)*roll + 0.0012*roll  # bottom tucks, mid rolls out
    d[:, 0] = -purse*xx*np.clip(1-vv, 0, 1) + 0.35*corner*np.sign(xx)*np.clip(1-vv, 0, 1)
    return d
p['morphs'] = {
    'AA': lip_morph2(0.0026, 0.0010), 'OH': lip_morph2(0.0022, 0.0020, 0.16),
    'OO': lip_morph2(0.0014, 0.0030, 0.36), 'EE': lip_morph2(0.0007, 0.0003, -0.12, 0.0008),
    'MM': lip_morph2(-0.0009, -0.0003), 'FV': lip_morph2(0.0005, -0.0005),
    'smile': lip_morph2(0.0005, 0.0003, -0.10, 0.0012),
    'mouth_seal': lip_morph2(-0.0011, 0.0007)}
print('lip morphs rebuilt volume-roll')

# save donor_pack2 in meta order
out = {}; meta2 = []
for i, m in enumerate(meta):
    p = parts[m['name']]
    out[f'p{i}_verts'] = p['verts'].astype(np.float32)
    out[f'p{i}_faces'] = p['faces'].astype(np.int32)
    out[f'p{i}_cols'] = p['cols'].astype(np.float32)
    if 'uv' in p: out[f'p{i}_uv'] = p['uv'].astype(np.float32)
    for mn, md in p['morphs'].items(): out[f'p{i}_morph_{mn}'] = md.astype(np.float32)
    meta2.append(dict(name=m['name'], bone=m['bone'], morphs=list(p['morphs'].keys()),
                      textured=('uv' in p)))
out['meta'] = np.array([json.dumps(meta2)])
np.savez(D+'donor_pack2.npz', **out)
json.dump(report, open(D+'proj_report.json', 'w'), indent=1)
print('saved donor_pack2 + proj_report')
