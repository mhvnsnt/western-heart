#!/usr/bin/env python3
"""Rin hand/finger weight fix v14 — owner 2026-12-23: skin/bone weights on
hands/fingers stretch and distort them.

Measured root causes in v12/v13 (from the mesh, not guessed):
 1. Finger joints/bands were INVENTED at x=-0.024..+0.024, segment z to
    0.511. The actual Tripo hand sits at x=-0.104..-0.014 (arm centreline
    x~-0.057, not 0), fingertips at |z|=0.472. Measured finger bands
    (x-histogram dips at -0.086/-0.067/-0.049, thumb separated by a gap at
    x=-0.037, a=0.42-0.44 only): index -0.043, middle -0.058, ring -0.076,
    pinky -0.095, thumb -0.025. Knuckles a~0.44, tips a=0.472.
 2. Gaussian bands (sigma 0.0075) evaluated ~5e-6 at the real hand, then
    dense renormalisation inflated them to ~100%: the WHOLE finger mass
    landed on thumb1 (mass 4714/4833; index1 6/7; middle/ring/pinky 0).
    Any thumb/finger rotation would drag all fingers as one thumb blob.
 3. Arm-region blend faded radially from the invented axis x=0, so outer
    fingers (radial 0.06-0.105) kept old v11 weights while inner hand got
    v12 weights: a weight seam across the hand width = stretch in stance.
 4. Hand pivot at x=0, ~57mm (model units) outside the palm centre
    x=-0.058: wrist rotation orbited the hand instead of rotating it.

Fix (hand/finger region only; everything outside byte-identical to v13,
which includes the v13 armpit fix; Tripo topology/texture preserved):
 - Hand + finger joint pivots moved to measured palm/finger centres
   (node translations + IBMs updated; joint count/names unchanged).
 - Partition-of-unity weights by construction (sum=1 before top-4):
   forearm/forearmTwist -> hand across wrist a=0.398-0.422, hand ->
   fingers a=0.436-0.448 (thumb 0.418-0.430), finger bands = normalised
   softmax over measured centres (sigma 0.006), segment partitions at
   measured a=0.452/0.463 (thumb 0.430/0.437). Full strength across the
   whole hand width; blend to v13 only at proximal edge a=0.385-0.398.
 - finger_curl clip added (curl/release, measured pivots) so fingers are
   animatable; kunimitsu_stance channels untouched.
 - Audit: hand-region edge strain v13 vs v14 in stance frames + synthetic
   40deg finger curl strain v13 vs v14.
— Muse Cape"""
import json, struct, os, hashlib, math
import numpy as np, meshoptimizer as mo

B = os.path.expanduser("~/workspace/western-heart/rin-hand-fix")
SRC = os.path.expanduser("~/workspace/western-heart/rin-armpit-fix/gen/rin-kunimitsu-rigged-v13.glb")
d = open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]
buf=bytearray(d[off+8:off+8+bln])
def dec(ai):
    a=g['accessors'][ai]; bv=g['bufferViews'][a['bufferView']]
    ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
    dt={5126:np.float32,5120:np.int8,5121:np.uint8,5125:np.uint32,5123:np.uint16}[a['componentType']]
    cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    if ext:
        comp=bytes(buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']])
        if ext['mode']=='TRIANGLES':
            return np.asarray(mo.decode_index_buffer(ext['count'],ext['byteStride'],comp)).ravel().reshape(-1,3)
        raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],comp)
        if ext.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
        raw=raw.tobytes() if hasattr(raw,'tobytes') else bytes(raw)
        arr=np.frombuffer(raw,np.uint8).reshape(ext['count'],ext['byteStride']); item=np.dtype(dt).itemsize
        return arr[:,:cols*item].copy().view(dt).reshape(-1,cols).copy()
    o=bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(bytes(buf[o:o+a['count']*cols*np.dtype(dt).itemsize]),dt).reshape(-1,cols).copy()

parent={}
for i,n in enumerate(g['nodes']):
    for c in n.get('children',[]): parent[c]=i
names={n['name']:i for i,n in enumerate(g['nodes'])}
JOINTS=g['skins'][0]['joints']; JN=[g['nodes'][j]['name'] for j in JOINTS]
JIDX={n:k for k,n in enumerate(JN)}; NJ=len(JOINTS)
pr=g['meshes'][0]['primitives'][0]; at=pr['attributes']
pos=dec(at['POSITION']).astype(np.float32)
old_j=dec(at['JOINTS_0']).astype(int); old_w=dec(at['WEIGHTS_0']).astype(np.float32)
if old_w.max()>1.5: old_w/=255.0
idx=dec(pr['indices']).astype(np.int32).reshape(-1,3)
print("joints",NJ,"body",pos.shape,"tris",idx.shape)
def ss(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)

