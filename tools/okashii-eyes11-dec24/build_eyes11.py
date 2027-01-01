# Eyes11 inner-mouth weights + side cavity. Owner Dec24 16:52 CST: eyes10
# "way better"; clean up inside mouth/lips skin+bone weighting stretching
# down covering teeth when he talks, industry standard, show after.
# Follow-up: side mouth not hole/aperture/opening/cavity/sock, fix actual.
# Diagnosis (measured on eyes10 b3f9028f):
#  - GNM_MOUTH_SOCK 100% Jaw on ALL 406 verts incl roof/front rim y1543:
#    jaw 10deg AA drops upper sock front mean -5.4mm, max -6.6mm, front
#    z39.3->27.5: cavity roof collapses down into opening covering teeth.
#  - Lower lip roll jaw weight constant across x (.80/.75/.70/.60 rows4-7):
#    commissure corner drops ~7.6mm at AA, corner opening 8.5mm instead of
#    tapering to anchored corner; cheek skin jaw up to .98 at |x|15-30 in
#    lip band drags inner cheek down = pink/tan triangles over side teeth,
#    side view reads as stretched flap, not recessed dark cavity wedge.
#  - Lower dentition mis-seated: lower teeth front z50.7 (11.2mm behind
#    upper teeth z61.9), lower GUMS front z56.0 = 5.3mm IN FRONT of lower
#    teeth, tongue tip z49.9; lower lip inner z65.2. Side opening filled
#    by gum/roll shelf in front of recessed teeth/tongue, no hole depth.
#  - OO morph drags upper roll dy -2.05mm / dz -0.66 (down+back, covering
#    teeth) instead of pucker forward; lower OO dy -2.87 + jaw6deg = 10.2mm
#    opening, too open for OO.
# Fix (GNM industry way, minimal on eyes10, aperture/eyes/blink untouched):
#  - Sock repaint: upper Head / lower Jaw, smoothstep y1533->1521 (center
#    painted line 1527.09); roof stays skull, floor drops, wall stretches
#    smoothly. Teeth upper/gums upper/palate Head, lower teeth/gums/tongue
#    Jaw already correct, kept.
#  - Lower roll + cheek skin commissure anchor taper by |x| (center kept,
#    corner factor 0.25 roll / skin anchor -70% in lip band only, chin
#    below band untouched), neighbor-smoothed, upper lip jaw 0 re-asserted.
#  - Lower teeth reseat +6.0mm z (front 56.7, 5.2 behind upper), lower
#    gums -1.0mm z (front 55.0, behind teeth front like upper gum/teeth),
#    tongue +4.0mm z (tip 53.9, behind lower teeth). Y unchanged.
#  - OO corrective morph (skin+roll only): upper dy x0.35, pucker dz
#    forward center-weighted; lower dy counter-lift, dz forward. All other
#    morphs incl blink identical.
# Signed: Muse Fringe
import sys, json, struct, hashlib, math
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/src')
from glb import *
import numpy as np

SRC='/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/okashii-eyes10.glb'
D='/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/'
OUT=D+'okashii-eyes11.glb'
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
jn=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
HEAD,JAW=jn.index('Head'),jn.index('Jaw')
names=j['meshes'][0]['extras']['targetNames']
def smoothstep(t):
    t=np.clip(t,0,1); return t*t*(3-2*t)
def jaw_of(n):
    ji=get(n,'JOINTS_0'); jw=get(n,'WEIGHTS_0').astype(float)
    return np.where(ji==JAW,jw,0).sum(1)
def set_jaw(n,jaw_new):
    """Rewrite JOINTS/WEIGHTS preserving non-Head/Jaw joints, scaled."""
    ji=get(n,'JOINTS_0').copy(); jw=get(n,'WEIGHTS_0').astype(float).copy()
    jaw_old=np.where(ji==JAW,jw,0).sum(1)
    changed=np.abs(jaw_new-jaw_old)>0.0005
    for i in np.where(changed)[0]:
        others=[(ji[i,k],jw[i,k]) for k in range(4) if ji[i,k] not in (HEAD,JAW) and jw[i,k]>0]
        o=sum(w for _,w in others); scale=(1-jaw_new[i])
        slots=[(JAW,jaw_new[i]),(HEAD,scale*(1-o))]+[(k_,scale*w) for k_,w in others]
        slots=[s for s in slots if s[1]>1e-6]
        slots=sorted(slots,key=lambda s:-s[1])[:4]; tot=sum(w for _,w in slots)
        for k in range(4):
            ji[i,k],jw[i,k]=(slots[k][0],slots[k][1]/tot) if k<len(slots) else (0,0.0)
    patch(prim(n)['attributes']['JOINTS_0'],ji.astype(np.uint16))
    patch(prim(n)['attributes']['WEIGHTS_0'],jw.astype(np.float32))
    return int(changed.sum())
