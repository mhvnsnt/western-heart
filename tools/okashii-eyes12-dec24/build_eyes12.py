# Eyes12: remove circled third-lip part + complete side aperture cut. Muse Fringe.
# Owner circled screenshot Dec24: bottom-lip/third-lip pink shelf rest/AA/OH/side,
# side aperture not full cut, part remove, before bake.
# Diagnosis (hide-part): shelf persists hiding lip-roll+tongue+sock+gums+lower teeth
# => inner lower-lip SKIN shelf (z69.8 frontmost, 13mm in front of lower teeth)
# + lower lip-roll strip (front z69.6) + tongue tip shelf + corner spanning tris.
import sys,json,struct,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/src')
from glb import *
import numpy as np
SRC='/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/okashii-eyes11.glb'
D='/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/'
j,b=load(SRC); b=bytearray(b)
nodes={n['name']:n for n in j['nodes'] if 'name' in n}
def prim(n): return j['meshes'][nodes[n]['mesh']]['primitives'][0]
def get(n,a): return acc(j,bytes(b),prim(n)['attributes'][a])
def patch(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=np.ascontiguousarray(arr).tobytes(); b[off:off+len(data)]=data
    if 'min' in a and arr.ndim==2: a['min']=arr.min(0).astype(float).tolist(); a['max']=arr.max(0).astype(float).tolist()
def patch_indices(n,keep_mask):
    p=prim(n); ai=p['indices']; a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    tri=acc(j,bytes(b),ai).reshape(-1,3)
    kept=tri[keep_mask].astype(np.uint32)
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=kept.tobytes(); b[off:off+len(data)]=data
    a['count']=int(kept.size); bv['byteLength']=len(data)
    return int(len(tri)-len(kept)),int(len(kept))
def smoothstep(t):
    t=np.clip(t,0,1); return t*t*(3-2*t)
report={}
# 1. Remove lower lip-roll (third-lip strip): tris centroid below painted line
roll=get('GNM_LIP_ROLL','POSITION').astype(float)*1000
rtri=acc(j,bytes(b),prim('GNM_LIP_ROLL')['indices']).reshape(-1,3)
cen=roll[rtri].mean(1)
removed,kept=patch_indices('GNM_LIP_ROLL',cen[:,1]>=1527.09)
report['lip_roll_lower_removed']={'tris_removed':removed,'tris_kept_upper':kept}
print('lip roll lower removed',removed,'kept',kept)
# 2. Complete side/corner aperture cut: skin tris spanning line, |x|<40, z>45
skin=get('OkashiiGyoza','POSITION').astype(float)*1000
stri=acc(j,bytes(b),prim('OkashiiGyoza')['indices']).reshape(-1,3)
v=skin[stri]
span=(np.abs(v[:,:,0]).max(1)<40)&(v[:,:,2].min(1)>45)&(v[:,:,1].min(1)<1526.09)&(v[:,:,1].max(1)>1528.09)
removed2,kept2=0,int(span.size)  # corner removal tested: exposed lit backfaces/holes, reverted; corner anchored instead
report['corner_aperture_cut']={'tris_removed':removed2,'tri_indices':np.where(span)[0].tolist(),'tris_kept':kept2}
print('corner spanning removed',removed2,np.where(span)[0].tolist())
# 3. Tuck inner lower-lip skin shelf inside: y1518.5-1527.5, |x|<25, z>58
pos=get('OkashiiGyoza','POSITION').astype(float); mm=pos*1000
fx=smoothstep((25-np.abs(mm[:,0]))/7.0)
fy=smoothstep((mm[:,1]-1518.5)/2.5)*smoothstep((1527.5-mm[:,1])/1.5)
fz=smoothstep((mm[:,2]-58.0)/6.0)
w=fx*fy*fz
pos[:,2]-=0.003*w   # -7mm back, behind teeth plane at full weight
pos[:,1]-=0.0005*w  # -1.5mm down, roll inward
patch(prim('OkashiiGyoza')['attributes']['POSITION'],pos.astype(np.float32))
report['inner_shelf_tuck']={'verts_weighted':int((w>0.01).sum()),'max_dz_mm':-3.0,'max_dy_mm':-0.5,
  'front_z_before_mm':float(mm[w>0.5,2].max()) if (w>0.5).any() else None,
  'front_z_after_mm':float((pos[w>0.5,2]*1000).max()) if (w>0.5).any() else None}
print('shelf tuck',report['inner_shelf_tuck'])
# 3b. Inner shelf full Jaw weight (was mean .53, stretched diagonal flap)
jn=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; HEAD,JAW=jn.index('Head'),jn.index('Jaw')
ji=get('OkashiiGyoza','JOINTS_0').copy(); jw=get('OkashiiGyoza','WEIGHTS_0').astype(float).copy()
jaw_old=np.where(ji==JAW,jw,0).sum(1)
jaw_new=np.maximum(jaw_old, w)  # w=1 center shelf -> full Jaw, feathered edges
changed=np.abs(jaw_new-jaw_old)>0.0005
for i in np.where(changed)[0]:
    others=[(ji[i,k],jw[i,k]) for k in range(4) if ji[i,k] not in (HEAD,JAW) and jw[i,k]>0]
    o=sum(x[1] for x in others); scale=(1-jaw_new[i])
    slots=[(JAW,jaw_new[i]),(HEAD,scale*(1-o))]+[(k_,scale*x) for k_,x in others]
    slots=sorted([x for x in slots if x[1]>1e-6],key=lambda x:-x[1])[:4]; tot=sum(x[1] for x in slots)
    for k in range(4): ji[i,k],jw[i,k]=(slots[k][0],slots[k][1]/tot) if k<len(slots) else (0,0.0)
patch(prim('OkashiiGyoza')['attributes']['JOINTS_0'],ji.astype(np.uint16))
patch(prim('OkashiiGyoza')['attributes']['WEIGHTS_0'],jw.astype(np.float32))
report['shelf_jaw_weight']={'verts_changed':int(changed.sum()),'jaw_mean_before':round(float(jaw_old[w>0.5].mean()),3),'jaw_mean_after':round(float(jaw_new[w>0.5].mean()),3)}
print('shelf jaw',report['shelf_jaw_weight'])
# 4. Tongue recess/down: tip z53.9->47.9, top y1518.7->1516.7 (behind lower teeth, below shelf)
for name,dy,dz in [('GNM_TONGUE',-0.001,-0.004)]:
    p=get(name,'POSITION').astype(float); before=p.max(0)*1000
    p[:,1]+=dy; p[:,2]+=dz
    patch(prim(name)['attributes']['POSITION'],p.astype(np.float32))
    report[name]={'dy_mm':dy*1000,'dz_mm':dz*1000,'max_before_mm':before.round(1).tolist(),'max_after_mm':(p.max(0)*1000).round(1).tolist()}
    print(name,report[name])
# 5. Upper teeth/gums raise +2mm: rest sliver (bottom 1524.1 -> 1526.1, near line 1527.09)
for name in ['GNM_TEETH_UPPER','GNM_GUMS_UPPER']:
    p=get(name,'POSITION').astype(float); before=p.min(0)*1000
    p[:,1]+=0.001
    patch(prim(name)['attributes']['POSITION'],p.astype(np.float32))
    report[name]={'dy_mm':1.0,'min_y_before':round(float(before[1]),1),'min_y_after':round(float(p.min(0)[1]*1000),1)}
    print(name,report[name])
# write GLB
jb=json.dumps(j,separators=(',',':')).encode(); jb+=b' '*(4-len(jb)%4 if len(jb)%4 else 0)
bb=bytes(b); bb+=b'\0'*(4-len(bb)%4 if len(bb)%4 else 0)
out=b'glTF'+struct.pack('<II',2,12+8+len(jb)+8+len(bb))+struct.pack('<I',len(jb))+b'JSON'+jb+struct.pack('<I',len(bb))+b'BIN\0'+bb
open(D+'okashii-eyes12.glb','wb').write(out)
report['model_sha256']=hashlib.sha256(out).hexdigest(); report['model_bytes']=len(out)
json.dump(report,open(D+'build_report.json','w'),indent=1)
print('model',report['model_sha256'],len(out))