# measured hand anatomy (model units)
BANDS=[("index",-0.043),("middle",-0.058),("ring",-0.076),("pinky",-0.095)]
THUMB_X=-0.025; PALM=np.array([-0.058,0.212])  # x,y ; hand pivot a=0.415
SEG_A={"index":[0.442,0.455,0.463],"middle":[0.442,0.455,0.466],"ring":[0.442,0.455,0.466],"pinky":[0.440,0.449,0.457],"thumb":[0.418,0.424,0.428]}
SEG_B={"index":(0.452,0.460),"middle":(0.452,0.463),"ring":(0.452,0.463),"pinky":(0.446,0.454),"thumb":(0.422,0.426)}

new_j=old_j.copy(); new_w=old_w.copy(); region_rows=[]
for side,s in (("L",1.0),("R",-1.0)):
    a=s*pos[:,2]
    region=(a>0.385)&(a<0.48)&(pos[:,1]>0.17)&(pos[:,1]<0.26)&(pos[:,0]>-0.115)&(pos[:,0]<0.005)
    rows=np.where(region)[0]; region_rows.append(rows)
    aa=a[rows].astype(np.float64); xx=pos[rows,0].astype(np.float64)
    hand_share=ss(0.398,0.422,aa)                     # wrist partition
    is_thumb=xx>-0.037
    fing=np.where(is_thumb, ss(0.410,0.418,aa), ss(0.436,0.448,aa))
    # finger band softmax (normalised partition, fingers only)
    centres=np.array([c for _,c in BANDS])
    band=np.exp(-((xx[:,None]-centres[None,:])**2)/(2*0.006**2))
    band/=band.sum(1,keepdims=True)
    # segment partitions
    def segs(b1,b2):
        return [1-ss(b1-0.003,b1+0.003,aa),
                ss(b1-0.003,b1+0.003,aa)*(1-ss(b2-0.003,b2+0.003,aa)),
                ss(b2-0.003,b2+0.003,aa)]
    tseg=segs(*SEG_B["thumb"])
    cols={}
    prox=1-hand_share
    # proximal share keeps v13 forearm/forearmTwist proportion
    fo_old=np.zeros(len(rows)); ft_old=np.zeros(len(rows))
    for c in range(4):
        fo_old+=np.where(old_j[rows,c]==JIDX[f"forearm_{side}"],old_w[rows,c],0)
        ft_old+=np.where(old_j[rows,c]==JIDX[f"forearmTwist_{side}"],old_w[rows,c],0)
    tot=np.maximum(fo_old+ft_old,1e-6)
    cols[f"forearm_{side}"]=prox*fo_old/tot
    cols[f"forearmTwist_{side}"]=prox*ft_old/tot
    cols[f"hand_{side}"]=hand_share*(1-fing)
    for fi,(fname,_) in enumerate(BANDS):
        for si in range(3):
            cols[f"{fname}{si+1}_{side}"]=np.where(is_thumb,0.0,hand_share*fing*band[:,fi]*segs(*SEG_B[fname])[si])
    for si in range(3):
        cols[f"thumb{si+1}_{side}"]=np.where(is_thumb,hand_share*fing*tseg[si],0.0)
    # blend to v13 only at proximal edge
    blend=ss(0.385,0.398,aa)
    dense={JIDX[k]:v*blend for k,v in cols.items()}
    for c in range(4):
        oj,ow=old_j[rows,c],old_w[rows,c]*(1-blend)
        for jj in np.unique(oj):
            m=oj==jj
            dense.setdefault(int(jj),np.zeros(len(rows)))[m]+=ow[m]
    K=sorted(dense.keys()); M=np.stack([dense[k] for k in K],1)
    M/=np.maximum(M.sum(1,keepdims=True),1e-9)
    top=np.argsort(-M,axis=1)[:,:4]; w4=np.take_along_axis(M,top,1)
    w4/=np.maximum(w4.sum(1,keepdims=True),1e-9)
    new_j[rows]=np.array(K)[top]; new_w[rows]=w4.astype(np.float32)
    print(side,"hand rows",len(rows))
region_rows=np.unique(np.concatenate(region_rows))
outside=np.ones(len(pos),bool); outside[region_rows]=False
outside_identical=bool((new_j[outside]==old_j[outside]).all() and (new_w[outside]==old_w[outside]).all())
print("outside-hand identical",outside_identical)

def mass(jj,ww):
    out={}
    for nm in JN:
        if any(t in nm for t in ("hand","thumb","index","middle","ring","pinky")):
            k=JIDX[nm]; out[nm]=round(float(ww[jj==k].sum())) if (jj==k).any() else 0
    return out
