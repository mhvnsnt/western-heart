# Interior donors: Kevin canonical GNM oral interior + GNM eyes/lids, fitted measured.
# Signed: Muse Fringe
import sys,json; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes2-dec24/src')
import numpy as np
D='/home/hatch/workspace/wh-okashii-eyes2-dec24/'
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
DY={2:0.021,4:0.019,8:0.006,9:0.006,10:0.004}  # upper teeth/gums raised+back: hidden at rest (Dec24 lip fix)  # upper interior raised behind upper lip at rest
for i,nm,bone in oral:
 v=oral_xform(kev[f'part{i}_verts'].astype(np.float64)); v[:,1]+=DY.get(i,0.0); v[:,2]-=0.018+(0.007 if i in (2,4) else 0.0)
 if i in (3,5,6): v[:,1]-=0.008
 if i==6: v[:,2]+=0.010; v[:,1]+=0.004  # tongue visible in AA, not black hole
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
# --- source-texture skin field (owner Dec24: lids/lip from his source texture) ---
from scipy.spatial import cKDTree as _KD
_skin_m=(col[:,0]>col[:,1])&(col[:,1]>col[:,2])&(col.mean(1)>115)&(col.mean(1)<225)&(pos[:,2]>0.02)&(pos[:,1]>1.44)&(np.abs(pos[:,0])<0.11)  # well-lit head skin only
_skin_xy=pos[_skin_m][:,:2]; _skin_c=col[_skin_m]/255.0; _skin_tree=_KD(_skin_xy)
_front_m=pos[:,2]>0.02; _front_tree=_KD(pos[_front_m][:,:2]); _front_z=pos[_front_m][:,2]
_lip_m=(col[:,0]>100)&(col[:,0]>col[:,1]+15)&(pos[:,2]>0.03)&(pos[:,1]>1.50)&(pos[:,1]<1.56)
_lip_tree=_KD(pos[_lip_m][:,:2]); _lip_c=col[_lip_m]/255.0
def _idw(tree,vals,xy,k=14,pw=2.0):
    d,idx=tree.query(xy,k=k); w=1.0/(d+0.0015)**pw; w/=w.sum(1,keepdims=True)
    return np.einsum('nk,nkd->nd',w,vals[idx]) if vals.ndim>1 else np.einsum('nk,nk->n',w,vals[idx])
def _sat(c,f=1.14,dark=0.98):
    m=c.mean(1,keepdims=True); return np.clip((m+(c-m)*f)*dark,0,1)
def skin_color_at(xy): return _sat(_idw(_skin_tree,_skin_c,np.atleast_2d(xy),k=42,pw=1.1))
def lip_color_at(xy):
    a=_idw(_lip_tree,_lip_c,np.atleast_2d(xy)); b=skin_color_at(xy)
    return _sat(0.55*a+0.45*b,1.08,0.98)
def surface_z(xy): return _idw(_front_tree,_front_z,np.atleast_2d(xy),k=36,pw=1.0)  # smooth, no bump mottling
print('skin field verts',int(_skin_m.sum()),'lip field',int(_lip_m.sum()))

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
 lv2=lv[keep].copy(); d2=delta[keep]
 _ell=ell[keep]; _rim=_ell>0.72
 _sc=np.ones(len(lv2)); _sc[_rim]=1.0/np.sqrt(_ell[_rim])
 _blend=np.clip((_ell-0.72)/0.28,0,1)*0.85
 lv2[:,0]=sgn*0.038+(lv2[:,0]-sgn*0.038)*(1-_blend+_blend*_sc)
 lv2[:,1]=1.596+(lv2[:,1]-1.596)*(1-_blend+_blend*_sc)
 # push lid slightly proud of globe along z, fade at rim
 lv2=lv2.copy(); lv2[:,2]+=0.0004*(1-ell[keep])  # original cleaner seat, no y raise
 c2=skin_color_at(lv2[:,:2])*(0.97+0.03*(1-ell[keep]))[:,None]  # source-texture skin, per-vertex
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

