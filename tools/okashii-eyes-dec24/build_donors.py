# Interior donors: Kevin canonical GNM oral interior + GNM eyes/lids, fitted measured.
# Signed: Muse Fringe
import sys,json; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes-dec24/src')
import numpy as np
D='/home/hatch/workspace/wh-okashii-eyes-dec24/'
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
DY={2:0.017,4:0.014,8:0.006,9:0.006,10:0.004}  # upper interior raised behind upper lip at rest
for i,nm,bone in oral:
 v=oral_xform(kev[f'part{i}_verts'].astype(np.float64)); v[:,1]+=DY.get(i,0.0); v[:,2]-=0.018
 if i in (3,5,6): v[:,1]-=0.008
 f=kev[f'part{i}_faces'].astype(np.int64)
 c=kev[f'part{i}_cols'].astype(np.float64)
 if i in (4,5,6): c=c*0.72+c.mean(1,keepdims=True)*0.28  # desaturate gums/tongue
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
 keep=(ell<1.0)&(lv[:,2]>0.010)  # auto-sense: drop stray back-of-head donor verts
 remap=-np.ones(len(lv),int); remap[keep]=np.arange(keep.sum())
 lf2=lf[keep[lf].all(1)]; lf2=remap[lf2]
 lv2=lv[keep]; d2=delta[keep]
 # push lid slightly proud of globe along z, fade at rim
 lv2=lv2.copy(); lv2[:,2]+=0.0015*(1-ell[keep])  # original cleaner seat, no y raise
 c2=np.tile(np.array([0.63,0.43,0.34]),(len(lv2),1))*(0.96+0.04*(1-ell[keep]))[:,None]
 print('lid',side,'verts',len(lv2),'faces',len(lf2),'blink travel max mm',
  round(float(np.linalg.norm(d2,axis=1).max()*1000),2))
 parts.append(dict(name=f'GNM_LID_{side}',verts=lv2,faces=lf2,cols=c2,bone='Head',
  morphs={f'blink_{side}':d2}))

# --- THIRD EYE: real GNM donor geometry at measured forehead site (0,1.640,0.065) ---
# painted eye in base texture was lost in PR2139 flat proof; rebuild as geometry.
def subdivide(v,f,c,d=None):
    # one midpoint subdivision pass (lid topology quality; delta/color interpolated)
    edges={}
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in edges: edges[k]=len(vlist); vlist.append(0.5*(v[a]+v[b])); clist.append(0.5*(c[a]+c[b]));
        return edges[k]
    vlist=list(v); clist=list(c)
    dlist=list(d) if d is not None else None
    def midd(a,b):
        k=(min(a,b),max(a,b))
        return 0.5*(d[a]+d[b])
    # precompute edge mids with delta in sync
    em={}
    for a,b in np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]):
        k=(min(a,b),max(a,b))
        if k not in em:
            em[k]=len(vlist); vlist.append(0.5*(v[a]+v[b])); clist.append(0.5*(c[a]+c[b]))
            if d is not None: dlist.append(0.5*(d[a]+d[b]))
    nf=[]
    for a,b,cc in f:
        ab=em[(min(a,b),max(a,b))]; bc=em[(min(b,cc),max(b,cc))]; ca=em[(min(cc,a),max(cc,a))]
        nf += [[a,ab,ca],[ab,b,bc],[ca,bc,cc],[ab,bc,ca]]
    return (np.array(vlist),np.array(nf),np.array(clist),
            np.array(dlist) if d is not None else None)
# subdivide lower lids already in parts
for p in parts:
    if p['name'].startswith('GNM_LID_'):
        mn=list(p['morphs'])[0]
        v,f,c,d=subdivide(p['verts'],p['faces'],p['cols'],p['morphs'][mn])
        p['verts'],p['faces'],p['cols'],p['morphs'][mn]=v,f,c,d
        print('subdivided',p['name'],len(v),'verts',len(f),'faces')
THIRD=np.array([-0.001,1.640,0.0505]); tilt=np.deg2rad(-11.0)
Rx3=np.array([[1,0,0],[0,np.cos(tilt),-np.sin(tilt)],[0,np.sin(tilt),np.cos(tilt)]])
def third_xform(local):
    sc=local*np.array([1.18,0.95,0.92])
    return sc@Rx3.T+THIRD
used=pack['donor_eye_L_used']; f=pack['donor_eye_L_faces'].astype(np.int64)
ctr=np.array([0.0305,0.3035,0.0995]); es=1.12
loc=(gv[used]-ctr)*es; loc[:,0]*=1.12
v=third_xform(loc)
c=np.tile(np.array([0.92,0.90,0.88]),(len(v),1))
iris=groups['irises'][used]>0.3; pupil=groups['pupils'][used]>0.3
c[iris]=[0.16,0.09,0.05]; c[pupil]=[0.02,0.02,0.02]
rr=np.sqrt(loc[:,0]**2+loc[:,1]**2)
c[(rr<0.0068)&(loc[:,2]>0.008)]=[0.14,0.08,0.04]
c[(rr<0.0032)&(loc[:,2]>0.008)]=[0.02,0.02,0.02]
print('third eye verts',len(v),'bbox',v.min(0).round(4),v.max(0).round(4),'iris',int(iris.sum()))
parts.append(dict(name='GNM_EYE_3',verts=v,faces=f,cols=c,bone='Head',morphs={}))
vb=third_xform(loc*1.25+np.array([0,0,-0.016]))
parts.append(dict(name='GNM_SOCKET_3',verts=vb,faces=f,
  cols=np.tile(np.array([0.25,0.08,0.07]),(len(vb),1)),bone='Head',morphs={}))
lused=pack['donor_lid_L_used']; lf=pack['donor_lid_L_faces'].astype(np.int64)
lloc=(gv[lused]-ctr)*es
lv=third_xform(lloc)
delta=(pack['donorkey_blink_L'].astype(np.float64)[lused]*es)
delta[:,1]*=1.55; delta[:,0]*=1.18
delta=delta*np.array([1.0,0.95,0.92])@Rx3.T
ell=((lv[:,0]-THIRD[0])/0.028)**2+((lv[:,1]-THIRD[1])/0.0125)**2
keep=(ell<1.0)&(lv[:,2]>0.030)&(lv[:,1]>=THIRD[1]+0.0018)  # upper lid band only at rest: iris fully uncovered
remap=-np.ones(len(lv),int); remap[keep]=np.arange(keep.sum())
lf2=lf[keep[lf].all(1)]; lf2=remap[lf2]
lv2=lv[keep].copy(); d2=delta[keep]
lv2[:,2]+=0.0008*(1-ell[keep])-0.0012*ell[keep]  # seated on forehead skin (z~0.065), not proud patch; no y raise
fore_col=np.median(col[(np.abs(pos[:,0])<0.05)&(pos[:,1]>1.655)&(pos[:,1]<1.685)&(pos[:,2]>0.03)],axis=0)/255.0
print('forehead col',fore_col.round(3),'third lid verts',len(lv2),'travel mm',round(float(np.linalg.norm(d2,axis=1).max()*1000),2))
c3=np.tile(np.array([0.68,0.46,0.34]),(len(lv2),1))*(0.96+0.04*(1-ell[keep]))[:,None]
lv2,lf2,c3,d2=subdivide(lv2,lf2,c3,d2)
print('third lid subdivided',len(lv2),len(lf2))
parts.append(dict(name='GNM_LID_3',verts=lv2,faces=lf2,cols=c3,bone='Head',
  morphs={'blink_3':d2}))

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