mass_old,mass_new=mass(old_j,old_w),mass(new_j,new_w)
print("mass old",mass_old); print("mass new",mass_new)

# ---- move hand/finger pivots to measured centres (translations + IBM) ----
def world_rest(i,translations):
    p=np.zeros(3)
    while True:
        p+=translations[i]
        if i not in parent: return p
        i=parent[i]
old_trans={i:np.array(n.get('translation',[0,0,0]),float) for i,n in enumerate(g['nodes'])}
new_trans=dict(old_trans)
for side,s in (("L",1.0),("R",-1.0)):
    hand_rest=np.array([PALM[0],PALM[1],s*0.415])
    forearm_rest=world_rest(names[f"forearm_{side}"],old_trans)
    new_trans[names[f"hand_{side}"]]=hand_rest-forearm_rest
    for fname,cx in BANDS+[("thumb",THUMB_X)]:
        seg_a=SEG_A[fname]
        prev=hand_rest
        for si in range(3):
            rest=np.array([cx,0.211 if fname!="thumb" else 0.209,s*seg_a[si]])
            new_trans[names[f"{fname}{si+1}_{side}"]]=rest-prev; prev=rest
for i,t in new_trans.items():
    if not np.allclose(t,old_trans[i]): g['nodes'][i]['translation']=[float(v) for v in t]

# ---- audit: stance strain + synthetic finger curl, v13 vs v14 ----
anim=next(a for a in g['animations'] if a['name']=='kunimitsu_stance')
chan={}
for c in anim['channels']: chan[g['nodes'][c['target']['node']]['name']]=(c,anim['samplers'][c['sampler']])
def qmat(q):
    x,y,z,w=q/np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def pose_mats(frame,translations,curl_deg=0.0):
    rots={}
    for name,(c,samp) in chan.items():
        if c['target']['path']!='rotation': continue
        vals=dec(samp['output']).astype(float); rots[name]=vals[min(frame,len(vals)-1)]
    if curl_deg:
        for side,s in (("L",1.0),("R",-1.0)):
            th=math.radians(curl_deg)*s
            q=np.array([math.sin(th/2),0,0,math.cos(th/2)])
            for fname,_ in BANDS+[("thumb",0)]:
                for si in range(3): rots[f"{fname}{si+1}_{side}"]=q
    world={}
    def rec(i):
        if i in world: return world[i]
        n=g['nodes'][i]; R=qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
        tr=translations[i]
        if i in parent:
            Rp,tp=rec(parent[i]); Rw,tw=Rp@R,tp+Rp@tr
        else: Rw,tw=R,tr
        world[i]=(Rw,tw); return world[i]
    for i in range(len(g['nodes'])): rec(i)
    mats=np.zeros((NJ,3,4))
    for k,ji in enumerate(JOINTS):
        Rw,tw=world[ji]; rest=world_rest(ji,translations)
        mats[k,:,:3]=Rw; mats[k,:,3]=tw-Rw@rest
    return mats
def skin(rows,jj,ww,mats):
    P=pos[rows].astype(np.float64); out=np.zeros_like(P)
    for c in range(4):
        m=mats[jj[rows,c]]
        out+=ww[rows,c:c+1]*(np.einsum('nij,nj->ni',m[:,:,:3],P)+m[:,:,3])
    return out
in_reg=np.zeros(len(pos),bool); in_reg[region_rows]=True
F=idx[in_reg[idx].all(1)]
rng=np.random.default_rng(14)
if len(F)>200000: F=F[rng.choice(len(F),200000,replace=False)]
rows_u,inv=np.unique(F.ravel(),return_inverse=True); F_inv=inv.reshape(-1,3)
def strain(jj,ww,mats):
    P=skin(rows_u,jj,ww,mats)
    e0=np.linalg.norm(pos[F[:,0]]-pos[F[:,1]],axis=1)
    e1=np.linalg.norm(P[F_inv[:,0]]-P[F_inv[:,1]],axis=1)
    st=np.abs(e1/np.maximum(e0,1e-9)-1)
    return {"p50":float(np.percentile(st,50)),"p95":float(np.percentile(st,95)),
            "p99":float(np.percentile(st,99)),"edges_gt_50pct":int((st>0.5).sum()),"sampled_faces":len(F)}
audit={}
for frame in (0,32,64):
    audit[f"frame{frame}"]={"v13":strain(old_j,old_w,pose_mats(frame,old_trans)),
                            "v14":strain(new_j,new_w,pose_mats(frame,new_trans))}
    print(frame,json.dumps(audit[f"frame{frame}"]))
audit["finger_curl_40deg"]={"v13":strain(old_j,old_w,pose_mats(0,old_trans,40)),
                            "v14":strain(new_j,new_w,pose_mats(0,new_trans,40))}