# --- THIRD EYE v2 (owner Dec24): geometry fills FULL painted extent top->bottom.
# Measured painted eye y 1.6296..1.6509 (samples), center 1.640; old globe visible
# only top half through 6.2mm aperture, painted lower half showed below it.
THIRD=np.array([-0.001,1.640,0.065]); HW,HH=0.0198,0.0104  # almond half w/h: y 1.6292..1.6508
def almond_grid(cx,cy,hw,hh,nx=65,ny=33):
    xs=np.linspace(cx-hw,cx+hw,nx); ys=np.linspace(cy-hh,cy+hh,ny)
    gx,gy=np.meshgrid(xs,ys); r2=((gx-cx)/hw)**2+((gy-cy)/hh)**2
    keep=r2<=1.0; idx=-np.ones(gx.shape,int); idx[keep]=np.arange(keep.sum())
    faces=[]
    for a in range(ny-1):
        for b in range(nx-1):
            q=[idx[a,b],idx[a,b+1],idx[a+1,b+1],idx[a+1,b]]
            if min(q)>=0: faces += [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
    return np.c_[gx[keep],gy[keep]],np.array(faces),r2[keep]
xy,f,r2=almond_grid(THIRD[0],THIRD[1],HW,HH)
z=surface_z(xy)+0.0005+0.0030*(1-r2)  # seated on forehead, gentle dome, covers paint fully
v=np.c_[xy,z]
rr=np.sqrt((xy[:,0]-THIRD[0])**2+((xy[:,1]-THIRD[1])*1.25)**2)
c=np.tile(np.array([0.88,0.84,0.80]),(len(v),1))*(0.82+0.18*(1-r2))[:,None]
c[rr<0.0072]=[0.30,0.13,0.07]; c[rr<0.0062]=[0.16,0.08,0.04]; c[rr<0.0031]=[0.02,0.02,0.02]
edge=r2>0.90; c[edge]=0.75*c[edge]+0.25*np.array([0.45,0.24,0.18])  # limbal/rim shading
print('third eye full-fill verts',len(v),'y',v[:,1].min().round(4),v[:,1].max().round(4),'x',v[:,0].min().round(4),v[:,0].max().round(4))
parts.append(dict(name='GNM_EYE_3',verts=v,faces=f,cols=c,bone='Head',morphs={}))
xyb,fb,r2b=almond_grid(THIRD[0],THIRD[1],HW*1.07,HH*1.12)
vb=np.c_[xyb,surface_z(xyb)+0.0004]
parts.append(dict(name='GNM_SOCKET_3',verts=vb,faces=fb,
  cols=np.tile(np.array([0.30,0.12,0.10]),(len(vb),1)),bone='Head',morphs={}))
# third lid: full almond skin patch, rest shifted up (top band only, iris uncovered),
# blink slides down covering to BELOW painted bottom (full fill, owner Dec24)
xyl,fl,r2l=almond_grid(THIRD[0],THIRD[1]+0.0165,HW,HH)  # rest bottom 1.6452: top band only, iris uncovered
zl=surface_z(xyl)+0.0003+0.0019*(1-r2l)**1.5
vl=np.c_[xyl,zl]
cl=skin_color_at(xyl)*(0.97+0.03*(1-r2l))[:,None]  # source-texture forehead skin
travel=0.0165  # lid center lands on eye center; blinked bottom 1.6290 covers eye bottom 1.6292
dl=np.zeros_like(vl); dl[:,1]=-travel
_xyd=xyl.copy(); _xyd[:,1]-=travel; dl[:,2]=(surface_z(_xyd)-surface_z(xyl))+0.0018  # follow forehead curvature down, stay proud of eye dome
print('third lid verts',len(vl),'rest y',vl[:,1].min().round(4),vl[:,1].max().round(4),
      'blinked bottom',round(float(vl[:,1].min()-travel),4),'eye bottom',round(float(THIRD[1]-HH),4))
parts.append(dict(name='GNM_LID_3',verts=vl,faces=fl,cols=cl,bone='Head',morphs={'blink_3':dl}))

# --- UPPER LIP volume patch (owner Dec24: top lip flattened, jagged triangles) ---
# Smooth roll conforming source surface + dome volume, source-texture lip color,
# bottom edge = smooth mouth curve covering jagged aperture edge. Talk morphs lift it.
nx,ny=73,25; xs=np.linspace(-0.027,0.027,nx); vs=np.linspace(-0.20,1,ny)  # bottom flap seals mouth slit at rest; AA lifts it
gx,gv=np.meshgrid(xs,vs)
mouth_y=1.5295+0.0035*(gx/0.027)**2          # mouth line curves up at corners
gx=gx*(1-0.30*np.clip(gv,0,1))*(0.72+0.28*np.sin(np.pi*np.clip((gv+0.20)/1.20,0,1))**0.6)  # taper toward philtrum, no rectangle
gy=mouth_y+gv*0.0115*(1-0.45*(gx/0.027)**2)  # stay below mustache # band up over upper lip
xy=np.c_[gx.ravel(),gy.ravel()]; vv=gv.ravel(); xx=gx.ravel()
vol=0.0023*np.sin(np.pi*np.clip(vv,0,1))**1.2*(1-(xx/0.027)**2)  # lip roll volume, feathered edges
z=surface_z(xy)+0.0011*(1-(xx/0.027)**2)*np.sin(np.pi*np.clip((vv+0.20)/1.20,0,1))**0.7+vol
vlip=np.c_[xy,z]
clip=lip_color_at(xy)
# blend top rows into skin so patch disappears into philtrum
sk=skin_color_at(xy)
edge_f=np.clip(np.abs(xx)/0.027,0,1)**3; top_f=np.clip((vv-0.45)/0.55,0,1)
blend=np.maximum(edge_f,top_f)[:,None]  # feather all edges into source skin
clip=clip*(1-blend)+sk*blend
faces=[]
for a in range(ny-1):
    for b in range(nx-1):
        q=[a*nx+b,a*nx+b+1,(a+1)*nx+b+1,(a+1)*nx+b]
        faces += [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
fl2=np.array(faces)
def lip_morph(dy_bot,dz,purse=0.0,corner=0.0):
    d=np.zeros_like(vlip); fall=(1-vv)**1.5
    d[:,1]=dy_bot*fall+corner*(xx/0.027)**2*(1-vv)
    d[:,2]=dz*fall+0.0015*np.sin(np.pi*vv)*(1-(xx/0.027)**2)
    d[:,0]=-purse*xx*(1-vv)
    return d
lip_morphs={'AA':lip_morph(0.0032,0.0008),'OH':lip_morph(0.0026,0.0018,0.18),
 'OO':lip_morph(0.0012,0.0028,0.38),'EE':lip_morph(0.0006,0.0002,-0.12,0.0012),
 'MM':lip_morph(-0.0008,-0.0004),'FV':lip_morph(0.0004,-0.0006),
 'smile':lip_morph(0.0004,0.0002,-0.10,0.0022),'mouth_seal':lip_morph(-0.0010,0.0006)}
print('upper lip patch verts',len(vlip),'y',vlip[:,1].min().round(4),vlip[:,1].max().round(4),
      'zmax',vlip[:,2].max().round(4),'vol mm',round(float(vol.max()*1000),2))
parts.append(dict(name='GNM_LIP_UPPER',verts=vlip,faces=fl2,cols=clip,bone='Head',morphs=lip_morphs))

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
