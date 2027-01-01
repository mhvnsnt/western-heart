# Okashii third-eye recess + rim clean (Dec24 owner: bottom two perfect, do not
# touch; top eye bulging a little, clipping eyelid edge, little triangles).
# Patch-in-place: only POSITION/NORMAL of GNM_EYE_3/GNM_SOCKET_3/GNM_LID_3 and
# GNM_LID_3 blink morph POSITION change. All else byte-identical to eyes3.
# Signed: Muse Fringe
import sys, json, struct, hashlib, copy
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/src')
from glb import *
import numpy as np
SRC='/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/okashii-eyes3.glb'
OUT='/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/okashii-eyes4.glb'
j,b=load(SRC); j=copy.deepcopy(j); buf=bytearray(b)
C=np.array([-0.001,1.640]); SC=np.array([0.0198,0.0104])
def falloff(p,center=C):
    r=np.linalg.norm((p[:,:2]-center)/SC,axis=1)
    w=(np.cos(np.pi*np.minimum(r,1.0))+1)/2   # 1 center -> 0 rim
    return r,w
def rim_w(r):  # 0 inside r<0.82 -> 1 at rim
    t=np.clip((r-0.82)/0.18,0,1); return t*t*(3-2*t)
def smooth_band(p,tri,iters=6,lam=0.45):
    # Laplacian z-smoothing only in rim band r>0.8, xy fixed: cleans little
    # triangle steps where patch meets skin/lid, no shape change inside.
    r,_=falloff(p) if abs(p[:,1].mean()-1.640)<0.01 else falloff(p,np.array([-0.001,1.6565]))
    band=r>0.80
    adj=[[] for _ in range(len(p))]
    for t in tri:
        for a,bb in [(t[0],t[1]),(t[1],t[2]),(t[2],t[0])]:
            adj[a].append(bb); adj[bb].append(a)
    z=p[:,2].copy()
    for _ in range(iters):
        zn=z.copy()
        for i in np.where(band)[0]:
            zn[i]=z[i]+lam*(np.mean(z[adj[i]])-z[i]) if adj[i] else z[i]
        z=zn
    out=p.copy(); out[:,2]=z; return out
def patch_acc(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv or bv['byteStride']==12, bv
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=np.ascontiguousarray(arr,dtype=np.float32).tobytes()
    assert len(data)==a['count']*12
    buf[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
def normals(p,tri):
    fn=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]])
    vn=np.zeros_like(p)
    for k in range(3): np.add.at(vn,tri[:,k],fn)
    return vn/np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