print("curl",json.dumps(audit["finger_curl_40deg"]))

# ---- write GLB v14 ----
def append_acc(data,typ,ctype,normalized=False):
    while len(buf)%4: buf.append(0)
    o=len(buf); raw=data.tobytes(); buf.extend(raw)
    g['bufferViews'].append({"buffer":0,"byteOffset":o,"byteLength":len(raw)})
    a={"bufferView":len(g['bufferViews'])-1,"componentType":ctype,"count":len(data),"type":typ}
    if normalized: a["normalized"]=True
    g['accessors'].append(a); return len(g['accessors'])-1
pr['attributes']['JOINTS_0']=append_acc(new_j.astype(np.uint8),"VEC4",5121)
pr['attributes']['WEIGHTS_0']=append_acc(np.round(new_w*255).astype(np.uint8),"VEC4",5121,True)
# IBMs for moved pivots (identity rotation, translation=-rest)
ibm=dec(g['skins'][0]['inverseBindMatrices']).astype(np.float32).reshape(-1,16)
for side in ("L","R"):
    for nm in [f"hand_{side}"]+[f"{f}{si+1}_{side}" for f,_ in BANDS+[("thumb",0)] for si in range(3)]:
        k=JIDX[nm]; rest=world_rest(names[nm],new_trans)
        M=np.eye(4,dtype=np.float32); M[:3,3]=-rest
        ibm[k]=M.T.ravel()  # column-major
g['skins'][0]['inverseBindMatrices']=append_acc(ibm,"MAT4",5126)
g['skins'][0]['name']='RinKunimitsuRigV14'
# finger_curl clip: 0 -> curl -> hold -> release over 1.6s
times=np.array([0,0.6,1.0,1.6],np.float32); t_acc=append_acc(times,"SCALAR",5126)
g['accessors'][t_acc].update({"min":[0.0],"max":[1.6]})
channels=[]; samplers=[]
for side,s in (("L",1.0),("R",-1.0)):
    for fname,_ in BANDS+[("thumb",0)]:
        for si,deg in enumerate((38,48,30)):
            th=math.radians(deg)*s; q=[math.sin(th/2),0,0,math.cos(th/2)]
            vals=np.array([[0,0,0,1],q,q,[0,0,0,1]],np.float32)
            samplers.append({"input":t_acc,"output":append_acc(vals,"VEC4",5126),"interpolation":"LINEAR"})
            channels.append({"sampler":len(samplers)-1,"target":{"node":names[f"{fname}{si+1}_{side}"],"path":"rotation"}})
g['animations'].append({"name":"finger_curl","channels":channels,"samplers":samplers,
    "extras":{"source":"measured-pivot finger curl test/release v14","signature":"— Muse Cape"}})
g['buffers'][0]['byteLength']=len(buf)
g.setdefault('extras',{})['handFixV14']={"audit":audit,"massOld":mass_old,"massNew":mass_new,
    "outsideHandIdentical":outside_identical,"measuredBands":{f:c for f,c in BANDS},"thumbX":THUMB_X,
    "rootCause":"invented finger bands/pivots at x -0.024..0.024 z to 0.511 vs actual hand x -0.104..-0.014 tips 0.472; "
                "tiny Gaussian bands renormalised to whole-hand thumb1; radial blend seam across hand; hand pivot outside palm",
    "signature":"— Muse Cape"}
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4: js+=b' '
glb=(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+
     struct.pack('<I',len(buf))+b'BIN\x00'+bytes(buf))
os.makedirs(f"{B}/gen",exist_ok=True)
out=f"{B}/gen/rin-kunimitsu-rigged-v14.glb"; open(out,'wb').write(glb)
nparts=0
for i in range(0,len(glb),8*1024*1024):
    open(f"{out}.part{i//(8*1024*1024):02d}",'wb').write(glb[i:i+8*1024*1024]); nparts+=1
manifest={"fighter":"rin","base":"Kunimitsu","version":"v14 hand/finger weight fix (includes v13 armpit)",
 "joints":NJ,"audit":audit,"massOld":mass_old,"massNew":mass_new,
 "outsideHandIdentical":outside_identical,"measuredBands":{f:c for f,c in BANDS},"thumbX":THUMB_X,
 "glb":{"bytes":len(glb),"sha256":hashlib.sha256(glb).hexdigest(),"parts":nparts},
 "preservation":"v13 weights byte-identical outside hand region; original Tripo topology/texture preserved",
 "signature":"— Muse Cape"}
json.dump(manifest,open(f"{B}/rin-hand-fix-manifest.json",'w'),indent=1)
print("glb",len(glb),manifest['glb']['sha256'][:16],"parts",nparts)
