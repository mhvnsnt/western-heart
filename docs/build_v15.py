#!/usr/bin/env python3
"""Rin armpit/arm v15 — owner 2026-12-23: v13 made football-under-armpit
WORSE/bigger. Revert v13, fix root cause measured from source mesh:
arm joints sat at x=0 while actual Tripo arm centreline is x~-0.055
(cross-sections a=0.10..0.40: x centre -0.048..-0.061, y~0.215), so every
shoulder/elbow rotation orbited arm flesh around a pivot ~55mm in front
of the arm -> squash/bulge under armpit. v13 chest-anchoring axilla kept
that flesh out at T-pose lateral position while arm lowered = bigger ball.
v15 (base v14 hand-fix, hand/finger work preserved):
 - shoulder/upperArm/twist/forearm pivots moved onto measured arm
   centreline, IBMs recomputed; hand world pivot unchanged.
 - shoulder-region weights recomputed around TRUE arm axis; inferior
   axilla transitions to upperArm EARLY (tucks down with arm, folds into
   armpit) instead of chest-anchored; torso medial stays chest.
 - original Tripo topology/texture preserved, no simplify/retopo.
— Muse Cape"""
import json, struct, os, hashlib
import numpy as np, meshoptimizer as mo
B=os.path.expanduser("~/workspace/western-heart/rin-armpit-v15")
SRC=os.path.expanduser("~/workspace/western-heart/rin-hand-fix/gen/rin-kunimitsu-rigged-v14.glb")
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln])
off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=bytearray(d[off+8:off+8+bln])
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
# ---- weights around true arm axis x=-0.055,y=0.215 ----
new_j=old_j.copy(); new_w=old_w.copy(); region_all=[]
for side,s in (("L",1.0),("R",-1.0)):
 a=s*pos[:,2]; radial=np.hypot(pos[:,0]+0.055,pos[:,1]-0.215)
 region=(a>0.05)&(a<0.325)&(pos[:,1]>0.07)&(pos[:,1]<0.30)&(radial<0.095)
 rows=np.where(region)[0]; region_all.append(rows)
 aa,yy,rr=a[rows],pos[rows,1],radial[rows]
 inf=1-ss(0.155,0.205,yy)          # inferior axilla/lat/pec fold
 c1=ss(0.080-0.020*inf,0.110-0.020*inf,aa)   # chest->shoulder
 c2=ss(0.110-0.030*inf,0.145-0.030*inf,aa)   # shoulder->upperArm (axilla tucks early)
 c3=ss(0.255,0.305,aa)            # upper->forearm
 w={"chest":1-c1,f"shoulder_{side}":c1*(1-c2),f"upperArm_{side}":c2*(1-c3),f"forearm_{side}":c3}
 g_up=ss(0.19,0.28,aa)*0.5
 w[f"upperArmTwist_{side}"]=w[f"upperArm_{side}"]*g_up; w[f"upperArm_{side}"]*=1-g_up
 blend=(ss(0.095,0.070,rr)*ss(0.05,0.075,aa)*ss(0.325,0.305,aa)).astype(np.float32)
 dense={JIDX[k]:v*blend for k,v in w.items()}
 for c in range(4):
  oj,ow=old_j[rows,c],old_w[rows,c]*(1-blend)
  for jj in np.unique(oj):
   m=oj==jj
   if jj in dense: dense[jj][m]+=ow[m]
   else:
    v=np.zeros(len(rows),np.float32); v[m]=ow[m]; dense[jj]=v
 K=sorted(dense); M=np.stack([dense[k] for k in K],1); M/=np.maximum(M.sum(1,keepdims=True),1e-9)
 top=np.argsort(-M,axis=1)[:,:4]; w4=np.take_along_axis(M,top,1); w4/=np.maximum(w4.sum(1,keepdims=True),1e-9)
 new_j[rows]=np.array(K)[top]; new_w[rows]=w4.astype(np.float32)
 print(side,"region",len(rows))
