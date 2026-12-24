# Okashii Gyoza blink+talk: Google GNM donor interior + whole-face morphs
# Base: okashii-fixed.glb (sha256 1af90e50..., = PR #2110/#2134 model blob eae62f90)
# Donors: Kevin canonical oral interior (GNM sock/teeth/gums/tongue + palate/uvula/pharynx),
#         GNM donor pack eyes/lids + donorkey OO, Kevin head whole-face morph fields.
# Signed: Muse Fringe
import sys,io,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-rebuild-dec24/src')
from glb import *
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
D='/home/hatch/workspace/wh-okashii-rebuild-dec24/'
SRC='/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb'  # APPROVED headfix PR2140 base e4f2459f
j,b=load(SRC); prim=j['meshes'][0]['primitives'][0]
pos=acc(j,b,prim['attributes']['POSITION']).astype(np.float64)
nrm=acc(j,b,prim['attributes']['NORMAL']).astype(np.float64)
uv=acc(j,b,prim['attributes']['TEXCOORD_0']).astype(np.float64)
idx=acc(j,b,prim['indices']).ravel().astype(np.int64).reshape(-1,3)
ji=acc(j,b,prim['attributes']['JOINTS_0']).astype(np.int64)
jw=acc(j,b,prim['attributes']['WEIGHTS_0']).astype(np.float64)
names=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
HEAD=names.index('Head'); JAW=len(names)  # new joint index 53
bv=j['bufferViews'][j['images'][0]['bufferView']]
tex=Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
T=np.asarray(tex).astype(float); th,tw=T.shape[:2]
tx=np.clip((uv[:,0]*(tw-1)).astype(int),0,tw-1); ty=np.clip((uv[:,1]*(th-1)).astype(int),0,th-1)
col=T[ty,tx]
print('base verts',len(pos),'tris',len(idx),'joints',len(names))
# ---- landmarks (measured, measure.py) ----
EYE_Y,EYE_X,EYE_Z=1.596,0.038,0.050
MOUTH_Y,MOUTH_Z=1.5295,0.064
def smoothstep(a,bx,x):
 t=np.clip((x-a)/(bx-a),0,1); return t*t*(3-2*t)
# face mask
face_mask=(smoothstep(1.455,1.485,pos[:,1])*(1-smoothstep(1.645,1.685,pos[:,1]))
 *(1-smoothstep(0.082,0.098,np.abs(pos[:,0])))*smoothstep(-0.075,-0.030,pos[:,2]))
# ---- morph transfer from Kevin head (GNM-method whole-face fields) ----
kev=np.load('/home/hatch/workspace/god-molecule-kevin-canonical-dec23/KEVIN_CANONICAL.npz',allow_pickle=False)
kh=kev['part1_verts'].astype(np.float64)  # kev frame: x=front,y=lat,z=up
# normalized frames: u=lat/eyeX, v=(up-mouthY)/(eyeY-mouthY), w=front depth
def norm_ok(p): return np.c_[p[:,0]/EYE_X,(p[:,1]-MOUTH_Y)/(EYE_Y-MOUTH_Y),(p[:,2]-0.0)/0.07]
def norm_kev(p): return np.c_[p[:,1]/0.029,(p[:,2]-0.700)/0.074,(p[:,0]-0.03)/0.07]
tree=cKDTree(norm_kev(kh))
face_sel=np.where(face_mask>0.001)[0]
dist,knn=tree.query(norm_ok(pos[face_sel]),k=8)
wgt=1.0/(dist+0.02)**2; wgt/=wgt.sum(1,keepdims=True)
def transfer(delta_kev,amp):
 # delta kev (front,lat,up) -> ok (lat,up,front), scaled
 d=np.c_[delta_kev[:,1]*1.15,delta_kev[:,2]*0.95,delta_kev[:,0]*1.0]*amp
 out=np.zeros_like(pos)
 out[face_sel]=np.einsum('nk,nkd->nd',wgt,d[knn])
 return out*face_mask[:,None]
morphs={}
spec=[('blink_L',1.4),('blink_R',1.4),('AA',2.4),('OH',1.2),('EE',1.2),('MM',1.6),('FV',1.2),
 ('smile',1.0),('brow_raise',1.2),('nose_wrinkle',1.2),('nostril_flare',1.2),
 ('cheek_raise',1.2),('jawline_tense',1.2),('mouth_seal',1.6)]