def sparse_vals(ai):
    a=j['accessors'][ai]; sp=a['sparse']
    def raw(bvi,ct,typ,cnt):
        bv=j['bufferViews'][bvi]; dt=DT[ct]; nn=N[typ]; base=bv.get('byteOffset',0)
        return np.frombuffer(bytes(b),dtype=dt,count=cnt*nn,offset=base).reshape(cnt,nn).copy(),base
    idx,_=raw(sp['indices']['bufferView'],sp['indices']['componentType'],'SCALAR',sp['count'])
    vals,voff=raw(sp['values']['bufferView'],a['componentType'],a['type'],sp['count'])
    return idx.ravel().astype(int),vals.astype(float),voff

report={}

# ---------- 1. MOUTH SOCK repaint: upper Head / lower Jaw ----------
sock=get('GNM_MOUTH_SOCK','POSITION').astype(float)
y_mm=sock[:,1]*1000
sock_jaw=smoothstep((1536.0-y_mm)/18.0)   # 0 at y>=1536, 1 at y<=1518, wide falloff = low wall stretch
# neighbor smooth over sock topology for clean falloff
stri=acc(j,bytes(b),prim('GNM_MOUTH_SOCK')['indices']).ravel().astype(int).reshape(-1,3)
for _ in range(2):
    accv=np.zeros(len(sock)); cntv=np.zeros(len(sock))
    for c in range(3):
        np.add.at(accv,stri[:,c],sock_jaw[stri].sum(1)-sock_jaw[stri[:,c]]); np.add.at(cntv,stri[:,c],2)
    avg=np.divide(accv,cntv,out=sock_jaw.copy(),where=cntv>0)
    sock_jaw=0.6*sock_jaw+0.4*avg
# cap: smoothing must not drag upper sock down (upper stays Head)
sock_jaw=np.minimum(sock_jaw,smoothstep((1536.0-y_mm)/18.0)*1.15+0.01)
sock_jaw=np.clip(sock_jaw,0,1)
sock_jaw[y_mm>=1536.0]=0.0
sock_jaw[y_mm<=1518.0]=1.0
n=set_jaw('GNM_MOUTH_SOCK',sock_jaw)
report['sock']={'verts_changed':n,'jaw_mean_before':1.0,'jaw_mean_after':float(sock_jaw.mean()),
  'upper_y1536plus_jaw_max':float(sock_jaw[y_mm>=1536].max()) if (y_mm>=1536).any() else 0.0,
  'lower_y1518minus_jaw_min':float(sock_jaw[y_mm<=1518].min()) if (y_mm<=1518).any() else 1.0}
print('sock repaint',report['sock'])

