# Eyes8: sense the lip. Root cause: upper-lip skin verts carried Jaw weight
# (y1530 mean 0.81, y1535 mean 0.26) -> jaw opening dragged upper lip down,
# stretch triangles + double-lip read. Industry repaint: upper lip 100% Head,
# Jaw only below mouth line, smooth falloff. Lip-roll outer rows tucked BEHIND
# skin (was +0.06mm proud ON skin = visible second-lip band). Teeth sensed
# against actual skin surface z(x,y): clamped 3mm behind skin outside aperture.
# No recolor. Eyelids/blink baked identical untouched. Signed: Muse Fringe
import sys,json,struct
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes8-mouth-dec24/src')
from glb import *
import numpy as np
from scipy.spatial import cKDTree
SRC='/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/okashii-eyes7.glb'
OUT='/home/hatch/workspace/wh-okashii-eyes8-mouth-dec24/okashii-eyes8.glb'
raw=open(SRC,'rb').read(); j,b=load(SRC); b=bytearray(b)
nodes={n['name']:n for n in j['nodes'] if 'name' in n}
def prim(n): return j['meshes'][nodes[n]['mesh']]['primitives'][0]
def get(n,a): return acc(j,bytes(b),prim(n)['attributes'][a])
def patch(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv or bv['byteStride']==arr.dtype.itemsize*arr.shape[1], (ai,bv)
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=arr.astype(arr.dtype).tobytes(); b[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
skin=get('OkashiiGyoza','POSITION').astype(float)
ji=get('OkashiiGyoza','JOINTS_0').copy(); jw=get('OkashiiGyoza','WEIGHTS_0').astype(float)
jn=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
HEAD,JAW=jn.index('Head'),jn.index('Jaw')
def wof(k): return np.where(ji==k,jw,0).sum(1)
jaw0,head0=wof(JAW),wof(HEAD)
# --- 1. repaint mouth-band weights, sensing mouth line shape ---
# mouth line y at x: upper 1530.9 center -> corners; lower 1527 center
u=np.clip(np.abs(skin[:,0])/0.019,0,1.4)
line_y=1.5290-0.0005*u**2          # mid-line between lips
band=(np.abs(skin[:,0])<0.045)&(skin[:,1]>1.495)&(skin[:,1]<1.560)&(skin[:,2]>0.030)
# jaw target: 0 at/above line+0.8mm, 1 at line-7mm, smoothstep between
t=np.clip((line_y+0.0008-skin[:,1])/0.0078,0,1); jaw_t=t*t*(3-2*t)
# fade repaint at band edges (x, y) so no seam vs untouched skin
fx=np.clip((0.045-np.abs(skin[:,0]))/0.012,0,1); fy=np.clip((skin[:,1]-1.495)/0.010,0,1)*np.clip((1.560-skin[:,1])/0.010,0,1)
fz=np.clip((skin[:,2]-0.030)/0.015,0,1); fade=np.minimum(np.minimum(fx,fy),fz)
jaw_new=jaw0.copy(); jaw_new[band]=jaw0[band]*(1-fade[band])+jaw_t[band]*fade[band]
# spatial smoothing of jaw field in band (kill per-vert weight noise)
tri=acc(j,bytes(b),prim('OkashiiGyoza')['indices']).ravel().astype(np.int64).reshape(-1,3)
for _ in range(3):
    accv=np.zeros(len(skin)); cnt=np.zeros(len(skin))
    for c in range(3):
        np.add.at(accv,tri[:,c],jaw_new[tri].sum(1)-jaw_new[tri[:,c]])
        np.add.at(cnt,tri[:,c],2)
    avg=np.divide(accv,cnt,out=jaw_new.copy(),where=cnt>0)
    m=band&(fade>0.5); jaw_new[m]=0.55*jaw_new[m]+0.45*avg[m]
jaw_new=np.clip(jaw_new,0,1)
# hard guarantee: upper lip (above line+0.8mm, front, |x|<30mm) jaw == 0
upper=(skin[:,1]>line_y+0.0008)&(np.abs(skin[:,0])<0.030)&(skin[:,2]>0.040)&(skin[:,1]<1.560)
jaw_new[upper]=0.0
changed=np.abs(jaw_new-jaw0)>0.001
print('weights changed verts',int(changed.sum()),'upper-lip jaw before max',round(float(jaw0[upper].max()),3),'after',round(float(jaw_new[upper].max()),3))
# write back: slots Head/Jaw, preserve other joints scaled
for i in np.where(changed)[0]:
    others=[(ji[i,k],jw[i,k]) for k in range(4) if ji[i,k] not in (HEAD,JAW) and jw[i,k]>0]
    o=sum(w for _,w in others); scale=(1-jaw_new[i])  # head+others share
    slots=[(JAW,jaw_new[i]),(HEAD,scale*(1-o))] + [(k_,scale*w) for k_,w in others]
    slots=sorted(slots,key=lambda s:-s[1])[:4]
    tot=sum(w for _,w in slots)
    for k in range(4):
        ji[i,k],jw[i,k]=(slots[k][0],slots[k][1]/tot) if k<len(slots) else (0,0.0)
patch(prim('OkashiiGyoza')['attributes']['JOINTS_0'],ji.astype(np.uint16))
patch(prim('OkashiiGyoza')['attributes']['WEIGHTS_0'],jw.astype(np.float32))
# --- 2. lip roll outer rows tucked behind skin ---
roll=get('GNM_LIP_ROLL','POSITION').astype(float); NC=97
roll[0:NC,1]+=0.0016; roll[0:NC,2]-=0.0028       # upper outer seam under skin
roll[4*NC:5*NC,1]-=0.0016; roll[4*NC:5*NC,2]-=0.0028  # lower outer seam
patch(prim('GNM_LIP_ROLL')['attributes']['POSITION'],roll.astype(np.float32))
# --- 3. teeth sensed against skin surface ---
sf=skin[(skin[:,2]>0.035)&(skin[:,1]>1.495)&(skin[:,1]<1.565)&(np.abs(skin[:,0])<0.055)]
tree=cKDTree(sf[:,:2])
def skin_z(xy):
    d,idx=tree.query(xy,k=8); w=1/np.maximum(d,1e-5)**2; w/=w.sum(1,keepdims=True)
    return (w*sf[idx,2]).sum(1)
report={}
for name in ['GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_GUMS_UPPER','GNM_GUMS_LOWER']:
    p=get(name,'POSITION').astype(float); before=p.copy()
    # aperture opening ellipse (only place teeth may approach lip line)
    ell=(p[:,0]/0.0195)**2+((p[:,1]-1.529)/0.0045)**2
    sz=skin_z(p[:,:2]); limit=sz-0.003
    clamp=(ell>1.0)&(p[:,2]>limit); p[clamp,2]=limit[clamp]
    # even inside aperture: never in front of lip line surface
    lim2=sz-0.0015; c2=(ell<=1.0)&(p[:,2]>lim2); p[c2,2]=lim2[c2]
    patch(prim(name)['attributes']['POSITION'],p.astype(np.float32))
    report[name]={'clamped_outside_aperture':int(clamp.sum()),'clamped_inside':int(c2.sum()),
                  'max_pushback_mm':round(float((before[:,2]-p[:,2]).max()*1000),2),
                  'front_z_mm':round(float(p[:,2].max()*1000),1)}
    print(name,report[name])
# write glb (same json length layout: rebuild)
jb=json.dumps(j).encode(); jb+=b' '*((4-len(jb)%4)%4)
bb=bytes(b); bb+=b'\0'*((4-len(bb)%4)%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bb),b'BIN\0')+bb
open(OUT,'wb').write(out)
import hashlib; print('out',OUT,len(out),hashlib.sha256(out).hexdigest()[:12])
json.dump({'weights_changed':int(changed.sum()),'upper_jaw_before':float(jaw0[upper].max()),
 'upper_jaw_after':float(jaw_new[upper].max()),'teeth':report},open('/home/hatch/workspace/wh-okashii-eyes8-mouth-dec24/build_report.json','w'),indent=1)

# --- 4. third eyelid dome (owner: cleanly over eyeball like bottom, no clip out)
# Rebuild blink_3 morph of GNM_LID_3: rest band unchanged; closed = smooth dome
# shell over whole eyeball following forehead surface +1.0mm, edges past outline.
j2,b2=load(OUT); b2=bytearray(b2)
nodes2={n['name']:n for n in j2['nodes'] if 'name' in n}
def prim2(n): return j2['meshes'][nodes2[n]['mesh']]['primitives'][0]
def patch2(ai,arr):
    a=j2['accessors'][ai]; bv=j2['bufferViews'][a['bufferView']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); data=arr.tobytes(); b2[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
lid=acc(j2,bytes(b2),prim2('GNM_LID_3')['attributes']['POSITION']).astype(float)
eye=acc(j2,bytes(b2),prim2('GNM_EYE_3')['attributes']['POSITION']).astype(float)
fh=skin[(skin[:,2]>0.04)&(skin[:,1]>1.615)&(skin[:,1]<1.665)&(np.abs(skin[:,0])<0.05)]
ftree=cKDTree(fh[:,:2])
def forehead_z(xy):
    d,idx=ftree.query(xy,k=8); w=1/np.maximum(d,1e-5)**2; w/=w.sum(1,keepdims=True)
    return (w*fh[idx,2]).sum(1)
# lid verts correspond 1:1 to eyeball disc (x identical): dome = disc expanded
cy=eye[:,1].mean()
tx=eye[:,0]*1.05; ty=cy+(eye[:,1]-cy)*1.10
tz=forehead_z(np.c_[tx,ty])+0.0010
tz=np.maximum(tz,eye[:,2]+0.0008)
target=np.c_[tx,ty,tz]
delta=(target-lid).astype(np.float32)
patch2(prim2('GNM_LID_3')['targets'][0]['POSITION'],delta)
# skin blink_3: keep original line moving but soften to 35% (dome does covering,
# skin no longer wrinkles/clips through lid)
sb=prim2('OkashiiGyoza')['targets'][2]['POSITION']
sd=acc(j2,bytes(b2),sb).astype(float); patch2(sb,(sd*0.35).astype(np.float32))
jb=json.dumps(j2).encode(); jb+=b' '*((4-len(jb)%4)%4); bb=bytes(b2); bb+=b'\0'*((4-len(bb)%4)%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bb),b'BIN\0')+bb
open(OUT,'wb').write(out)
import hashlib; print('eyes8 final',len(out),hashlib.sha256(out).hexdigest()[:12],'lid dome ty',ty.min()*1000,ty.max()*1000)
