# Eyes10 mouthline: move mouth aperture DOWN onto computed source painted
# mouth line. Owner Dec24 14:48 CST: aperture a few units too high, mouth
# line not fully across actual mouth line, three lips from extra aperture;
# compute where mouth line should be, move aperture down right there on
# rig+texture+model, do not redo from scratch.
# Measured: painted line (source uncut skin, texture raster) y~1527.0mm;
# aperture center (roll upper/lower lines) y~1528.95mm center, corners
# 1529.75 -> aperture +1.95mm too high center, +2.7mm corners; painted
# dark line sat at aperture BOTTOM edge = extra lip band.
# Fix (minimal move on eyes9): dy(x)=painted(x)-aperture_center(x) applied
# to skin aperture boundary band (feather 7mm, UV-compensated per-island
# local Jacobian so source paint stays spatial), lip roll (+UV comp),
# teeth/gums/tongue/sock/palate/uvula/pharynx (same dy(x), seating and
# cavity depth preserved exactly), jaw weights repainted sensing new
# line (upper lip 100% Head). Morphs/animation/materials/lids untouched.
# Signed: Muse Fringe
import sys, io, json, struct, hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/src')
from glb import *
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

SRC='/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/okashii-eyes9.glb'
SOURCE='/home/hatch/workspace/western-heart-okashii-fix-dec23/okashii-fixed.glb'
D='/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/'
OUT=D+'okashii-eyes10.glb'
j,b=load(SRC); b=bytearray(b)
nodes={n['name']:n for n in j['nodes'] if 'name' in n}
def prim(n): return j['meshes'][nodes[n]['mesh']]['primitives'][0]
def get(n,a): return acc(j,bytes(b),prim(n)['attributes'][a])
def patch(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=np.ascontiguousarray(arr).tobytes(); b[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).astype(float).tolist(); a['max']=arr.max(0).astype(float).tolist()

skin=get('OkashiiGyoza','POSITION').astype(float)
skuv=get('OkashiiGyoza','TEXCOORD_0').astype(float)
skn=get('OkashiiGyoza','NORMAL').astype(float)
tri=acc(j,bytes(b),prim('OkashiiGyoza')['indices']).ravel().astype(int).reshape(-1,3)

# ---------- 1. compute painted mouth line from SOURCE uncut skin ----------
js,bs=load(SOURCE)
prs=js['meshes'][0]['primitives'][0]
spos=acc(js,bs,prs['attributes']['POSITION']).astype(float)
suv=acc(js,bs,prs['attributes']['TEXCOORD_0']).astype(float)
snrm=acc(js,bs,prs['attributes']['NORMAL']).astype(float)
stri=acc(js,bs,prs['indices']).ravel().astype(int).reshape(-1,3)
bv=js['bufferViews'][js['images'][0]['bufferView']]
tex=np.asarray(Image.open(io.BytesIO(bs[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')).astype(float)
def sample_tex(uvs):
    x=np.clip((uvs[:,0]%1)*(tex.shape[1]-1),0,tex.shape[1]-1); y=np.clip((uvs[:,1]%1)*(tex.shape[0]-1),0,tex.shape[0]-1)
    x0=x.astype(int); y0=y.astype(int); x1=np.minimum(x0+1,tex.shape[1]-1); y1=np.minimum(y0+1,tex.shape[0]-1)
    fx=(x-x0)[:,None]; fy=(y-y0)[:,None]
    return tex[y0,x0]*(1-fx)*(1-fy)+tex[y0,x1]*fx*(1-fy)+tex[y1,x0]*(1-fx)*fy+tex[y1,x1]*fx*fy
# raster front mouth skin 0.1mm
xr,yr,res=(-0.030,0.030),(1.505,1.555),0.0001
W=int((xr[1]-xr[0])/res); H=int((yr[1]-yr[0])/res)
img=np.full((H,W,3),np.nan); zbuf=np.full((H,W),-1e9)
cent=spos[stri].mean(1)
mt=stri[(np.abs(cent[:,0])<0.035)&(cent[:,1]>1.495)&(cent[:,1]<1.565)&(cent[:,2]>0.03)]
for a_,b_,c_ in mt:
    P=spos[[a_,b_,c_]]; U=suv[[a_,b_,c_]]
    if snrm[[a_,b_,c_],2].mean()<0.2: continue
    px=(P[:,0]-xr[0])/res; py=(P[:,1]-yr[0])/res
    x0,x1=int(max(0,np.floor(px.min()))),int(min(W-1,np.ceil(px.max())))
    y0,y1=int(max(0,np.floor(py.min()))),int(min(H-1,np.ceil(py.max())))
    if x1<x0 or y1<y0: continue
    xs,ys=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5)
    d=(py[1]-py[2])*(px[0]-px[2])+(px[2]-px[1])*(py[0]-py[2])
    if abs(d)<1e-9: continue
    wa=((py[1]-py[2])*(xs-px[2])+(px[2]-px[1])*(ys-py[2]))/d
    wb=((py[2]-py[0])*(xs-px[2])+(px[0]-px[2])*(ys-py[2]))/d; wc=1-wa-wb
    inside=(wa>=-0.01)&(wb>=-0.01)&(wc>=-0.01)
    if not inside.any(): continue
    zz=wa*P[0,2]+wb*P[1,2]+wc*P[2,2]
    uu=wa*U[0,0]+wb*U[1,0]+wc*U[2,0]; vv=wa*U[0,1]+wb*U[1,1]+wc*U[2,1]
    sub=zbuf[y0:y1+1,x0:x1+1]; upd=inside&(zz>sub)
    if not upd.any(): continue
    img[y0:y1+1,x0:x1+1][upd]=sample_tex(np.c_[uu[upd],vv[upd]]); sub[upd]=zz[upd]
lum=np.nanmean(img,axis=2); red=img[:,:,0]-0.5*(img[:,:,1]+img[:,:,2])
score=(200-lum)+1.5*np.maximum(red-20,0)
ys_mm=(yr[0]+(np.arange(H)+0.5)*res)*1000
rows=np.where((ys_mm>1518)&(ys_mm<1542))[0]
painted={}
for xmm in range(-18,19):
    cx=int((xmm/1000-xr[0])/res); prof=np.nanmean(score[rows][:,cx-5:cx+6],axis=1)
    prof=np.convolve(np.nan_to_num(prof),np.ones(5)/5,mode='same')
    painted[xmm]=float(ys_mm[rows[np.nanargmax(prof)]])
# symmetrize + even quadratic fit |x|<=16
xs_fit=np.arange(0,17); ys_fit=np.array([0.5*(painted[int(x)]+painted[int(-x)]) if x else painted[0] for x in xs_fit])
coef=np.polyfit(xs_fit**2,ys_fit,1)  # y = coef0*x^2+coef1 (mm)
def painted_y_mm(xmm): return coef[0]*np.clip(np.abs(xmm),0,19.2)**2+coef[1]
print('painted per-x mm',{k:round(v,1) for k,v in painted.items()})
print('painted fit y=%.3f+%.5f*x^2  resid max %.2fmm'%(coef[1],coef[0],np.abs(np.polyval(coef,xs_fit**2)-ys_fit).max()))

# ---------- 2. aperture center curve from lip roll lines ----------
roll=get('GNM_LIP_ROLL','POSITION').astype(float); NC=97
up_line=roll[1*NC:2*NC]; lo_line=roll[5*NC:6*NC]
ap_x=up_line[:,0]*1000; ap_center=0.5*(up_line[:,1]+lo_line[:,1])*1000
# symmetrize center curve
ap_center_sym=0.5*(ap_center+ap_center[::-1])
def dy_mm(xmm):
    c=np.interp(np.clip(xmm,ap_x.min(),ap_x.max()),ap_x,ap_center_sym)
    return painted_y_mm(xmm)-c
for xmm in range(-18,19,3):
    c=np.interp(xmm,ap_x,ap_center_sym)
    print(f'x={xmm:+3d} painted {painted_y_mm(xmm):.2f} aperture_center {c:.2f} offset {c-painted_y_mm(xmm):+.2f}mm dy {dy_mm(xmm):+.2f}mm')
offset_center=float(np.interp(0,ap_x,ap_center_sym)-painted_y_mm(0))
print('OFFSET center aperture-painted mm',round(offset_center,3))

# ---------- 3. skin boundary band shift + UV compensation ----------
key=np.round(skin/0.0001).astype(np.int64)
uniq,inv=np.unique(key,axis=0,return_inverse=True)
wp=np.zeros((len(uniq),3)); np.add.at(wp,inv,skin); wp/=np.bincount(inv)[:,None]
wtri=inv[tri]; wtri=wtri[(wtri[:,0]!=wtri[:,1])&(wtri[:,1]!=wtri[:,2])&(wtri[:,0]!=wtri[:,2])]
e=np.vstack([wtri[:,[0,1]],wtri[:,[1,2]],wtri[:,[2,0]]]); e=np.sort(e,axis=1)
eu,cnt=np.unique(e,axis=0,return_counts=True); bv_all=np.unique(eu[cnt==1]); q=wp[bv_all]
mouth_bv=bv_all[(np.abs(q[:,0])<0.028)&(q[:,1]>1.515)&(q[:,1]<1.545)&(q[:,2]>0.040)]
print('welded mouth boundary verts',len(mouth_bv),'y mm',round(float(wp[mouth_bv,1].min()*1000),1),round(float(wp[mouth_bv,1].max()*1000),1))
d_bnd,_=cKDTree(wp[mouth_bv]).query(wp)
w_weld=np.clip(1-d_bnd/0.007,0,1)**2
w_skin=w_weld[inv]
# only front mouth region moves
gate=(np.abs(skin[:,0])<0.040)&(skin[:,1]>1.495)&(skin[:,1]<1.560)&(skin[:,2]>0.028)
w_skin=np.where(gate,w_skin,0.0)
dy_skin=dy_mm(skin[:,0]*1000)/1000.0*w_skin
skin_new=skin.copy(); skin_new[:,1]+=dy_skin
print('skin verts moved >0.1mm',int((np.abs(dy_skin)>0.0001).sum()),'max |dy| mm',round(float(np.abs(dy_skin).max()*1000),2))
# UV compensation: local per-island Jacobian dUV/dy (paint stays spatial)
uv_new=skuv.copy()
moved=np.where(np.abs(dy_skin)>0.00002)[0]
mouth_idx=np.where(gate&(skin[:,2]>0.035))[0]
tree=cKDTree(skin[mouth_idx,:2])
for i in moved:
    _,nn=tree.query(skin[i,:2],k=40)
    cand=mouth_idx[nn]
    same=cand[np.linalg.norm(skuv[cand]-skuv[i],axis=1)<0.05]
    if len(same)<8: same=cand[:12]
    A=np.c_[skin[same,0]-skin[i,0],skin[same,1]-skin[i,1],np.ones(len(same))]
    sol,*_=np.linalg.lstsq(A,skuv[same]-skuv[i],rcond=None)
    duv=sol[1]*dy_skin[i]
    n=np.linalg.norm(duv)
    if n>0.004: duv*=0.004/n
    uv_new[i]=skuv[i]+duv
print('uv compensated verts',len(moved),'max |duv|',round(float(np.linalg.norm(uv_new-skuv,axis=1).max()),5))
patch(prim('OkashiiGyoza')['attributes']['POSITION'],skin_new.astype(np.float32))
patch(prim('OkashiiGyoza')['attributes']['TEXCOORD_0'],uv_new.astype(np.float32))
# skin normals recompute (smooth), report change outside mouth
def smooth_normals(P,T):
    N=np.zeros_like(P); fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3): np.add.at(N,T[:,k],fn)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
_sm=smooth_normals(skin_new,tri)
skn_new=skn.copy()
_valid=gate&(np.linalg.norm(_sm,axis=1)>0.5)
skn_new[_valid]=_sm[_valid]
outside=~gate
ang=np.degrees(np.arccos(np.clip((skn*skn_new).sum(1),-1,1)))
print('skin normal change deg outside mouth max',round(float(ang[outside].max()),3),'inside max',round(float(ang[gate].max()),2))
patch(prim('OkashiiGyoza')['attributes']['NORMAL'],skn_new.astype(np.float32))

# ---------- 4. lip roll + interior shift dy(x) ----------
fm=(np.abs(skin[:,0])<0.03)&(skin[:,1]>1.51)&(skin[:,1]<1.55)&(skin[:,2]>0.05)&(skuv[:,0]>0.84)&(skuv[:,1]>0.50)
X=np.c_[skin[fm,0],skin[fm,1]-1.529,np.ones(fm.sum())]
icoef,*_=np.linalg.lstsq(X,skuv[fm],rcond=None)
roll_dy=dy_mm(roll[:,0]*1000)/1000.0
roll_new=roll.copy(); roll_new[:,1]+=roll_dy
ruv=get('GNM_LIP_ROLL','TEXCOORD_0').astype(float)
ruv_new=ruv+np.outer(roll_dy,icoef[1])
patch(prim('GNM_LIP_ROLL')['attributes']['POSITION'],roll_new.astype(np.float32))
patch(prim('GNM_LIP_ROLL')['attributes']['TEXCOORD_0'],ruv_new.astype(np.float32))
print('roll dy center/corner mm',round(float(roll_dy[NC//2]*1000),2),round(float(roll_dy[0]*1000),2))
interior={}
for name in ['GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_GUMS_UPPER','GNM_GUMS_LOWER','GNM_TONGUE',
             'GNM_MOUTH_SOCK','GNM_SOFT_PALATE','GNM_UVULA','GNM_PHARYNX']:
    p=get(name,'POSITION').astype(float)
    p[:,1]+=dy_mm(p[:,0]*1000)/1000.0
    patch(prim(name)['attributes']['POSITION'],p.astype(np.float32))
    interior[name]={'y_mm':[float(p[:,1].min()*1000),float(p[:,1].max()*1000)],'front_z_mm':float(p[:,2].max()*1000)}
    print(name,'y mm',np.round([p[:,1].min()*1000,p[:,1].max()*1000],1),'front z',round(float(p[:,2].max()*1000),1))

# ---------- 5. jaw weights repainted sensing NEW painted line ----------
ji=get('OkashiiGyoza','JOINTS_0').copy(); jw=get('OkashiiGyoza','WEIGHTS_0').astype(float)
jn=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
HEAD,JAW=jn.index('Head'),jn.index('Jaw')
def wof(k): return np.where(ji==k,jw,0).sum(1)
jaw0=wof(JAW)
line_y=painted_y_mm(skin_new[:,0]*1000)/1000.0
band=(np.abs(skin_new[:,0])<0.045)&(skin_new[:,1]>1.495)&(skin_new[:,1]<1.560)&(skin_new[:,2]>0.030)
t=np.clip((line_y+0.0008-skin_new[:,1])/0.0078,0,1); jaw_t=t*t*(3-2*t)
fx=np.clip((0.045-np.abs(skin_new[:,0]))/0.012,0,1)
fy=np.clip((skin_new[:,1]-1.495)/0.010,0,1)*np.clip((1.560-skin_new[:,1])/0.010,0,1)
fz=np.clip((skin_new[:,2]-0.030)/0.015,0,1); fade=np.minimum(np.minimum(fx,fy),fz)
jaw_new=jaw0.copy(); jaw_new[band]=jaw0[band]*(1-fade[band])+jaw_t[band]*fade[band]
for _ in range(3):
    accv=np.zeros(len(skin_new)); cntv=np.zeros(len(skin_new))
    for c in range(3):
        np.add.at(accv,tri[:,c],jaw_new[tri].sum(1)-jaw_new[tri[:,c]]); np.add.at(cntv,tri[:,c],2)
    avg=np.divide(accv,cntv,out=jaw_new.copy(),where=cntv>0)
    m=band&(fade>0.5); jaw_new[m]=0.55*jaw_new[m]+0.45*avg[m]
jaw_new=np.clip(jaw_new,0,1)
upper=(skin_new[:,1]>line_y+0.0008)&(np.abs(skin_new[:,0])<0.030)&(skin_new[:,2]>0.040)&(skin_new[:,1]<1.560)
jaw_new[upper]=0.0
changed=np.abs(jaw_new-jaw0)>0.001
print('weights changed',int(changed.sum()),'upper-lip jaw max after',float(jaw_new[upper].max()))
for i in np.where(changed)[0]:
    others=[(ji[i,k],jw[i,k]) for k in range(4) if ji[i,k] not in (HEAD,JAW) and jw[i,k]>0]
    o=sum(w for _,w in others); scale=(1-jaw_new[i])
    slots=[(JAW,jaw_new[i]),(HEAD,scale*(1-o))]+[(k_,scale*w) for k_,w in others]
    slots=sorted(slots,key=lambda s:-s[1])[:4]; tot=sum(w for _,w in slots)
    for k in range(4):
        ji[i,k],jw[i,k]=(slots[k][0],slots[k][1]/tot) if k<len(slots) else (0,0.0)
patch(prim('OkashiiGyoza')['attributes']['JOINTS_0'],ji.astype(np.uint16))
patch(prim('OkashiiGyoza')['attributes']['WEIGHTS_0'],jw.astype(np.float32))

jb=json.dumps(j).encode(); jb+=b' '*((4-len(jb)%4)%4)
bb=bytes(b); bb+=b'\0'*((4-len(bb)%4)%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bb),b'BIN\0')+bb
open(OUT,'wb').write(out); sha=hashlib.sha256(out).hexdigest()
print('eyes10',OUT,len(out),sha)
new_center=float(0.5*(roll_new[1*NC+NC//2,1]+roll_new[5*NC+NC//2,1])*1000)
json.dump({'model_sha256':sha,'model_bytes':len(out),
 'painted_line_fit_mm':{'a':float(coef[1]),'b_per_mm2':float(coef[0])},
 'painted_per_x_mm':{str(k):v for k,v in painted.items()},
 'aperture_center_before_mm':float(np.interp(0,ap_x,ap_center_sym)),
 'offset_before_mm':offset_center,
 'dy_center_mm':float(dy_mm(0)),'dy_corner_mm':float(dy_mm(19.2)),
 'aperture_center_after_mm':new_center,
 'offset_after_mm':new_center-float(painted_y_mm(0)),
 'skin_verts_moved_gt_0.1mm':int((np.abs(dy_skin)>0.0001).sum()),
 'weights_changed':int(changed.sum()),'upper_lip_jaw_max':float(jaw_new[upper].max()),
 'interior':interior},open(D+'build_report.json','w'),indent=1)
