# Eyes9: restore eyes7-clean third-lid blink look onto eyes8 fitted dome.
# Measured root cause (eyes8 3e3c037e): dome albedo already matches forehead
# ring (187.6,129.4,95.2 vs ring 190.3,135.9,104.3) and UV Jacobian/density
# already matches skin, BUT closed dome shaded with rest-band normals
# (mean 25.8deg / p90 58deg off true closed-dome normals, up-tilted) =
# light flat patch; normal-map mottling at old UV anchor (G std 9.3 vs ring
# 3.9). Eyes7 closed read clean because skin crease covered it.
# Fix, exact source texture only, shape/fit untouched:
#  1. blink_3 NORMAL morph delta -> true smooth closed-dome normals
#     (rest normals unchanged, half-blink interpolates).
#  2. LID_3 UVs remapped with exact forehead-skin Jacobian (density/
#     orientation of surrounding forehead island) anchored on the clean
#     forehead patch in the source texture whose base color + normal-map
#     calm best match the measured forehead ring around the third eye.
#     (Mapping by closed xy onto skin UV would sample the painted third
#     eye in the atlas - rejected, measured.)
#  3. Skin blink_3 restored to eyes7 full strength (eyes8 35% exposed dome
#     patch; measured skin100 closed = clean crease, dome fitted beneath).
# Everything else eyes8 byte-identical: mouth weights/roll/teeth, bottom
# lids baked, dome positions, timing, materials.
# Signed: Muse Fringe
import sys, io, json, struct, hashlib
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/src')
from glb import *
import numpy as np
from PIL import Image

SRC = '/home/hatch/workspace/wh-okashii-eyes8-mouth-dec24/okashii-eyes8.glb'
D = '/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/'
OUT = D + 'okashii-eyes9.glb'
j, b = load(SRC); b = bytearray(b)
nodes = {n['name']: n for n in j['nodes'] if 'name' in n}
def prim(n): return j['meshes'][nodes[n]['mesh']]['primitives'][0]
def get(n, a): return acc(j, bytes(b), prim(n)['attributes'][a]).astype(float)
def patch(ai, arr):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    data = arr.tobytes(); b[off:off + len(data)] = data
    if 'min' in a: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()

skin = get('OkashiiGyoza', 'POSITION'); skuv = get('OkashiiGyoza', 'TEXCOORD_0'); skn = get('OkashiiGyoza', 'NORMAL')
lid = get('GNM_LID_3', 'POSITION'); liduv0 = get('GNM_LID_3', 'TEXCOORD_0'); lidn = get('GNM_LID_3', 'NORMAL')
delta = acc(j, bytes(b), prim('GNM_LID_3')['targets'][0]['POSITION']).astype(float)
closed = lid + delta
tri = acc(j, bytes(b), prim('GNM_LID_3')['indices']).ravel().astype(int).reshape(-1, 3)