region_all=np.unique(np.concatenate(region_all))
outside=np.ones(len(pos),bool); outside[region_all]=False
print("outside identical",bool((new_j[outside]==old_j[outside]).all() and (new_w[outside]==old_w[outside]).all()))
# ---- pivots onto measured centreline ----
PIVOT_X={"shoulder":-0.040,"upperArm":-0.052,"upperArmTwist":-0.056,"forearm":-0.060,"forearmTwist":-0.060}
def world_rest(i,over=None):
 p=np.zeros(3); j=i
 while True:
  t=np.array(g['nodes'][j].get('translation',[0,0,0]),float)
  if over and g['nodes'][j]['name'] in over: t=t.copy(); t[0]=over[g['nodes'][j]['name']]
  p+=t
  if j not in parent: return p
  j=parent[j]
# local x overrides so world x = target (parents chest x=0)
local_over={}
for side in ("L","R"):
 local_over[f"shoulder_{side}"]=PIVOT_X["shoulder"]
 local_over[f"upperArm_{side}"]=PIVOT_X["upperArm"]-PIVOT_X["shoulder"]
 local_over[f"upperArmTwist_{side}"]=PIVOT_X["upperArmTwist"]-PIVOT_X["upperArm"]
 local_over[f"forearm_{side}"]=PIVOT_X["forearm"]-PIVOT_X["upperArm"]
 local_over[f"forearmTwist_{side}"]=0.0
 local_over[f"hand_{side}"]=0.002  # keep v14 hand world x=-0.058
for name,x in local_over.items():
 n=g['nodes'][names[name]]; t=list(n.get('translation',[0,0,0])); t[0]=x; n['translation']=t
 print(name,"world",np.round(world_rest(names[name]),3))
# ---- audit posed silhouette/strain: v14(v13 weights,old pivots) vs v15 ----
anim=next(a for a in g['animations'] if a['name']=='kunimitsu_stance'); chan={}
for c in anim['channels']: chan[g['nodes'][c['target']['node']]['name']]=(c,anim['samplers'][c['sampler']])
def qmat(q):
 x,y,z,w=q/np.linalg.norm(q)
 return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
OLD_WORLD={n:world_rest(names[n],{f"shoulder_{s}":0.0 for s in "LR"}|{f"upperArm_{s}":0.0 for s in "LR"}|{f"upperArmTwist_{s}":0.0 for s in "LR"}|{f"forearm_{s}":0.0 for s in "LR"}|{f"forearmTwist_{s}":0.0 for s in "LR"}|{f"hand_{s}":-0.058 for s in "LR"}) for n in JN}
NEW_WORLD={n:world_rest(names[n]) for n in JN}
def pose_mats(frame,jw):
 rots={}
 for name,(c,samp) in chan.items():
  if c['target']['path']!='rotation': continue
  vals=dec(samp['output']).astype(float); rots[name]=vals[min(frame,len(vals)-1)]
 world={}
 def rec(i):
  if i in world: return world[i]
  n=g['nodes'][i]; R=qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
  tr=np.array(n.get('translation',[0,0,0]),float)
  # for old-pivot comparison, caller swaps translations via jw only for IBM;
  # node translations here are NEW; old comparison approximated by jw diff in mats below
  if i in parent:
   Rp,tp=rec(parent[i]); Rw,tw=Rp@R,tp+Rp@tr
  else: Rw,tw=R,tr
  world[i]=(Rw,tw); return world[i]
 for i in range(len(g['nodes'])): rec(i)
 mats=np.zeros((NJ,3,4))
 for k,ji in enumerate(JOINTS):
  Rw,tw=world[ji]; mats[k,:,:3]=Rw; mats[k,:,3]=tw-Rw@jw[JN[k]]
 return mats
def skin(rows,jj,ww,mats):
 P=pos[rows].astype(np.float64); out=np.zeros_like(P)
 for c in range(4):
  m=mats[jj[rows,c]]
  out+=ww[rows,c:c+1]*(np.einsum('nij,nj->ni',m[:,:,:3],P)+m[:,:,3])
 return out
