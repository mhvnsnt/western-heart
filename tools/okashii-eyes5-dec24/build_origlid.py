# Okashii eyes5: original forehead eyelid line moves (skin blink_3 morph),
# procedural LID_3 compressed into crease as backing filler only, bottom eyes
# perfected untouched, mouth teeth/lip clipping clean. Signed: Muse Fringe
import sys,json,struct,hashlib,copy
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/src')
from acc2 import *
import numpy as np
from scipy.spatial import cKDTree
SRC='/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/okashii-eyes4.glb'
OUT='/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/okashii-eyes5.glb'
j,b=load(SRC); j=copy.deepcopy(j); buf=bytearray(b)
nodes={n['name']:n for n in j['nodes'] if 'mesh' in n}
def prim_of(name): return j['meshes'][nodes[name]['mesh']]['primitives'][0]
def patch_acc(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv or bv['byteStride']==12
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=np.ascontiguousarray(arr,dtype=np.float32).tobytes()
    assert len(data)==a['count']*12,(len(data),a['count'])
    buf[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
def normals(p,tri):
    fn=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]])
    vn=np.zeros_like(p)
    for k in range(3): np.add.at(vn,tri[:,k],fn)
    return vn/np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
def smooth(p,tri,iters,lam):
    adj=[[] for _ in range(len(p))]
    for t in tri:
        for a,bb in [(t[0],t[1]),(t[1],t[2]),(t[2],t[0])]:
            adj[a].append(bb); adj[bb].append(a)
    out=p.copy()
    for _ in range(iters):
        new=out.copy()
        for i in range(len(out)):
            if adj[i]: new[i]=out[i]+lam*(out[adj[i]].mean(0)-out[i])
        out=new
    return out
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
report={}
# ---------- 1. Original forehead skin blink_3 morph ----------
prim0=j['meshes'][0]['primitives'][0]
pos=acc2(j,b,prim0['attributes']['POSITION'])
xc=-0.001
def y_line(x):
    r=np.clip(1-((x-xc)/0.021)**2,0,1)
    return 1.6410+0.0100*np.sqrt(r)
yl=y_line(pos[:,0]); dy=pos[:,1]-yl; dx=np.abs(pos[:,0]-xc)
wx=1-sstep(0.016,0.027,dx)
# weight: peak at original line, feather up to brow anchor +19mm, down -11mm
wy=np.where(dy>=0,1-sstep(0.004,0.019,dy),1-sstep(0.002,0.011,-dy))
front=sstep(0.035,0.055,pos[:,2])
w=wx*wy*front
# only forehead band
w=np.where((pos[:,1]>1.622)&(pos[:,1]<1.675),w,0)
delta=np.zeros_like(pos)
delta[:,1]=-0.0165*w          # original line travels down 13.5mm max
delta[:,2]=0.0075*w*(1-sstep(0.008,0.019,np.abs(dy)))  # forward over globe near line
moved=np.where(np.linalg.norm(delta,axis=1)>0.0001)[0]
report['skin_blink3']={'verts_moved':int(len(moved)),'max_dy_mm':float(delta[:,1].min()*1000),
 'max_dz_mm':float(delta[:,2].max()*1000),
 'line_center_rest_y_mm':float(y_line(np.array([xc]))[0]*1000),
 'line_center_closed_y_mm':float((y_line(np.array([xc]))[0]-0.0165)*1000)}
print(report['skin_blink3'])
# append dense morph data, convert sparse accessor to dense
while len(buf)%4: buf.append(0)
off=len(buf); data=np.ascontiguousarray(delta,dtype=np.float32).tobytes(); buf+=data
j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data)})
ai=prim0['targets'][2]['POSITION']; a=j['accessors'][ai]
a.pop('sparse',None); a['bufferView']=len(j['bufferViews'])-1; a.pop('byteOffset',None)
a['min']=delta.min(0).tolist(); a['max']=delta.max(0).tolist()
# ---------- 2. LID_3 compressed into crease, backing filler ----------
pr=prim_of('GNM_LID_3'); at=pr['attributes']
lp=acc2(j,b,at['POSITION']); tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
old_morph=acc2(j,b,pr['targets'][0]['POSITION'])
t=np.clip((lp[:,1]-1.6461)/0.0208,0,1)
yl_l=y_line(lp[:,0]); margin=yl_l-0.0042
eye=acc2(j,b,prim_of('GNM_EYE_3')['attributes']['POSITION'])
skin_front=pos[(pos[:,2]>0.04)&(pos[:,1]>1.60)]
d_eye,idx_eye=cKDTree(eye[:,:2]).query(lp[:,:2]); eye_z=eye[idx_eye,2]
d_sk,idx_sk=cKDTree(skin_front[:,:2]).query(lp[:,:2]); skin_z=skin_front[idx_sk,2]
rest=np.zeros_like(lp); rest[:,0]=lp[:,0]
rest[:,1]=margin+t*(yl_l+0.0012-margin)
rest[:,2]=(eye_z+0.0006)*(1-t)+(skin_z+0.0002)*t
# closed: margin to eye bottom, top anchored above line; z just over globe (behind moving skin)
closed=np.zeros_like(lp); closed[:,0]=lp[:,0]
closed[:,1]=1.6298+t*(1.6528-1.6298)
d_ce,idx_ce=cKDTree(eye[:,:2]).query(closed[:,:2]); closed_eye_z=eye[idx_ce,2]
closed[:,2]=closed_eye_z+0.0011+0.0010*np.sin(np.pi*t)
# closed xy must cover eye width: keep x, widen slightly at mid rows
closed[:,0]=xc+(lp[:,0]-xc)*(1+0.04*np.sin(np.pi*t))
new_morph=closed-rest
patch_acc(at['POSITION'],rest); patch_acc(at['NORMAL'],normals(rest,tri))
patch_acc(pr['targets'][0]['POSITION'],new_morph)
report['lid3']={'rest_y_mm':[float(rest[:,1].min()*1000),float(rest[:,1].max()*1000)],
 'rest_band_mm':float((rest[:,1].max()-rest[:,1].min())*1000),
 'old_rest_band_mm':float((lp[:,1].max()-lp[:,1].min())*1000),
 'closed_y_mm':[float(closed[:,1].min()*1000),float(closed[:,1].max()*1000)]}