for nm,amp in spec:
 morphs[nm]=transfer(kev[f'part1_morph_{nm}'].astype(np.float64),amp)
morphs['brow_furrow']=transfer(kev['part1_morph_brow_lower'].astype(np.float64)+kev['part1_morph_brow_furrow_L'].astype(np.float64)+kev['part1_morph_brow_furrow_R'].astype(np.float64),1.2)
morphs['squint']=transfer(kev['part1_morph_squint_L'].astype(np.float64)+kev['part1_morph_squint_R'].astype(np.float64),1.6)
# OO from GNM donor key (GNM frame x=lat,y=up,z=front; eye +-0.031,0.303; mouth y0.236)
pack=np.load('/home/hatch/workspace/god-molecule-peanut-gnm-dec22/gnm_donor_pack.npz',allow_pickle=False)
gv=pack['gnm_verts'].astype(np.float64)
def norm_gnm(p): return np.c_[p[:,0]/0.031,(p[:,1]-0.236)/0.067,(p[:,2]-0.03)/0.07]
gtree=cKDTree(norm_gnm(gv))
gdist,gknn=gtree.query(norm_ok(pos[face_sel]),k=8)
gw=1.0/(gdist+0.02)**2; gw/=gw.sum(1,keepdims=True)
oo=np.zeros_like(pos); oo[face_sel]=np.einsum('nk,nkd->nd',gw,(pack['donorkey_mouth_OO'].astype(np.float64)*1.2)[gknn])
morphs['OO']=oo*face_mask[:,None]
# Laplacian smooth morphs over head adjacency
head_tri=idx[(pos[idx,1]>1.44).all(1)]
from scipy import sparse
def adjacency(tri,n):
 e=np.vstack([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); e=np.vstack([e,e[:,::-1]])
 A=sparse.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)); A.data[:]=1
 deg=np.asarray(A.sum(1)).ravel(); return A,deg
A,deg=adjacency(head_tri,len(pos))
for nm in morphs:
 m=morphs[nm]
 for _ in range(5):
  avg=A@m/np.maximum(deg,1)[:,None]; m=np.where((deg>0)[:,None],m*0.55+avg*0.45,m)
 morphs[nm]=m*face_mask[:,None]
# symmetrize (measured face is near-symmetric; transfer asymmetry is noise)
mtree=cKDTree(pos[face_sel]*np.array([-1,1,1]))
_,midx=mtree.query(pos[face_sel])
def mirror(m):
 out=np.zeros_like(m); mm=m[face_sel][midx]*np.array([-1,1,1]); out[face_sel]=mm; return out
for nm in list(morphs):
 if nm in ('blink_L','blink_R'): continue
 morphs[nm]=0.5*(morphs[nm]+mirror(morphs[nm]))
morphs['blink_R']=mirror(morphs['blink_L'])
# measured lip aperture: upper lip lifts, lower lip drops with AA/OH
up_lip=smoothstep(1.529,1.534,pos[:,1])*(1-smoothstep(1.540,1.548,pos[:,1]))*(1-smoothstep(0.020,0.032,np.abs(pos[:,0])))*smoothstep(0.035,0.05,pos[:,2])
lo_lip=(1-smoothstep(1.522,1.529,pos[:,1]))*smoothstep(1.510,1.518,pos[:,1])*(1-smoothstep(0.020,0.032,np.abs(pos[:,0])))*smoothstep(0.035,0.05,pos[:,2])
for nm,up,lo in [('AA',0.0030,0.0025),('OH',0.0025,0.0020)]:
 morphs[nm]=morphs[nm].copy(); morphs[nm][:,1]+=up*up_lip-lo*lo_lip
# ---- jaw mask + jaw_open morph (real jaw bone rotation field) ----
PIVOT=np.array([0.0,1.588,-0.005])
jaw_mask=(1-smoothstep(1.528,1.542,pos[:,1]))*smoothstep(1.435,1.470,pos[:,1]) \
 *(1-smoothstep(0.078,0.095,np.abs(pos[:,0])))*smoothstep(-0.085,-0.040,pos[:,2])
# jawline sides: partial up to TMJ height at back-side
side=(smoothstep(0.045,0.070,np.abs(pos[:,0]))*(1-smoothstep(1.545,1.585,pos[:,1]))
 *smoothstep(1.50,1.53,pos[:,1])*(1-smoothstep(-0.01,0.03,pos[:,2])))