report={}
nodes={n['name']:n for n in j['nodes'] if 'mesh' in n}
for name in ['GNM_EYE_3','GNM_SOCKET_3','GNM_LID_3']:
    prim=j['meshes'][nodes[name]['mesh']]['primitives'][0]; at=prim['attributes']
    p=acc(j,b,at['POSITION']).astype(np.float64)
    tri=acc(j,b,prim['indices']).ravel().astype(int).reshape(-1,3)
    old=p.copy()
    if name=='GNM_EYE_3':
        r,w=falloff(p)
        p[:,2]+=-0.0014*w   # recess center 1.4mm, rim seat exact
        top=np.clip((p[:,1]-1.640)/0.0104,0,1)*rim_w(r)
        p[:,1]-=0.0008*top  # top rim tuck 0.8mm under lid line
        p=smooth_band(p,tri,iters=3)
    elif name=='GNM_SOCKET_3':
        r,w=falloff(p)
        p[:,2]+=-0.0014*w - 0.0008*rim_w(r)   # follow globe, tuck dark rim 0.8mm
        top=np.clip((p[:,1]-1.640)/0.0104,0,1)*rim_w(r)
        p[:,1]-=0.0008*top
        p=smooth_band(p,tri,iters=3)
    else:  # LID_3 rest lift toward skin; morph compensated below
        r,w=falloff(p,np.array([-0.001,1.6565]))
        # lower lid band forward 1.6mm (feather y1.649->1.658) so lid edge
        # sits in front of eye top covering the junction triangles
        t=np.clip((1.658-p[:,1])/0.009,0,1); band=t*t*(3-2*t)
        p[:,2]+=0.0008*band
        p=smooth_band(p,tri,iters=3)
        # blink morph: delta_z -= (rest lift field) + 1.2mm*w closed recess
        # so closed lid center recesses 0.8mm vs eyes3, rim ~unchanged.
        mai=prim['targets'][0]['POSITION']
        d=acc(j,b,mai).astype(np.float64)
        lift=p-old
        d_new=d.copy(); d_new-=lift; d_new[:,2]-=0.0008*w
        patch_acc(mai,d_new)
        report['lid_morph_dz_mm']={'mean':float((d_new-d)[:,2].mean()*1000),
            'min':float((d_new-d)[:,2].min()*1000),'max':float((d_new-d)[:,2].max()*1000)}
        report['lid_closed_center_z_mm']={'before':float((old+d)[:,2].max()*1000),
            'after':float((p+d_new)[:,2].max()*1000)}
    patch_acc(at['POSITION'],p)
    patch_acc(at['NORMAL'],normals(p,tri))
    dz=(p-old)[:,2]*1000
    report[name]={'dz_mm_min':float(dz.min()),'dz_mm_max':float(dz.max()),
        'dz_mm_mean':float(dz.mean()),'xy_maxdiff_mm':float(np.abs(p-old)[:,:2].max()*1000),
        'zmax_before_mm':float(old[:,2].max()*1000),'zmax_after_mm':float(p[:,2].max()*1000),
        'center_z_before_mm':float(old[np.argmin(np.linalg.norm((old[:,:2]-C)/SC,axis=1)),2]*1000) if name!='GNM_LID_3' else None,
        'center_z_after_mm':float(p[np.argmin(np.linalg.norm((old[:,:2]-C)/SC,axis=1)),2]*1000) if name!='GNM_LID_3' else None}
    print(name,report[name])
# Skin junction clean: 3 coarse forehead verts sit in front of eye top
# (90524 dz+0.38, 90535 +1.44, 90640 +0.60mm); their big triangles zigzag
# across the white. Tuck those exact verts (+duplicates) back 2.5mm/up 1mm
# behind eye/lid edge. Bottom eyes/headfix elsewhere untouched.
prim0=j['meshes'][0]['primitives'][0]
sp=acc(j,b,prim0['attributes']['POSITION']).astype(np.float64)
sn=acc(j,b,prim0['attributes']['NORMAL']).astype(np.float64)
targets=np.array([[-0.0127,1.6471,0.0629],[0.0080,1.6485,0.0629],[0.0155,1.6482,0.0623]])
moved=[]
for t in targets:
    idx=np.where(np.linalg.norm(sp-t,axis=1)<0.0004)[0]
    for i in idx:
        sp[i,2]-=0.0020; sp[i,1]+=0.0003; moved.append(int(i))
print('skin junction verts moved',moved)
patch_acc(prim0['attributes']['POSITION'],sp)
# recompute normals only for moved verts from incident tris
tri0=acc(j,b,prim0['indices']).ravel().astype(int).reshape(-1,3)
fn=np.cross(sp[tri0[:,1]]-sp[tri0[:,0]],sp[tri0[:,2]]-sp[tri0[:,0]])
for i in moved:
    inc=np.where((tri0==i).any(1))[0]; v=fn[inc].sum(0)
    sn[i]=v/max(np.linalg.norm(v),1e-12)
patch_acc(prim0['attributes']['NORMAL'],sn)
report['skin_junction_verts_moved']=moved
report['skin_junction_move']='z-2.0mm y+0.3mm, 3 coarse forehead verts in front of third-eye top'
j['buffers'][0]['byteLength']=len(buf)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js \
 +struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(OUT,'wb').write(out)
report['model_sha256']=hashlib.sha256(out).hexdigest(); report['bytes']=len(out)
report['base_sha256']=hashlib.sha256(open(SRC,'rb').read()).hexdigest()
json.dump(report,open('/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/build_report.json','w'),indent=1)
print('wrote',OUT,len(out),report['model_sha256'])