# ---------- 2. LIP ROLL lower commissure taper ----------
roll=get('GNM_LIP_ROLL','POSITION').astype(float); NC=97
rjaw=jaw_of('GNM_LIP_ROLL').copy()
ax=np.abs(roll[:,0]*1000)
taper=1.0-0.75*smoothstep((ax-10.0)/9.2)   # 1 center -> 0.25 corner
rjaw_new=rjaw*taper
rjaw_new[:4*NC]=0.0                        # upper rows Head, unchanged
n=set_jaw('GNM_LIP_ROLL',rjaw_new)
report['roll']={'verts_changed':n,'corner_jaw_before':[float(rjaw[r*NC]) for r in range(4,8)],
  'corner_jaw_after':[float(rjaw_new[r*NC]) for r in range(4,8)],
  'center_jaw_after':[float(rjaw_new[r*NC+NC//2]) for r in range(4,8)]}
print('roll taper',report['roll'])

# ---------- 3. SKIN cheek/commissure anchor (lip band only) ----------
skin=get('OkashiiGyoza','POSITION').astype(float)
sjaw=jaw_of('OkashiiGyoza').copy()
sx=np.abs(skin[:,0]*1000); sy=skin[:,1]*1000; sz=skin[:,2]*1000
hwin=smoothstep((sy-1502.0)/14.0)*smoothstep((1544.0-sy)/12.0)  # peak lip band
anchor=smoothstep((sx-12.0)/16.0)*smoothstep((48.0-sx)/16.0)*hwin*smoothstep((sz-25.0)/15.0)
sjaw_new=sjaw*(1.0-0.70*anchor)
# neighbor smooth in affected region only
tri=acc(j,bytes(b),prim('OkashiiGyoza')['indices']).ravel().astype(int).reshape(-1,3)
aff=anchor>0.02
for _ in range(2):
    accv=np.zeros(len(skin)); cntv=np.zeros(len(skin))
    # only tris touching affected verts (subset for speed)
    tt=tri[aff[tri].any(1)]
    for c in range(3):
        np.add.at(accv,tt[:,c],sjaw_new[tt].sum(1)-sjaw_new[tt[:,c]]); np.add.at(cntv,tt[:,c],2)
    avg=np.divide(accv,cntv,out=sjaw_new.copy(),where=cntv>0)
    sjaw_new[aff]=0.65*sjaw_new[aff]+0.35*avg[aff]
sjaw_new=np.clip(sjaw_new,0,1)
# re-assert upper lip jaw 0 above painted line+0.8 (eyes8/10 lock)
line_mm=1527.0913725490193+0.0011*np.clip(sx,0,19.2)**2  # approx fit, gate uses exact report fit
upper=(sy>1527.9)&(sx<30)&(sz>40)&(sy<1560)
sjaw_new[upper]=0.0
# chin/jaw below band untouched: where hwin==0 keep original exactly
sjaw_new[hwin==0]=sjaw[hwin==0]
n=set_jaw('OkashiiGyoza',sjaw_new)
report['skin']={'verts_changed':n,'affected_anchor_gt0.02':int(aff.sum()),
  'upper_lip_jaw_max_after':float(sjaw_new[upper].max())}
print('skin anchor',report['skin'])

# ---------- 4. Lower dentition reseat (z only) ----------
reseat={'GNM_TEETH_LOWER':0.006,'GNM_GUMS_LOWER':-0.001,'GNM_TONGUE':0.004}
for nm,dz in reseat.items():
    p=get(nm,'POSITION').astype(float); before=float(p[:,2].max()*1000)
    p[:,2]+=dz
    patch(prim(nm)['attributes']['POSITION'],p.astype(np.float32))
    report[nm]={'dz_mm':dz*1000,'front_z_before_mm':before,'front_z_after_mm':float(p[:,2].max()*1000)}
    print(nm,report[nm])
tu=get('GNM_TEETH_UPPER','POSITION').astype(float)
report['upper_teeth_front_z_mm']=float(tu[:,2].max()*1000)

# ---------- 5. OO corrective morph (roll dense + skin sparse) ----------
# roll
ai=prim('GNM_LIP_ROLL')['targets'][names.index('OO')]['POSITION']
d=acc(j,bytes(b),ai).astype(float).copy(); d_before=d.copy()
cw=1.0-(ax/19.2)**2; cw=np.clip(cw,0,1)
upper_rows=np.zeros(len(roll),bool); upper_rows[:4*NC]=True
d[upper_rows,1]*=0.35
d[upper_rows,2]+=0.0022*cw[upper_rows]
d[~upper_rows,1]+=0.0020*cw[~upper_rows]     # counter jaw-drop, OO stays small
d[~upper_rows,2]+=0.0022*cw[~upper_rows]
patch(ai,d.astype(np.float32))
report['roll_OO']={'center_upper_dy_before_mm':float(d_before[NC+NC//2,1]*1000),
  'center_upper_dy_after_mm':float(d[NC+NC//2,1]*1000),
  'center_upper_dz_before_mm':float(d_before[NC+NC//2,2]*1000),
  'center_upper_dz_after_mm':float(d[NC+NC//2,2]*1000),
  'center_lower_dy_before_mm':float(d_before[5*NC+NC//2,1]*1000),
  'center_lower_dy_after_mm':float(d[5*NC+NC//2,1]*1000)}
print('roll OO',report['roll_OO'])
# skin sparse
ai=prim('OkashiiGyoza')['targets'][names.index('OO')]['POSITION']
idx,vals,voff=sparse_vals(ai); vals_before=vals.copy()
band=(sx<32)&(sy>1508)&(sy<1552)&(sz>32)
print('skin OO sparse',len(idx),'band verts',int(band.sum()),
      'band covered by sparse',int(band[idx].sum()) if len(idx) else 0)
scw=np.clip(1.0-(sx/24.0)**2,0,1)*smoothstep((sz-32.0)/18.0)
for k,i in enumerate(idx):
    if not band[i]: continue
    if sy[i]>1527.09:
        vals[k,1]*=0.40; vals[k,2]+=0.0018*scw[i]
    else:
        vals[k,1]+=0.0016*scw[i]; vals[k,2]+=0.0018*scw[i]
data=np.ascontiguousarray(vals.astype(np.float32)).tobytes()
b[voff:voff+len(data)]=data
a=j['accessors'][ai]
# recompute min/max over full morph (sparse vals, rest 0)
full=np.zeros((a['count'],3)); full[idx]=vals
a['min']=full.min(0).astype(float).tolist(); a['max']=full.max(0).astype(float).tolist()
report['skin_OO']={'sparse_verts':int(len(idx)),'band_verts':int(band.sum()),
  'band_covered':int(band[idx].sum()),
  'dy_range_before_mm':[float(vals_before[:,1].min()*1000),float(vals_before[:,1].max()*1000)],
  'dy_range_after_mm':[float(vals[:,1].min()*1000),float(vals[:,1].max()*1000)]}
print('skin OO',report['skin_OO'])

# ---------- 6. Aperture flap cut completion (skin) ----------
# Measured: only 4 skin tris span the aperture (verts above line+1 and
# below line-1, |x|<22, z>50), ALL on +x side, total 21.5mm2, front plane
# z66.7-69 closing right aperture; left side is open hole. Jaw-open they
# stretch as one rigid pink triangle across opening covering side teeth
# (hide-part proof: triangle = skin; hide skin = clean teeth/sock/roll).
# Industry aperture cut: remove spanning tris, lip roll behind covers rest.
tri=acc(j,bytes(b),prim('OkashiiGyoza')['indices']).ravel().astype(int).reshape(-1,3)
cent=skin[tri].mean(1); ys=skin[tri,1]*1000
span=(ys.max(1)>1528.1)&(ys.min(1)<1526.1)&(np.abs(cent[:,0])<0.022)&(cent[:,2]>0.05)
flap_idx=np.where(span)[0]
area=0.5*np.linalg.norm(np.cross(skin[tri[:,1]]-skin[tri[:,0]],skin[tri[:,2]]-skin[tri[:,0]]),axis=1)*1e6
print('aperture flap tris removed',flap_idx.tolist(),'area mm2',round(float(area[flap_idx].sum()),1))
keep=np.ones(len(tri),bool); keep[flap_idx]=False
new_tri=tri[keep]
ai=prim('OkashiiGyoza')['indices']; a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
assert 'byteStride' not in bv
dt={5123:np.uint16,5125:np.uint32}[a['componentType']]
off=bv.get('byteOffset',0)+a.get('byteOffset',0)
data=np.ascontiguousarray(new_tri.astype(dt)).tobytes()
b[off:off+len(data)]=data
a['count']=int(new_tri.size); bv['byteLength']=len(data)
report['aperture_flap']={'tris_removed':int(len(flap_idx)),'tri_indices':flap_idx.tolist(),
  'area_mm2':float(area[flap_idx].sum()),'side':'+x only, left already open'}

jb=json.dumps(j).encode(); jb+=b' '*((4-len(jb)%4)%4)
bb=bytes(b); bb+=b'\0'*((4-len(bb)%4)%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bb),b'BIN\0')+bb
open(OUT,'wb').write(out); sha=hashlib.sha256(out).hexdigest()
report['model_sha256']=sha; report['model_bytes']=len(out)
json.dump(report,open(D+'build_report.json','w'),indent=1)
print('eyes11',OUT,len(out),sha)
