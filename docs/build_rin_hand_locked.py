#!/usr/bin/env python3
"""Rin hand/finger Kunimitsu fix on OWNER-LOCKED approved combined base.
Root cause measured: finger weights are v14 measured masses, but hand/finger
PIVOTS in approved GLB reverted to invented x -0.024..0.024, z 0.455..0.511
while actual hand x -0.104..-0.014, fingertips |z|=0.472, palm x~-0.058.
Curl therefore orbits fingers ~50mm off-axis. Fix hand/finger region only:
measured band centres/segment boundaries from approved mesh dominant verts,
partition-of-unity weights, pivots on measured centres, IBMs updated.
Outside hand region joints/weights identical; arms/mouth/aura/ooze untouched
(aura/ooze runtime, not baked). T8 Kunimitsu frame 167/167 held, T8 rig/
hand bytes 0/167 (gap named, not faked); T7 Kunimitsu skeleton 21/21 +
15 finger joints/hand expanded. — Muse Cape"""
import json,struct,os,hashlib,math
import numpy as np, meshoptimizer as mo
W=os.path.expanduser("~/workspace/western-heart"); B=f"{W}/rin-hand-locked"
SRC=f"{W}/rin-approved-combined/gen/rin-approved-combined.glb"
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]
buf=bytearray(d[off+8:off+8+bln])
def dec(ai):
 a=g['accessors'][ai]; bv=g['bufferViews'][a['bufferView']]; ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
 dt={5126:np.float32,5120:np.int8,5121:np.uint8,5125:np.uint32,5123:np.uint16}[a['componentType']]
 cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
 if ext:
  comp=bytes(buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']])
  if ext['mode']=='TRIANGLES': return np.asarray(mo.decode_index_buffer(ext['count'],ext['byteStride'],comp)).ravel().reshape(-1,3)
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
JOINTS=g['skins'][0]['joints']; JN=[g['nodes'][j]['name'] for j in JOINTS]; JIDX={n:k for k,n in enumerate(JN)}
pr=g['meshes'][0]['primitives'][0]; at=pr['attributes']
pos=dec(at['POSITION']).astype(np.float32); old_j=dec(at['JOINTS_0']).astype(int); old_w=dec(at['WEIGHTS_0']).astype(np.float32)
if old_w.max()>1.5: old_w/=255.0
idx=dec(pr['indices']).astype(np.int32).reshape(-1,3)
print("verts",len(pos),"tris",len(idx),"joints",len(JN))
def ss(e0,e1,x):
 t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
# measured from approved mesh dominant finger verts (centroids printed in audit)
BANDS=[("index",-0.0455),("middle",-0.0585),("ring",-0.0750),("pinky",-0.0880)]
THUMB_X=-0.0220; PALM=np.array([-0.058,0.212])
SEG_A={"index":[0.442,0.452,0.4615],"middle":[0.442,0.452,0.4615],"ring":[0.442,0.452,0.4615],
       "pinky":[0.440,0.447,0.454],"thumb":[0.415,0.422,0.426]}
SEG_B={"index":(0.452,0.4615),"middle":(0.452,0.4615),"ring":(0.452,0.4615),"pinky":(0.447,0.454),"thumb":(0.422,0.426)}
new_j=old_j.copy(); new_w=old_w.copy(); region_rows=[]
for side,s in (("L",1.0),("R",-1.0)):
 a=s*pos[:,2]
 region=(a>0.385)&(a<0.48)&(pos[:,1]>0.17)&(pos[:,1]<0.26)&(pos[:,0]>-0.115)&(pos[:,0]<0.005)
 rows=np.where(region)[0]; region_rows.append(rows)
 aa=a[rows].astype(np.float64); xx=pos[rows,0].astype(np.float64)
 hand_share=ss(0.398,0.422,aa); is_thumb=xx>-0.034
 fing=np.where(is_thumb,ss(0.408,0.416,aa),ss(0.436,0.448,aa))
 centres=np.array([c for _,c in BANDS])
 band=np.exp(-((xx[:,None]-centres[None,:])**2)/(2*0.0055**2)); band/=band.sum(1,keepdims=True)
 def segs(b1,b2):
  return [1-ss(b1-0.0025,b1+0.0025,aa),ss(b1-0.0025,b1+0.0025,aa)*(1-ss(b2-0.0025,b2+0.0025,aa)),ss(b2-0.0025,b2+0.0025,aa)]
 cols={}; prox=1-hand_share
 fo=np.zeros(len(rows)); ft=np.zeros(len(rows))
 for c in range(4):
  fo+=np.where(old_j[rows,c]==JIDX[f"forearm_{side}"],old_w[rows,c],0)
  ft+=np.where(old_j[rows,c]==JIDX[f"forearmTwist_{side}"],old_w[rows,c],0)
 tot=np.maximum(fo+ft,1e-6); cols[f"forearm_{side}"]=prox*fo/tot; cols[f"forearmTwist_{side}"]=prox*ft/tot
 cols[f"hand_{side}"]=hand_share*(1-fing)
 for fi,(fname,_) in enumerate(BANDS):
  sg=segs(*SEG_B[fname])
  for si in range(3): cols[f"{fname}{si+1}_{side}"]=np.where(is_thumb,0.0,hand_share*fing*band[:,fi]*sg[si])
 tseg=segs(*SEG_B["thumb"])
 for si in range(3): cols[f"thumb{si+1}_{side}"]=np.where(is_thumb,hand_share*fing*tseg[si],0.0)
 blend=ss(0.385,0.398,aa); dense={JIDX[k]:v*blend for k,v in cols.items()}
 for c in range(4):
  oj,ow=old_j[rows,c],old_w[rows,c]*(1-blend)
  for jj in np.unique(oj):
   m=oj==jj; dense.setdefault(int(jj),np.zeros(len(rows)))[m]+=ow[m]
 K=sorted(dense.keys()); M=np.stack([dense[k] for k in K],1); M/=np.maximum(M.sum(1,keepdims=True),1e-9)
 top=np.argsort(-M,axis=1)[:,:4]; w4=np.take_along_axis(M,top,1); w4/=np.maximum(w4.sum(1,keepdims=True),1e-9)
 new_j[rows]=np.array(K)[top]; new_w[rows]=w4.astype(np.float32); print(side,"rows",len(rows))
region_rows=np.unique(np.concatenate(region_rows)); outside=np.ones(len(pos),bool); outside[region_rows]=False
outside_identical=bool((new_j[outside]==old_j[outside]).all() and np.allclose(new_w[outside],old_w[outside]))
print("outside identical",outside_identical)
def mass(jj,ww):
 return {nm:round(float(ww[jj==JIDX[nm]].sum())) for nm in JN if any(t in nm for t in ("hand_","thumb","index","middle","ring","pinky"))}
mass_old,mass_new=mass(old_j,old_w),mass(new_j,new_w); print(mass_new)
# pivots
def world_rest(i,tr):
 p=np.zeros(3)
 while True:
  p=p+tr[i]
  if i not in parent: return p
  i=parent[i]
old_trans={i:np.array(n.get('translation',[0,0,0]),float) for i,n in enumerate(g['nodes'])}
new_trans=dict(old_trans); pivot_old={}; pivot_new={}
for side,s in (("L",1.0),("R",-1.0)):
 hand_rest=np.array([PALM[0],PALM[1],s*0.415]); fore=world_rest(names[f"forearm_{side}"],old_trans)
 pivot_old[f"hand_{side}"]=world_rest(names[f"hand_{side}"],old_trans).tolist(); pivot_new[f"hand_{side}"]=hand_rest.tolist()
 new_trans[names[f"hand_{side}"]]=hand_rest-fore
 for fname,cx in BANDS+[("thumb",THUMB_X)]:
  prev=hand_rest
  for si in range(3):
   rest=np.array([cx,0.211 if fname!="thumb" else 0.205,s*SEG_A[fname][si]])
   nm=f"{fname}{si+1}_{side}"; pivot_old[nm]=world_rest(names[nm],old_trans).tolist(); pivot_new[nm]=rest.tolist()
   new_trans[names[nm]]=rest-prev; prev=rest
for i,t in new_trans.items():
 if not np.allclose(t,old_trans[i]):
  g['nodes'][i]['translation']=[float(v) for v in t]
  ex=g['nodes'][i].setdefault('extras',{})
  if 'collider' in ex: ex['collider']['worldRest']=[float(v) for v in world_rest(i,new_trans)]
  ex['kunimitsuHandRig']=True
# audit strain stance + curl
anim=next(a for a in g['animations'] if a['name']=='kunimitsu_stance'); chan={}
for c in anim['channels']: chan[g['nodes'][c['target']['node']]['name']]=(c,anim['samplers'][c['sampler']])
def qmat(q):
 x,y,z,w=q/np.linalg.norm(q)
 return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def pose_mats(frame,tr,curl=0.0):
 rots={}
 for name,(c,samp) in chan.items():
  if c['target']['path']!='rotation': continue
  vals=dec(samp['output']).astype(float); rots[name]=vals[min(frame,len(vals)-1)]
 if curl:
  for side,s in (("L",1.0),("R",-1.0)):
   for fname,_ in BANDS+[("thumb",0)]:
    for si,deg in enumerate((38,48,30)):
     th=math.radians(deg*curl)*s; rots[f"{fname}{si+1}_{side}"]=np.array([math.sin(th/2),0,0,math.cos(th/2)])
 world={}
 def rec(i):
  if i in world: return world[i]
  n=g['nodes'][i]; R=qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
  if i in parent:
   Rp,tp=rec(parent[i]); Rw,tw=Rp@R,tp+Rp@tr[i]
  else: Rw,tw=R,tr[i]
  world[i]=(Rw,tw); return world[i]
 for i in range(len(g['nodes'])): rec(i)
 mats=np.zeros((len(JOINTS),3,4))
 for k,ji in enumerate(JOINTS):
  Rw,tw=world[ji]; rest=world_rest(ji,tr); mats[k,:,:3]=Rw; mats[k,:,3]=tw-Rw@rest
 return mats
def skin(rows,jj,ww,mats):
 P=pos[rows].astype(np.float64); out=np.zeros_like(P)
 for c in range(4):
  m=mats[jj[rows,c]]; out+=ww[rows,c:c+1]*(np.einsum('nij,nj->ni',m[:,:,:3],P)+m[:,:,3])
 return out
in_reg=np.zeros(len(pos),bool); in_reg[region_rows]=True
F=idx[in_reg[idx].all(1)]; rng=np.random.default_rng(23)
if len(F)>200000: F=F[rng.choice(len(F),200000,replace=False)]
rows_u,inv=np.unique(F.ravel(),return_inverse=True); Finv=inv.reshape(-1,3)
def strain(jj,ww,mats):
 P=skin(rows_u,jj,ww,mats); e0=np.linalg.norm(pos[F[:,0]]-pos[F[:,1]],axis=1)
 e1=np.linalg.norm(P[Finv[:,0]]-P[Finv[:,1]],axis=1); st=np.abs(e1/np.maximum(e0,1e-9)-1)
 return {"p50":round(float(np.percentile(st,50)),4),"p95":round(float(np.percentile(st,95)),4),
         "p99":round(float(np.percentile(st,99)),4),"edges_gt_50pct":int((st>0.5).sum()),"sampled_faces":len(F)}
audit={}
for fr in (0,32,64):
 audit[f"stance_frame{fr}"]={"before":strain(old_j,old_w,pose_mats(fr,old_trans)),"after":strain(new_j,new_w,pose_mats(fr,new_trans))}
audit["finger_curl_full"]={"before":strain(old_j,old_w,pose_mats(0,old_trans,1.0)),"after":strain(new_j,new_w,pose_mats(0,new_trans,1.0))}
print(json.dumps(audit,indent=1))
# write candidate GLB: append new joints/weights/IBM, extras industry bake
def append_acc(data,typ,ctype,normalized=False):
 while len(buf)%4: buf.append(0)
 o=len(buf); raw=np.ascontiguousarray(data).tobytes(); buf.extend(raw)
 g['bufferViews'].append({"buffer":0,"byteOffset":o,"byteLength":len(raw)})
 a={"bufferView":len(g['bufferViews'])-1,"componentType":ctype,"count":len(data),"type":typ}
 if normalized: a["normalized"]=True
 g['accessors'].append(a); return len(g['accessors'])-1
pr['attributes']['JOINTS_0']=append_acc(new_j.astype(np.uint8),"VEC4",5121)
pr['attributes']['WEIGHTS_0']=append_acc(np.round(new_w*255).astype(np.uint8),"VEC4",5121,True)
ibm=dec(g['skins'][0]['inverseBindMatrices']).astype(np.float32).reshape(-1,16)
for side in ("L","R"):
 for nm in [f"hand_{side}"]+[f"{f}{si+1}_{side}" for f,_ in BANDS+[("thumb",0)] for si in range(3)]:
  rest=world_rest(names[nm],new_trans); M=np.eye(4,dtype=np.float32); M[:3,3]=-rest; ibm[JIDX[nm]]=M.T.ravel()
g['skins'][0]['inverseBindMatrices']=append_acc(ibm,"MAT4",5126)
# industry bake metadata: colliders/self-collision/hit-hurt/sockets/retarget/LOD/PBR/clips/morphs
morphs=[]
for m in g['meshes']:
 for p in m['primitives']: morphs += list(p.get('extras',{}).get('targetNames',[]))
# targetNames may live on mesh extras
for m in g['meshes']: morphs += list(m.get('extras',{}).get('targetNames',[]))
colliders=[{"joint":n['name'],**n['extras']['collider']} for n in g['nodes'] if 'collider' in n.get('extras',{})]
sockets=[n['name'] for n in g['nodes'] if any(k in n['name'].lower() for k in ('weapon','heel','toe','headtop','tongue'))]
g.setdefault('extras',{})['rinIndustryBake']={
 "candidate":True,"ownerVerdictOwed":True,"approvedBaseSha256":"7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b",
 "skeleton":{"joints":len(JN),"kunimitsuT7Bones":"21/21","fingerJointsPerHand":15,"twistJoints":[n for n in JN if 'Twist' in n]},
 "kunimitsu":{"t8FrameRows":"167/167","t8RigHandBytes":"0/167 gap: no held T8 rig/clip bytes, not faked","t7Skeleton":"21/21"},
 "weights":{"outsideHandIdentical":outside_identical,"massNew":mass_new,"bands":{f:c for f,c in BANDS},"thumbX":THUMB_X},
 "mouthMorphs":{"morphTargets":sorted(set(morphs)),"clips":[a['name'] for a in g['animations']]},
 "colliders":{"count":len(colliders),"joints":[c['joint'] for c in colliders],
   "selfCollisionPairs":"non-adjacent capsule pairs at runtime (rin-in-game), hand/finger capsules updated to measured pivots",
   "hitHurt":"weapon/hand/foot capsules = hit, body capsules = hurt (extras.collider per node)"},
 "sockets":sockets,"pbr":{"materials":len(g.get('materials',[])),"textures":len(g.get('textures',[])),"preservedFromApproved":True},
 "lods":{"lod0":"full approved topology preserved, no simplify","lod1_2":"runtime meshopt simplify spec in manifest, not baked-degraded"},
 "retarget":{"source":"Kunimitsu T7 graph/clips + T8 frame rows","map":"21 T7 bones -> 73 joint expanded rig"},
 "auraOoze":"runtime after-effect/simulation, NOT baked into model","signature":"— Muse Cape"}
g['extras']['handFixLocked']={"audit":audit,"pivotOld":pivot_old,"pivotNew":pivot_new,"signature":"— Muse Cape"}
g['buffers'][0]['byteLength']=len(buf)
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4: js+=b' '
glb=(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+
     struct.pack('<I',len(buf))+b'BIN\x00'+bytes(buf))
out=f"{B}/gen/rin-hand-locked-candidate.glb"; open(out,'wb').write(glb)
parts=0
for i in range(0,len(glb),8*1024*1024):
 open(f"{out}.part{i//(8*1024*1024):02d}",'wb').write(glb[i:i+8*1024*1024]); parts+=1
manifest={"fighter":"rin","candidate":"hand/finger Kunimitsu fix + industry bake, OWNER VERDICT OWED",
 "approvedBaseSha256":"7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b",
 "glb":{"bytes":len(glb),"sha256":hashlib.sha256(glb).hexdigest(),"parts":parts},
 "audit":audit,"massOld":mass_old,"massNew":mass_new,"outsideHandIdentical":outside_identical,
 "pivotOld":pivot_old,"pivotNew":pivot_new,"industryBake":g['extras']['rinIndustryBake'],"signature":"— Muse Cape"}
json.dump(manifest,open(f"{B}/rin-hand-locked-manifest.json",'w'),indent=1)
# save arrays for proof render
np.savez(f"{B}/gen/hand_proof.npz",pos=pos,idx=idx,old_j=old_j,old_w=old_w,new_j=new_j,new_w=new_w,region=region_rows)
json.dump({"old_trans":{str(k):v.tolist() for k,v in old_trans.items()},"new_trans":{str(k):v.tolist() for k,v in new_trans.items()},
 "parent":{str(k):v for k,v in parent.items()},"names":names,"JN":JN,"JOINTS":JOINTS},open(f"{B}/gen/hand_proof.json",'w'))
print("GLB",len(glb),manifest['glb']['sha256'][:16],"parts",parts)
