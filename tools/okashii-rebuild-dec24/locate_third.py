import sys,io
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
from glb import *
import numpy as np
from PIL import Image
j,b=load('/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb')
prim=j['meshes'][0]['primitives'][0]
pos=acc(j,b,prim['attributes']['POSITION']).astype(np.float64)
nrm=acc(j,b,prim['attributes']['NORMAL']).astype(np.float64)
uv=acc(j,b,prim['attributes']['TEXCOORD_0']).astype(np.float64)
idx=acc(j,b,prim['indices']).ravel().astype(np.int64).reshape(-1,3)
bv=j['bufferViews'][j['images'][0]['bufferView']]
tex=Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
T=np.asarray(tex).astype(float); th,tw=T.shape[:2]
cen=pos[idx].mean(1)
sel=np.where((np.abs(cen[:,0])<0.06)&(cen[:,1]>1.595)&(cen[:,1]<1.69)&(cen[:,2]>0.02))[0]
print('forehead tris',len(sel))
rng=np.random.default_rng(0)
pts=[];uvs=[];nrms=[]
for t in idx[sel]:
 for _ in range(60):
  r=rng.random(2); 
  if r.sum()>1: r=1-r
  w=np.array([1-r.sum(),r[0],r[1]])
  pts.append(w@pos[t]); uvs.append(w@uv[t]); nrms.append(w@nrm[t])
pts=np.array(pts);uvs=np.array(uvs);nrms=np.array(nrms)
tx=np.clip((uvs[:,0]*(tw-1)).astype(int),0,tw-1); ty=np.clip((uvs[:,1]*(th-1)).astype(int),0,th-1)
col=T[ty,tx]; lum=col.mean(1)
for name,m in [('dark pupil lum<55',lum<55),('dark<80',lum<80),
               ('sclera light neutral',(lum>165)&(np.abs(col[:,0]-col[:,2])<35)&(col[:,0]<235)),
               ('iris brown',(col[:,0]>60)&(col[:,0]<150)&(col[:,0]-col[:,2]>35)&(lum<110))]:
 p=pts[m]
 print(name,m.sum(), 'centroid',p.mean(0).round(4) if len(p) else None,
       'bbox min',p.min(0).round(4) if len(p) else None,'max',p.max(0).round(4) if len(p) else None)
# dark cluster near center x
m=(lum<70)&(np.abs(pts[:,0])<0.02)&(pts[:,1]>1.615)
p=pts[m]; print('center dark',len(p),p.mean(0).round(4),p.min(0).round(4),p.max(0).round(4))
print('normal at center dark',nrms[m].mean(0).round(3))
# y-profile of dark fraction at |x|<0.015
for y in np.arange(1.60,1.685,0.005):
 mm=(np.abs(pts[:,0])<0.015)&(np.abs(pts[:,1]-y)<0.0025)
 if mm.sum()>20: print(f'y={y:.3f} n={mm.sum()} darkfrac={(lum[mm]<70).mean():.2f} lummean={lum[mm].mean():.0f} zmean={pts[mm,2].mean():.4f}')
for x in np.arange(-0.04,0.045,0.005):
 mm=(np.abs(pts[:,0]-x)<0.0025)&(pts[:,1]>1.625)&(pts[:,1]<1.655)
 if mm.sum()>20: print(f'x={x:.3f} n={mm.sum()} darkfrac={(lum[mm]<70).mean():.2f} lummean={lum[mm].mean():.0f}')
np.savez('/home/hatch/workspace/wh-okashii-rebuild-dec24/third_eye_samples.npz',pts=pts,col=col,nrms=nrms)
