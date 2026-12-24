# Interior donors: Kevin canonical GNM oral interior + GNM eyes/lids, fitted measured.
# Signed: Muse Fringe
import sys,json; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
import numpy as np
D='/home/hatch/workspace/wh-okashii-face-dec24/'
face=np.load(D+'face_pack.npz'); pos=face['pos']; col=face['col']
kev=np.load('/home/hatch/workspace/god-molecule-kevin-canonical-dec23/KEVIN_CANONICAL.npz',allow_pickle=False)
pack=np.load('/home/hatch/workspace/god-molecule-peanut-gnm-dec22/gnm_donor_pack.npz',allow_pickle=False)
gnm=np.load('/home/hatch/workspace/god-molecule-wave5-gnm/data/gnm_head.npz',allow_pickle=False)
gv=pack['gnm_verts'].astype(np.float64)
parts=[]  # name, verts, faces, cols(0..1), bone('Head'/'Jaw'), morphs dict
# --- oral: Kevin frame x=front,y=lat,z=up -> ok x=lat,y=up,z=front, s=0.92
s=0.92; t=np.array([-0.0032,0.8841,-0.0701])
def oral_xform(v): return s*np.c_[v[:,1],v[:,2],v[:,0]]+t
def oral_delta(d): return s*np.c_[d[:,1],d[:,2],d[:,0]]
oral=[(2,'GNM_TEETH_UPPER','Head'),(3,'GNM_TEETH_LOWER','Jaw'),(4,'GNM_GUMS_UPPER','Head'),
 (5,'GNM_GUMS_LOWER','Jaw'),(6,'GNM_TONGUE','Jaw'),(7,'GNM_MOUTH_SOCK','Jaw'),
 (8,'GNM_SOFT_PALATE','Head'),(9,'GNM_UVULA','Head'),(10,'GNM_PHARYNX','Head')]
DY={2:0.010,4:0.010,8:0.006,9:0.006,10:0.004}  # upper interior raised behind upper lip at rest
for i,nm,bone in oral:
 v=oral_xform(kev[f'part{i}_verts'].astype(np.float64)); v[:,1]+=DY.get(i,0.0); f=kev[f'part{i}_faces'].astype(np.int64)
 c=kev[f'part{i}_cols'].astype(np.float64)
 morphs={}
 for k in kev.files:
  if k.startswith(f'part{i}_morph_'):
   morphs[k.split('_morph_')[1]]=oral_delta(kev[k].astype(np.float64))
 parts.append(dict(name=nm,verts=v,faces=f,cols=c,bone=bone,morphs=morphs))
 print(nm,len(v),'bbox',v.min(0).round(3),v.max(0).round(3),'morphs',list(morphs))
# --- eyes + lids from GNM donor pack
groups={n:gnm['vertex_groups'][i] for i,n in enumerate(gnm['vertex_group_names'])}
skin_col=np.median(col[(np.abs(pos[:,0])<0.06)&(pos[:,1]>1.58)&(pos[:,1]<1.64)&(pos[:,2]>0.03)],axis=0)/255.0
print('skin col sample',skin_col.round(3))
for side,sgn in [('L',1),('R',-1)]:
 used=pack[f'donor_eye_{side}_used']; f=pack[f'donor_eye_{side}_faces'].astype(np.int64)
 v0=gv[used]; ctr=np.array([sgn*0.0305,0.3035,0.0995]); es=1.12
 v=(v0-ctr)*es+np.array([sgn*0.038,1.596,0.036])
 c=np.tile(np.array([0.92,0.90,0.88]),(len(v),1))
 iris=groups['irises'][used]>0.3; pupil=groups['pupils'][used]>0.3
 c[iris]=[0.16,0.09,0.05]; c[pupil]=[0.02,0.02,0.02]
 rr=np.sqrt((v[:,0]-sgn*0.038)**2+(v[:,1]-1.596)**2)
 c[(rr<0.0062)&(v[:,2]>0.044)]=[0.14,0.08,0.04]
 c[(rr<0.0029)&(v[:,2]>0.044)]=[0.02,0.02,0.02]
 print('eye',side,'iris verts',int(iris.sum()),'pupil',int(pupil.sum()),'front z',v[:,2].max().round(4))
 parts.append(dict(name=f'GNM_EYE_{side}',verts=v,faces=f,cols=c,bone='Head',morphs={}))
 # socket backing: donor globe scaled 1.3, pushed back, dark
 vb=(v-np.array([sgn*0.038,1.596,0.036]))*1.3+np.array([sgn*0.038,1.596,0.028])
 parts.append(dict(name=f'GNM_SOCKET_{side}',verts=vb,faces=f,
  cols=np.tile(np.array([0.25,0.08,0.07]),(len(vb),1)),bone='Head',morphs={}))
 # lid patch trimmed to eye region
 lused=pack[f'donor_lid_{side}_used']; lf=pack[f'donor_lid_{side}_faces'].astype(np.int64)
 lv0=gv[lused]; lv=(lv0-ctr)*es+np.array([sgn*0.038,1.596,0.036])
 delta=pack[f'donorkey_blink_{side}'].astype(np.float64)[lused]*es
 delta[:,1]*=1.35  # whole-eye closure travel (Peanut 84% defect fix)
 ell=((lv[:,0]-sgn*0.038)/0.022)**2+((lv[:,1]-1.596)/0.0125)**2
 keep=ell<1.0
 remap=-np.ones(len(lv),int); remap[keep]=np.arange(keep.sum())
 lf2=lf[keep[lf].all(1)]; lf2=remap[lf2]
 lv2=lv[keep]; d2=delta[keep]
 # push lid slightly proud of globe along z, fade at rim
 lv2=lv2.copy(); lv2[:,2]+=0.0015*(1-ell[keep])
 c2=np.tile(np.clip(skin_col*1.02,0,1),(len(lv2),1))
 print('lid',side,'verts',len(lv2),'faces',len(lf2),'blink travel max mm',
  round(float(np.linalg.norm(d2,axis=1).max()*1000),2))
 parts.append(dict(name=f'GNM_LID_{side}',verts=lv2,faces=lf2,cols=c2,bone='Head',
  morphs={f'blink_{side}':d2}))
# save
out={}; meta=[]
for i,p in enumerate(parts):
 out[f'p{i}_verts']=p['verts'].astype(np.float32); out[f'p{i}_faces']=p['faces'].astype(np.int32)
 out[f'p{i}_cols']=p['cols'].astype(np.float32)
 for mn,md in p['morphs'].items(): out[f'p{i}_morph_{mn}']=md.astype(np.float32)
 meta.append(dict(name=p['name'],bone=p['bone'],morphs=list(p['morphs'].keys())))
out['meta']=np.array([json.dumps(meta)])
np.savez(D+'donor_pack.npz',**out)
print('parts',len(parts),'total verts',sum(len(p['verts']) for p in parts))