print(report['lid3'])
# ---------- 3. Mouth clipping clean ----------
def mouth_part(name,dx_scale,dy_,dz,smooth_iters=0,lam=0.25):
    pr=prim_of(name); at=pr['attributes']
    p=acc2(j,b,at['POSITION']); tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
    before=p.copy()
    p[:,0]=0.0015+(p[:,0]-0.0015)*dx_scale; p[:,1]+=dy_; p[:,2]+=dz
    if smooth_iters: p=smooth(p,tri,smooth_iters,lam)
    patch_acc(at['POSITION'],p); patch_acc(at['NORMAL'],normals(p,tri))
    report[name]={'y_mm':[float(p[:,1].min()*1000),float(p[:,1].max()*1000)],
     'zmax_mm':float(p[:,2].max()*1000),'shift_mm':[dy_*1000,dz*1000],'x_scale':dx_scale,'smooth':smooth_iters}
    print(name,report[name]); return p
mouth_part('GNM_TEETH_UPPER',0.94,0.0006,-0.0012,4,0.3)
mouth_part('GNM_GUMS_UPPER',0.94,0.0006,-0.0012,2,0.25)
mouth_part('GNM_TEETH_LOWER',0.82,-0.0026,-0.0032,12,0.35)
mouth_part('GNM_GUMS_LOWER',0.94,-0.0012,-0.0022,1,0.2)
mouth_part('GNM_TONGUE',0.90,-0.0016,-0.0030,10,0.35)
mouth_part('GNM_MOUTH_SOCK',0.92,-0.0005,-0.0040,8,0.35)
pr=prim_of('GNM_TONGUE'); at=pr['attributes']
p=acc2(j,b,at['POSITION']); tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
over=np.clip(p[:,1]-1.5215,0,None); p[:,1]-=over*0.72
p=smooth(p,tri,6,0.35); patch_acc(at['POSITION'],p); patch_acc(at['NORMAL'],normals(p,tri))
report['tongue_top_flatten']='y>1521.5mm compressed 72% + smooth6'
for nm,fac in [('GNM_MOUTH_SOCK',0.5),('GNM_TONGUE',0.58)]:
    pr=prim_of(nm); at=pr['attributes']
    if 'COLOR_0' in at:
        col=acc2(j,b,at['COLOR_0']); col[:,:3]*=fac
        a=j['accessors'][at['COLOR_0']]; bv=j['bufferViews'][a['bufferView']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0)
        ncomp=col.shape[1]; data=np.ascontiguousarray(col,dtype=np.float32).tobytes()
        assert len(data)==a['count']*4*ncomp,(nm,len(data),a)
        buf[off:off+len(data)]=data; report[nm+'_color_factor']=fac
# lip upper edge tuck (self-collision/clip: slab edge into skin, center volume kept)
pr=prim_of('GNM_LIP_UPPER'); at=pr['attributes']
p=acc2(j,b,at['POSITION']); tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
edge=np.maximum(sstep(0.018,0.0248,np.abs(p[:,0])),
                np.maximum(sstep(1.539,1.5432,p[:,1]),1-sstep(1.5272,1.531,p[:,1])))
p2=p.copy(); p2[:,2]-=0.0022*edge
patch_acc(at['POSITION'],p2); patch_acc(at['NORMAL'],normals(p2,tri))
report['GNM_LIP_UPPER']={'edge_tuck_mm':2.2,'verts_tucked_gt_half':int((edge>0.5).sum()),
 'y_mm':[float(p2[:,1].min()*1000),float(p2[:,1].max()*1000)],'zmax_mm':float(p2[:,2].max()*1000)}
print(report['GNM_LIP_UPPER'])
j['buffers'][0]['byteLength']=len(buf)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js \
 +struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(OUT,'wb').write(out)
report['model_sha256']=hashlib.sha256(out).hexdigest(); report['bytes']=len(out)
report['base_sha256']=hashlib.sha256(open(SRC,'rb').read()).hexdigest()
json.dump(report,open('/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/build_report.json','w'),indent=1)
print('wrote',OUT,len(out),report['model_sha256'])
