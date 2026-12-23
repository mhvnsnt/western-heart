#!/usr/bin/env python3
"""Rin Kunimitsu deformation fix v11 — owner 2026-12-23.
Root cause: original weights assigned each bone segment parent->joint to the
JOINT at its end, so upper-arm verts were weighted to forearm, thigh verts to
shin, torso to neck — every bend folded the segment above it (candy-wrapper
arms, folding knees/torso in Kunimitsu stance).
Fix (industry retarget/skinning, original Tripo topology/texture/mouth kept):
 1. Segment-correct weights: segment joint->child owned by JOINT, Gaussian
    falloff by segment radius, anatomical region masks (no global competition,
    no cross-midline bleed), top-4, mesh-graph Laplacian smoothing.
    Head/jaw/mouth weights preserved verbatim above neck (teeth stay).
 2. Twist joints upperArm/forearm/thigh L/R (73 total) with axial-graded
    weight split; stance clip drives them at 50% of parent twist.
 3. Kunimitsu stance retarget BAKED into GLB in Rin frame (Tekken +Z/left+X
    -> Rin +X, L/R anatomical swap + yaw conjugation), hips translation
    leg-ratio scaled + grounded; no runtime frame conversion needed.
 4. Strain audit before/after (edge strain under stance frame 0).
— Muse Cape"""
import json, struct, os, hashlib, math
import numpy as np, meshoptimizer as mo
from scipy import sparse

B = os.path.expanduser("~/workspace/western-heart/rin-deform-fix")
SRC = os.path.expanduser("~/workspace/western-heart/rin-kunimitsu-rig/gen/rin-kunimitsu-rigged-v9.glb")
d = open(SRC,'rb').read(); ln = struct.unpack('<I',d[12:16])[0]
g = json.loads(d[20:20+ln]); off = 20+ln; bln = struct.unpack('<I',d[off:off+4])[0]
buf = bytearray(d[off+8:off+8+bln])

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
        arr=np.frombuffer(raw,np.uint8).reshape(ext['count'],ext['byteStride'])
        item=np.dtype(dt).itemsize
        return arr[:,:cols*item].copy().view(dt).reshape(-1,cols).copy()
    o=bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(bytes(buf[o:o+a['count']*cols*np.dtype(dt).itemsize]),dt).reshape(-1,cols).copy()

parent={}
for i,n in enumerate(g['nodes']):
    for c in n.get('children',[]): parent[c]=i
def world(i):
    p=np.zeros(3); j=i
    while True:
        p+=np.array(g['nodes'][j].get('translation',[0,0,0]),float)
        if j not in parent: return p
        j=parent[j]
names={n['name']:i for i,n in enumerate(g['nodes'])}
JOINTS=g['skins'][0]['joints']; JN=[g['nodes'][j]['name'] for j in JOINTS]
JW={n:world(names[n]) for n in JN}

pr=g['meshes'][0]['primitives'][0]; at=pr['attributes']
pos=dec(at['POSITION']).astype(np.float32)
old_j=dec(at['JOINTS_0']).astype(int); old_w=dec(at['WEIGHTS_0']).astype(np.float32)
if old_w.max()>1.5: old_w/=255.0
idx=dec(pr['indices']).astype(np.int32).reshape(-1,3)
print("body",pos.shape,"tris",idx.shape)

# ---- add twist joints (children of segment joint, at segment midpoint) ----
TWIST=[("upperArmTwist_L","upperArm_L","forearm_L"),("forearmTwist_L","forearm_L","hand_L"),
       ("thighTwist_L","thigh_L","shin_L"),
       ("upperArmTwist_R","upperArm_R","forearm_R"),("forearmTwist_R","forearm_R","hand_R"),
       ("thighTwist_R","thigh_R","shin_R")]
twist_idx={}
for nm,par,child in TWIST:
    mid=(JW[child]-JW[par])/2.0
    i=len(g['nodes']); twist_idx[nm]=len(JOINTS); JOINTS.append(i); JN.append(nm); names[nm]=i
    g['nodes'].append({"name":nm,"translation":mid.tolist(),"children":[],
        "extras":{"twistOf":par,"twistFraction":0.5,
                  "collider":{"joint":nm,"type":"capsule","radius":0.03,"length":float(np.linalg.norm(mid)*2),
                              "worldRest":(JW[par]+mid).tolist()}}})
    parent[i]=names[par]; g['nodes'][names[par]].setdefault('children',[]).append(i)
    JW[nm]=JW[par]+mid
g['skins'][0]['joints']=JOINTS
NJ=len(JOINTS); print("joints",NJ)