jaw_mask=np.maximum(jaw_mask,0.55*side*(1-smoothstep(1.532,1.548,pos[:,1])))  # never steal skull y>=1.55 Head weight (headfix lock)
jaw_mask=np.clip(jaw_mask,0,1)
th_=np.deg2rad(16.0); Rx=np.array([[1,0,0],[0,np.cos(th_),-np.sin(th_)],[0,np.sin(th_),np.cos(th_)]])
jaw_delta=((pos-PIVOT)@Rx.T-(pos-PIVOT))*jaw_mask[:,None]
morphs['jaw_open']=jaw_delta
# ---- third eye (measured: painted pupil/sclera centroid ~(0,1.640,0.065), normal tilt ~11deg) ----
THIRD=np.array([-0.001,1.640,0.065])
ell3=((pos[:,0]-THIRD[0])/0.021)**2+((pos[:,1]-THIRD[1])/0.011)**2
protect=smoothstep(1.0,4.5,ell3)  # 0 inside third-eye field, 1 outside
for nm in morphs: morphs[nm]=morphs[nm]*protect[:,None]
g3=np.exp(-ell3*1.4)*smoothstep(0.03,0.05,pos[:,2])
b3=np.zeros_like(pos); b3[:,1]=-0.0042*g3; b3[:,2]=0.0012*g3
morphs['blink_3']=b3
order=['blink_L','blink_R','blink_3','jaw_open','AA','OH','OO','EE','MM','FV','smile','brow_raise','brow_furrow',
 'nose_wrinkle','nostril_flare','cheek_raise','jawline_tense','squint','mouth_seal']
for nm in order:
 m=morphs[nm]; print(nm,'max mm',round(float(np.linalg.norm(m,axis=1).max()*1000),2),
  'verts>0.5mm',int((np.linalg.norm(m,axis=1)>0.0005).sum()))
# ---- aperture cuts ----
cent=pos[idx].mean(1)
mouth_cut=((cent[:,0]/0.020)**2+((cent[:,1]-MOUTH_Y)/0.0016)**2<1)&(cent[:,2]>0.025)
eye_cut=np.zeros(len(idx),bool)
for sgn in (1,-1):
 eye_cut|=(((cent[:,0]-sgn*EYE_X)/0.014)**2+((cent[:,1]-EYE_Y)/0.006)**2<1)&(cent[:,2]>0.02)
third_cut=(((cent[:,0]-THIRD[0])/0.0165)**2+((cent[:,1]-THIRD[1])/0.0062)**2<1)&(cent[:,2]>0.03)
print('cut mouth tris',int(mouth_cut.sum()),'eye tris',int(eye_cut.sum()),'third tris',int(third_cut.sum()))
tri2=idx[~(mouth_cut|eye_cut|third_cut)]
# ---- reweight lower face Head->Jaw ----
ji2=ji.copy(); jw2=jw.copy()
head_w=np.zeros(len(pos))
for c in range(4): head_w+=np.where(ji[:,c]==HEAD,jw[:,c],0)
jaw_w=head_w*jaw_mask
# rebuild top-4 influences including jaw
cand_j=np.hstack([ji,np.full((len(pos),1),JAW)]); cand_w=np.hstack([jw,jaw_w[:,None]])
# reduce head weight in candidates
for c in range(4): cand_w[:,c]=np.where(cand_j[:,c]==HEAD,cand_w[:,c]*(1-jaw_mask),cand_w[:,c])
ordr=np.argsort(-cand_w,axis=1)[:,:4]
ji2=np.take_along_axis(cand_j,ordr,1); jw2=np.take_along_axis(cand_w,ordr,1)
jw2=jw2/np.maximum(jw2.sum(1,keepdims=True),1e-9)
# exact headfix preservation outside jaw field
_keep=jaw_mask<=0.001
ji2[_keep]=ji[_keep]; jw2[_keep]=jw[_keep]
print('jaw verts w>0.5',int((jaw_w>0.5).sum()),'w>0.1',int((jaw_w>0.1).sum()))
np.savez(D+'face_pack.npz',pos=pos,nrm=nrm,uv=uv,col=col,tri=tri2,ji=ji2,jw=jw2,jaw_w=jaw_w,
 jaw_mask=jaw_mask,face_mask=face_mask,order=np.array(order),
 **{f'morph_{nm}':morphs[nm].astype(np.float32) for nm in order})
print('saved face_pack')