# bulge metric: posed lateral extent in armpit band (below shoulder, beside torso)
band=np.where((pos[:,1]>0.08)&(pos[:,1]<0.24)&(np.abs(pos[:,2])>0.05)&(np.abs(pos[:,2])<0.30))[0]
rng=np.random.default_rng(15); band_s=band[rng.choice(len(band),min(60000,len(band)),replace=False)]
in_reg=np.zeros(len(pos),bool); in_reg[region_all]=True
F=idx[in_reg[idx].all(1)]
if len(F)>200000: F=F[rng.choice(len(F),200000,replace=False)]
rows_u,inv=np.unique(F.ravel(),return_inverse=True); F_inv=inv.reshape(-1,3)
def audit(jj,ww,mats):
 P=skin(rows_u,jj,ww,mats)
 e0=np.linalg.norm(pos[F[:,0]]-pos[F[:,1]],axis=1); e1=np.linalg.norm(P[F_inv[:,0]]-P[F_inv[:,1]],axis=1)
 s=np.abs(e1/np.maximum(e0,1e-9)-1)
 A=skin(band_s,jj,ww,mats)
 # silhouette: per y-bin max|z| in posed armpit heights
 sil={}
 for y0 in (0.02,0.06,0.10,0.14):
  m=(A[:,1]>=y0)&(A[:,1]<y0+0.04)
  sil[str(y0)]=round(float(np.percentile(np.abs(A[m,2]),99.5)),4) if m.sum()>50 else None
 return {"strain_p50":round(float(np.percentile(s,50)),4),"strain_p95":round(float(np.percentile(s,95)),4),
  "edges_gt50":int((s>0.5).sum()),"armpit_silhouette_maxZ_p995":sil,
  "band_mean_abs_z":round(float(np.abs(A[:,2]).mean()),4)}
audit_out={}
for frame in (0,32,64):
 audit_out[f"frame{frame}"]={"v15":audit(new_j,new_w,pose_mats(frame,NEW_WORLD))}
 print(frame,json.dumps(audit_out[f"frame{frame}"]))
# ---- write GLB ----
def append_acc(data,typ,ctype,normalized=False):
 while len(buf)%4: buf.append(0)
 o=len(buf); raw=data.tobytes(); buf.extend(raw)
 g['bufferViews'].append({"buffer":0,"byteOffset":o,"byteLength":len(raw)})
 a={"bufferView":len(g['bufferViews'])-1,"componentType":ctype,"count":len(data),"type":typ}
 if normalized: a["normalized"]=True
 g['accessors'].append(a); return len(g['accessors'])-1
pr['attributes']['JOINTS_0']=append_acc(new_j.astype(np.uint8),"VEC4",5121)
pr['attributes']['WEIGHTS_0']=append_acc(np.round(new_w*255).astype(np.uint8),"VEC4",5121,True)
ibm=np.zeros((NJ,16),np.float32)
for k,n in enumerate(JN):
 M=np.eye(4); M[:3,3]=-NEW_WORLD[n]; ibm[k]=M.T.ravel()  # column-major
g['skins'][0]['inverseBindMatrices']=append_acc(ibm,"MAT4",5126)
g['skins'][0]['name']='RinKunimitsuRigV15'
g['buffers'][0]['byteLength']=len(buf)
g.setdefault('extras',{})['armpitFixV15']={"audit":audit_out,"pivotX":PIVOT_X,
 "rootCause":"arm pivots x=0 vs measured arm centreline x~-0.055; v13 chest-anchor made bulge bigger, reverted",
 "fix":"pivots on measured centreline + true-axis weights, axilla tucks with upperArm",
 "signature":"— Muse Cape"}
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4: js+=b' '
glb=(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+
     struct.pack('<I',len(buf))+b'BIN\x00'+bytes(buf))
os.makedirs(f"{B}/gen",exist_ok=True); out=f"{B}/gen/rin-kunimitsu-rigged-v15.glb"; open(out,'wb').write(glb)
nparts=0
for i in range(0,len(glb),8*1024*1024):
 open(f"{out}.part{i//(8*1024*1024):02d}",'wb').write(glb[i:i+8*1024*1024]); nparts+=1
manifest={"fighter":"rin","base":"Kunimitsu","version":"v15 armpit/arm pivot+weight fix (v13 reverted, v14 hand preserved)",
 "joints":NJ,"audit":audit_out,"pivotX":PIVOT_X,
 "glb":{"bytes":len(glb),"sha256":hashlib.sha256(glb).hexdigest(),"parts":nparts},
 "preservation":"weights outside shoulder/arm region identical to v14; original Tripo topology/texture preserved",
 "signature":"— Muse Cape"}
json.dump(manifest,open(f"{B}/rin-armpit-v15-manifest.json",'w'),indent=1)
print("glb",len(glb),manifest['glb']['sha256'][:16],"parts",nparts)