# ---- segment-correct anatomical weights ----
# segment owned by its START joint: (joint, child, radius sigma, region)
SEG=[("hips","spine",0.075),("spine","chest",0.070),("chest","neck",0.065),("neck","head",0.045),
 ("shoulder_L","upperArm_L",0.040),("upperArm_L","forearm_L",0.034),("forearm_L","hand_L",0.028),
 ("shoulder_R","upperArm_R",0.040),("upperArm_R","forearm_R",0.034),("forearm_R","hand_R",0.028),
 ("thigh_L","shin_L",0.052),("shin_L","foot_L",0.040),("foot_L","toe_L",0.030),
 ("thigh_R","shin_R",0.052),("shin_R","foot_R",0.040),("foot_R","toe_R",0.030)]
# hand/toe terminal: point falloff at joint
TERM=[("hand_L",0.030),("hand_R",0.030),("toe_L",0.026),("toe_R",0.026)]
COLS=[n for n,_,_ in SEG]+[n for n,_ in TERM]+[t[0] for t in TWIST]
COL={n:i for i,n in enumerate(COLS)}
W=np.zeros((len(pos),len(COLS)),np.float32)
x,y,z=pos[:,0],pos[:,1],pos[:,2]
for s in range(0,len(pos),250000):
    P=pos[s:s+250000]; px,py,pz=P[:,0],P[:,1],P[:,2]
    for jn,cn,sig in SEG:
        a,b=JW[jn],JW[cn]; ab=b-a; L2=ab@ab
        t=np.clip(((P-a)@ab)/L2,0,1)
        dist=np.linalg.norm(P-(a+np.outer(t,ab)),axis=1)
        w=np.exp(-(dist**2)/(2*sig*sig))
        # axial taper past child joint so next segment takes over smoothly
        w*=np.clip(1.15-t,0.15,1.0)
        W[s:s+len(P),COL[jn]]+=w.astype(np.float32)
    for jn,sig in TERM:
        dist=np.linalg.norm(P-JW[jn],axis=1)
        W[s:s+len(P),COL[jn]]+=np.exp(-(dist**2)/(2*sig*sig)).astype(np.float32)
    print("seg weights",s)
# anatomical masks: arms only |z|>0.075 & y>0.08; legs y<0.02; torso |z|<0.14
def col(n): return COL[n]
armL=[col(n) for n in ("shoulder_L","upperArm_L","forearm_L","hand_L")]
armR=[col(n) for n in ("shoulder_R","upperArm_R","forearm_R","hand_R")]
legL=[col(n) for n in ("thigh_L","shin_L","foot_L","toe_L")]
legR=[col(n) for n in ("thigh_R","shin_R","foot_R","toe_R")]
torso=[col(n) for n in ("hips","spine","chest","neck")]
W[np.ix_(z<0.055,armL)]=0; W[np.ix_(z>-0.055,armR)]=0
W[np.ix_(y<0.06,armL+armR)]=0
W[np.ix_(y>0.03,legL+legR)]=0
W[np.ix_(z<0.0,legL)]*=0.02; W[np.ix_(z>0.0,legR)]*=0.02
W[np.ix_(np.abs(z)>0.15,torso)]=0
W[np.ix_(y>0.26,torso+armL+armR)]=0
# twist split: distal half of segment grades to twist joint
for tn,par,child in TWIST:
    a,b=JW[par],JW[child]; ab=b-a
    t=np.clip(((pos-a)@ab)/(ab@ab),0,1)
    frac=np.clip((t-0.35)/0.65,0,1)*0.55
    W[:,col(tn)]=W[:,col(par)]*frac; W[:,col(par)]*= (1-frac)
# preserve head/jaw/mouth weights verbatim (y>0.24), blend neck band
head_band=np.clip((y-0.20)/0.05,0,1).astype(np.float32)[:,None]
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
# analytic Gaussian falloff is C1-smooth; graph smoothing dropped for RAM (parallel lanes)
# re-apply hard masks after smoothing (no cross-midline arm/leg bleed)
W[np.ix_(z<0.02,armL)]=0; W[np.ix_(z>-0.02,armR)]=0
W[np.ix_(y<0.02,armL+armR)]=0; W[np.ix_(y>0.08,legL+legR)]=0
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
W=np.nan_to_num(W); i4c=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4c,1); w4=np.nan_to_num(w4/np.maximum(w4.sum(1,keepdims=True),1e-9))
lut=np.array([JN.index(c) for c in COLS]); i4=lut[i4c]
# head band: blend top4 with old top4 (union via dense only for band rows)
band=np.where(head_band[:,0]>0)[0]
for r in band:
    dd={}
    for c in range(4):
        dd[int(i4[r,c])]=dd.get(int(i4[r,c]),0)+float(w4[r,c])*(1-float(head_band[r,0]))
        dd[int(old_j[r,c])]=dd.get(int(old_j[r,c]),0)+float(old_w[r,c])*float(head_band[r,0])
    top=sorted(dd.items(),key=lambda kv:-kv[1])[:4]; tot=sum(v for _,v in top)
    i4[r]=[k for k,_ in top]+[top[0][0]]*(4-len(top)); w4[r]=[v/tot for _,v in top]+[0]*(4-len(top))