def img(i):
    bv = j['bufferViews'][j['images'][i]['bufferView']]
    return np.asarray(Image.open(io.BytesIO(bytes(b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(float)
base, rough, norm = img(0), img(1), img(2)  # base / metal-rough / normal sources
def sample(tex, uvs):
    x = np.clip((uvs[:, 0] % 1) * (tex.shape[1] - 1), 0, tex.shape[1] - 1).astype(int)
    y = np.clip((uvs[:, 1] % 1) * (tex.shape[0] - 1), 0, tex.shape[0] - 1).astype(int)
    return tex[y, x]

# forehead island cluster + ring around third eye (measured, seam-avoiding)
m = (np.abs(skin[:, 0]) < 0.038) & (skin[:, 1] > 1.608) & (skin[:, 1] < 1.678) & (skin[:, 2] > 0.045) \
    & (skn[:, 2] > 0.35) & (skuv[:, 0] > 0.835) & (skuv[:, 0] < 0.895) & (skuv[:, 1] > 0.565) & (skuv[:, 1] < 0.625)
pts, uvs = skin[m], skuv[m]
cy, cx = closed[:, 1].mean(), closed[:, 0].mean()
ell = ((pts[:, 0] - cx) / 0.026) ** 2 + ((pts[:, 1] - cy) / 0.017) ** 2
ring = uvs[(ell > 1) & (ell < 2.5)]
ring_col = sample(base, ring).mean(0)
# exact forehead-skin Jacobian xy->uv
A = np.c_[pts[:, :2], np.ones(len(pts))]
coef, _, _, _ = np.linalg.lstsq(A, uvs, rcond=None)
J = coef[:2]
center = closed[:, :2].mean(0)
rel = (closed[:, :2] - center) @ J

# per-vertex target albedo field: quadratic fit of surrounding forehead
# skin albedo (all islands, outside dome ellipse) vs xy -> gradient continuity
fm=(np.abs(skin[:,0])<0.052)&(skin[:,1]>1.600)&(skin[:,1]<1.688)&(skin[:,2]>0.038)&(skn[:,2]>0.3)
fpts=skin[fm]; fell=((fpts[:,0]-cx)/0.026)**2+((fpts[:,1]-cy)/0.017)**2
fpts=fpts[fell>0.95]; fcol=sample(base,skuv[fm][fell>0.95])
def quad(xy):
    x=(xy[:,0]-cx)*1000; y=(xy[:,1]-cy)*1000
    return np.c_[np.ones(len(xy)),x,y,x*x/100,y*y/100,x*y/100]
fcoef,_,_,_=np.linalg.lstsq(quad(fpts[:,:2]),fcol,rcond=None)
target=quad(closed[:,:2])@fcoef
print('target field verts',len(fpts),'target color mean',np.round(target.mean(0),1),
      'top mean',np.round(target[closed[:,1]>cy+0.006].mean(0),1),
      'bottom mean',np.round(target[closed[:,1]<cy-0.006].mean(0),1))
# anchor search on clean forehead texture: per-vertex match to target field
best=[]
for du in np.arange(-0.055,0.0551,0.0015):
    for dv in np.arange(-0.045,0.0451,0.0015):
        anchor=liduv0.mean(0)+[du,dv]; u=rel+anchor
        if u[:,0].min()<0.78 or u[:,0].max()>0.93 or u[:,1].min()<0.52 or u[:,1].max()>0.67:
            continue
        col=sample(base,u)
        diff=np.linalg.norm(col-target,axis=1).mean()
        dark=(col.mean(1)<90).mean()
        outlier=((col[:,2]>col[:,0]-25)|(col[:,0]<95)).mean()
        nstd=sample(norm,u).std(0)[1]
        score=diff+np.linalg.norm(col.mean(0)-target.mean(0))*0.8+dark*400+outlier*400+max(0,nstd-4)*3+np.hypot(du,dv)*60
        best.append((score,du,dv,col.mean(0),col.std(0).mean(),dark,nstd,anchor,diff,outlier))
best.sort(key=lambda t:t[0])
for t in best[:8]:
    print('cand score %.1f diff %.1f du %.4f dv %.4f mean %s std %.1f dark %.3f outlier %.3f normGstd %.1f anchor %s'
          %(t[0],t[8],t[1],t[2],np.round(t[3],1),t[4],t[5],t[9],t[6],np.round(t[7],4)))
score,du,dv,mean,std,dark,nstd,anchor,diff,outlier=best[0]
newuv=(rel+anchor).astype(np.float32)
print('old uv color',np.round(sample(base,liduv0).mean(0),1),'per-vert diff vs target',
      round(float(np.linalg.norm(sample(base,liduv0)-target,axis=1).mean()),1),
      'normGstd',round(float(sample(norm,liduv0).std(0)[1]),1))
print('new uv color',np.round(sample(base,newuv).mean(0),1),'per-vert diff vs target',
      round(float(np.linalg.norm(sample(base,newuv)-target,axis=1).mean()),1),
      'normGstd',round(float(sample(norm,newuv).std(0)[1]),1),'ring target',np.round(ring_col,1))
patch(prim('GNM_LID_3')['attributes']['TEXCOORD_0'], newuv)

# restore eyes7 skin blink_3 full strength (eyes8 softened to 35% exposed
# the dome as a light patch; owner: blink/close/color/texture as before,
# fitted dome shape kept underneath so no eyeball clip-out)
sb=prim('OkashiiGyoza')['targets'][2]['POSITION']
sd=acc(j,bytes(b),sb).astype(float)
patch(sb,(sd/0.35).astype(np.float32))
print('skin blink_3 restored 35%->100%, max delta mm',round(float(np.abs(sd/0.35).max()*1000),2))

# closed-dome smooth normals -> NORMAL morph delta (appended accessor)
def smooth_normals(P):
    N = np.zeros_like(P)
    fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
    for k in range(3): np.add.at(N, tri[:, k], fn)
    ln = np.linalg.norm(N, axis=1, keepdims=True)
    return N / np.maximum(ln, 1e-12)
cn = smooth_normals(closed)
ang = np.degrees(np.arccos(np.clip((lidn * cn).sum(1), -1, 1)))
print('normal angle base->closed deg mean/p90/max', round(float(ang.mean()), 1),
      round(float(np.percentile(ang, 90)), 1), round(float(ang.max()), 1),
      'closed normal mean', np.round(cn.mean(0), 3), 'z<0 frac', round(float((cn[:, 2] < 0).mean()), 3))
ndelta = (cn - lidn).astype(np.float32)
while len(b) % 4: b.append(0)
off = len(b); b += ndelta.tobytes()
j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(ndelta.tobytes())})
j['accessors'].append({'bufferView': len(j['bufferViews']) - 1, 'componentType': 5126,
                       'count': len(ndelta), 'type': 'VEC3',
                       'min': ndelta.min(0).tolist(), 'max': ndelta.max(0).tolist()})
prim('GNM_LID_3')['targets'][0]['NORMAL'] = len(j['accessors']) - 1
j['buffers'][0]['byteLength'] = len(b)

jb = json.dumps(j).encode(); jb += b' ' * ((4 - len(jb) % 4) % 4)
bb = bytes(b); bb += b'\0' * ((4 - len(bb) % 4) % 4)
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bb)) \
    + struct.pack('<I4s', len(jb), b'JSON') + jb \
    + struct.pack('<I4s', len(bb), b'BIN\0') + bb
open(OUT, 'wb').write(out)
sha = hashlib.sha256(out).hexdigest()
print('eyes9', OUT, len(out), sha)
json.dump({'model_sha256': sha, 'model_bytes': len(out),
           'uv_anchor_old': liduv0.mean(0).tolist(), 'uv_anchor_new': anchor.tolist(),
           'uv_shift': [float(du), float(dv)],
           'ring_color': ring_col.tolist(),
           'old_lid_color': sample(base, liduv0).mean(0).tolist(),
           'new_lid_color': sample(base, newuv).mean(0).tolist(),
           'old_normG_std': float(sample(norm, liduv0).std(0)[1]),
           'new_normG_std': float(sample(norm, newuv).std(0)[1]),
           'normal_angle_deg_mean': float(ang.mean()), 'normal_angle_deg_p90': float(np.percentile(ang, 90))},
          open(D + 'build_report.json', 'w'), indent=1)