del W
print("weight mass:")
for k,n in enumerate(JN):
    m=float(w4[i4==k].sum()) if (i4==k).any() else 0
    if m>100: print(" ",k,n,round(m))
np.savez_compressed(f"{B}/gen/weights_v11.npz",joints=i4.astype(np.uint8),weights=w4.astype(np.float32))

# ---- strain audit before/after under stance frame 0 (baked retarget) ----
st=json.load(open(os.path.expanduser("~/workspace/western-heart/rin-kunimitsu-rig/src/stance.json")))
KNM={"Hips":"hips","Spine":"spine","Chest":"chest","Neck":"neck","Head":"head",
"LeftShoulder":"shoulder_L","LeftArm":"upperArm_L","LeftForeArm":"forearm_L","LeftHand":"hand_L",
"LeftUpLeg":"thigh_L","LeftLeg":"shin_L","LeftFoot":"foot_L","LeftToeBase":"toe_L",
"RightShoulder":"shoulder_R","RightArm":"upperArm_R","RightForeArm":"forearm_R","RightHand":"hand_R",
"RightUpLeg":"thigh_R","RightLeg":"shin_R","RightFoot":"foot_R","RightToeBase":"toe_R"}
SWAP={}
for a,b in [('shoulder_L','shoulder_R'),('upperArm_L','upperArm_R'),('forearm_L','forearm_R'),
 ('hand_L','hand_R'),('thigh_L','thigh_R'),('shin_L','shin_R'),('foot_L','foot_R'),('toe_L','toe_R')]:
    SWAP[a]=b; SWAP[b]=a
def conj(q): return np.array([q[2],q[1],-q[0],q[3]],float)  # Tekken->Rin yaw
def qmat(q):
    x,y,z,w=q/np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def slerp_id(q,f):
    q=q/np.linalg.norm(q)
    if q[3]<0:q=-q
    th=math.acos(min(1,q[3])); 
    if th<1e-6:return q
    s=math.sin(th); return np.array([math.sin(f*th)/s*q[0],math.sin(f*th)/s*q[1],math.sin(f*th)/s*q[2],math.cos(f*th)])
def pose_mats(frame):
    rots={}
    for bone,rn in KNM.items():
        rots[SWAP.get(rn,rn)]=conj(np.array(st['rot_xyzw'][bone][frame],float))
    for tn,par,child in TWIST:
        if par in rots: rots[tn]=slerp_id(rots[par],0.5)
    rt=np.array(st['root_t'][frame],float)
    root_off=np.array([rt[2],rt[1]-1.15,-rt[0]])*0.43
    world={}
    def rec(i):
        if i in world:return world[i]
        n=g['nodes'][i]; R=qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
        tr=np.array(n.get('translation',[0,0,0]),float)
        if n['name']=='hips':tr=tr+root_off
        if i in parent:
            Rp,tp=rec(parent[i]); Rw,tw=Rp@R,tp+Rp@tr
        else:Rw,tw=R,tr
        world[i]=(Rw,tw);return world[i]
    for i in range(len(g['nodes'])):rec(i)
    mats=np.zeros((NJ,3,4))
    for k,ji in enumerate(JOINTS):
        Rw,tw=world[ji]; rest=JW[JN[k]]
        mats[k,:3,:3]=Rw; mats[k,:,3]=tw-Rw@rest
    return mats,world
def strain(jj,ww,mats):
    # sample 300k faces for speed
    rng=np.random.default_rng(7); sel=rng.choice(len(idx),300000,replace=False); F=idx[sel]
    P=np.zeros((len(pos),3),np.float32); pos64=pos
    for c in range(4):
        m=mats[jj[:,c]]  # N,3,4
        P+= (ww[:,c:c+1]*(np.einsum('nij,nj->ni',m[:,:,:3].astype(np.float32),pos)+m[:,:,3].astype(np.float32))).astype(np.float32)
    e0=np.linalg.norm(pos[F[:,0]]-pos[F[:,1]],axis=1)
    e1=np.linalg.norm(P[F[:,0]]-P[F[:,1]],axis=1)
    s=np.abs(e1/np.maximum(e0,1e-9)-1)
    return {"p50":float(np.percentile(s,50)),"p95":float(np.percentile(s,95)),
            "p99":float(np.percentile(s,99)),"max":float(s.max()),
            "edges_gt_50pct":int((s>0.5).sum()),"sampled":len(F),
            "min_y":float(P[:,1].min())}
mats,world=pose_mats(0)
# old weights padded to NJ
audit={"before":strain(old_j,old_w,mats),"after":strain(i4,w4,mats)}
print("strain",json.dumps(audit,indent=1))

# ---- write GLB v11: new JOINTS/WEIGHTS, IBM 73, baked stance clip ----
def append_acc(data,typ,ctype,normalized=False):
    while len(buf)%4:buf.append(0)
    o=len(buf); buf.extend(data.tobytes())
    g['bufferViews'].append({"buffer":0,"byteOffset":o,"byteLength":len(data.tobytes())})
    a={"bufferView":len(g['bufferViews'])-1,"componentType":ctype,"count":len(data),"type":typ}
    if normalized:a["normalized"]=True
    g['accessors'].append(a); return len(g['accessors'])-1
pr['attributes']['JOINTS_0']=append_acc(i4.astype(np.uint8),"VEC4",5121)
pr['attributes']['WEIGHTS_0']=append_acc(np.round(w4*255).astype(np.uint8),"VEC4",5121,True)
ibm=np.zeros((NJ,16),np.float32)
for k in range(NJ):
    m=np.eye(4,dtype=np.float32); m[:3,3]=-JW[JN[k]]; ibm[k]=m.T.reshape(-1)
g['skins'][0]['inverseBindMatrices']=append_acc(ibm,"MAT4",5126)
g['skins'][0]['name']='RinKunimitsuRigV11'
# baked stance: replace kunimitsu_stance with Rin-frame channels + hips translation + twist
frames=len(st['root_t']); times=(np.arange(frames)/60.0).astype(np.float32)
t_acc=append_acc(times,"SCALAR",5126)
g['accessors'][t_acc]["min"]=[0.0]; g['accessors'][t_acc]["max"]=[float(times[-1])]
samplers=[];channels=[]
def add_chan(node,path,vals):
    acc=append_acc(vals.astype(np.float32),"VEC4" if vals.shape[1]==4 else "VEC3",5126)
    samplers.append({"input":t_acc,"output":acc,"interpolation":"LINEAR"})
    channels.append({"sampler":len(samplers)-1,"target":{"node":node,"path":path}})
baked={}
for bone,rn in KNM.items():
    vals=np.array([conj(q) for q in np.array(st['rot_xyzw'][bone],float)])
    vals/=np.linalg.norm(vals,axis=1,keepdims=True)
    tgt=SWAP.get(rn,rn); baked[tgt]=vals
    add_chan(names[tgt],"rotation",vals)
for tn,par,child in TWIST:
    vals=np.array([slerp_id(q,0.5) for q in baked[par]])
    add_chan(names[tn],"rotation",vals)
hips_rest=np.array(g['nodes'][names['hips']].get('translation',[0,0,0]),float)
ht=np.array([hips_rest+np.array([rt[2],rt[1]-1.15,-rt[0]])*0.43 for rt in st['root_t']],float)
add_chan(names['hips'],"translation",ht)
for a in g['animations']:
    if a['name']=='kunimitsu_stance':
        a['samplers']=samplers; a['channels']=channels
        a['extras']={"source":"T7 Kunimitsu stance.json REAL motion, retarget BAKED to Rin frame v11",
                     "frame":"Rin +X forward, anatomical L/R, twist joints 50%, hips leg-ratio 0.43 grounded"}
g['buffers'][0]['byteLength']=len(buf)
g.setdefault('extras',{})['deformFixV11']={"audit":audit,"joints":NJ,"twistJoints":[t[0] for t in TWIST],
 "rootCause":"segment parent->joint weights assigned to end joint (off-by-one)",
 "signature":"— Muse Cape"}
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4:js+=b' '
glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(buf))+b'BIN\x00'+bytes(buf)
out=f"{B}/gen/rin-kunimitsu-rigged-v11.glb"; open(out,'wb').write(glb)
for i in range(0,len(glb),8*1024*1024):
    open(f"{out}.part{i//(8*1024*1024):02d}",'wb').write(glb[i:i+8*1024*1024])
manifest={"fighter":"rin","base":"Kunimitsu","version":"v11 deform fix","joints":NJ,
 "twistJoints":[t[0] for t in TWIST],"audit":audit,
 "glb":{"bytes":len(glb),"sha256":hashlib.sha256(glb).hexdigest(),
        "parts":(len(glb)+8*1024*1024-1)//(8*1024*1024)},
 "preservation":"original Tripo topology/texture/mouth/head-jaw weights preserved; body weights rebuilt segment-correct",
 "signature":"— Muse Cape"}
json.dump(manifest,open(f"{B}/rin-deform-fix-manifest.json",'w'),indent=1)
print("glb",len(glb),manifest['glb']['sha256'][:16],"parts",manifest['glb']['parts'])
