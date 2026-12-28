#!/usr/bin/env python3
"""Charger clean80: R6 base + stance-frame corrections (rear-arm R6 guard kept,
not double-applied) + skeleton-locality weight cleanup + zero-area tri removal
+ grounding lift. Geometry positions/UV/normals/textures/skeleton untouched.
— Muse Cape"""
import sys,os,json,math,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glblib import *
import numpy as np
from scipy import sparse
from scipy.sparse.csgraph import shortest_path
SRC='/home/hatch/workspace/western-heart/self-collision-r6/work/charger-r6.plain.glb'
OUT='/home/hatch/workspace/western-heart/charger-clean80/work/charger-clean80.plain.glb'
g,buf=load(SRC); rig=Rig(g,buf); nodes=g['nodes']; name=rig.name; parent=rig.parent
prim=g['meshes'][0]['primitives'][0]
pos=acc(g,buf,prim['attributes']['POSITION']).astype(np.float32)
jnt=acc(g,buf,prim['attributes']['JOINTS_0']).astype(int)
wgt=acc(g,buf,prim['attributes']['WEIGHTS_0']).astype(np.float32)
idx=acc(g,buf,prim['indices']).ravel().astype(np.int64).reshape(-1,3)
joints=g['skins'][0]['joints']; jn=[nodes[i].get('name') for i in joints]; NJ=len(jn)
report={}
# ---------- weights: skeleton-graph locality gate (<=2 hops from dominant) + sharpen 1.5 ----------
W=np.zeros((len(pos),NJ),np.float32)
for k in range(4): np.add.at(W,(np.arange(len(pos)),jnt[:,k]),wgt[:,k])
jidx={node:k for k,node in enumerate(joints)}; rows=[];cols=[]
for k,node in enumerate(joints):
 par=parent.get(node)
 if par in jidx: rows+=[k,jidx[par]]; cols+=[jidx[par],k]
D=shortest_path(sparse.csr_matrix((np.ones(len(rows)),(rows,cols)),shape=(NJ,NJ)),unweighted=True)
dom=np.argmax(W,axis=1); mask=D[dom]>2
report['weights']=dict(mean_removed_weight=round(float((W*mask).sum()/len(pos)),4),
 verts_touched_frac=round(float((mask&(W>0.01)).any(1).mean()),4))
Wd=W.copy(); Wd[mask]=0; s=Wd.sum(1,keepdims=True); s[s==0]=1; Wd/=s
Wd=np.power(Wd,1.5); Wd/=Wd.sum(1,keepdims=True)
report['weights']['dominant_changed_frac']=round(float((np.argmax(Wd,1)!=dom).mean()),5)
report['weights']['max_weight_p50_after']=round(float(np.median(Wd.max(1))),3)
# top-4 back to JOINTS_0/WEIGHTS_0 in place
order=np.argsort(-Wd,axis=1)[:,:4]; topw=np.take_along_axis(Wd,order,axis=1)
topw=topw/topw.sum(1,keepdims=True)
# appended later (attributes are interleaved in source bufferView)
# ---------- topology: remove exactly zero-area triangles (render-invisible) ----------
a,b,c=pos[idx[:,0]],pos[idx[:,1]],pos[idx[:,2]]
area=0.5*np.linalg.norm(np.cross(b-a,c-a),axis=1)
keep=area>0
# seam-stitch check: zero-area tris that gain area under skinning (new weights, stance+idle mid) are kept
ibm0=acc(g,buf,g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4); ibm0=np.transpose(ibm0,(0,2,1))
z=np.where(~keep)[0]; zv=np.unique(idx[z]); mp=np.full(len(pos),-1,np.int64); mp[zv]=np.arange(len(zv))
maxsa=np.zeros(len(z))
for anim0 in g['animations']:
 fr0,_,_=rig.frames(anim0); W0=fr0[len(fr0)//2]
 skin0=np.stack([W0[joints[k]]@ibm0[k] for k in range(NJ)])
 p0=pos[zv].astype(float); j0=order[zv]; w0=topw[zv].astype(float); o0=np.zeros_like(p0)
 for k in range(4):
  M=skin0[j0[:,k]]; o0+=w0[:,k:k+1]*np.einsum('nij,nj->ni',M[:,:3,:3],p0)+w0[:,k:k+1]*M[:,:3,3]
 zz=mp[idx[z]]; sa=0.5*np.linalg.norm(np.cross(o0[zz[:,1]]-o0[zz[:,0]],o0[zz[:,2]]-o0[zz[:,0]]),axis=1)
 maxsa=np.maximum(maxsa,sa)
stitch=z[maxsa>5e-7]; keep[stitch]=True
report['topology']=dict(tris_before=int(len(idx)),zero_area_removed=int((~keep).sum()),seam_stitch_kept=int(len(stitch)),tris_after=int(keep.sum()))
new_idx=idx[keep].astype(np.uint32).ravel()
# ---------- stance-frame corrections on R6 clip (rear arm excluded: R6 guard already) ----------
P=dict(root_yaw=28.0,spine_pitch=4.0,spine2_pitch=4.0,neck_yaw=-14.0,neck_pitch=3.0,
       head_yaw=-14.0,head_pitch=4.0)
anim=[x for x in g['animations'] if x['name'].startswith('Stance')][0]
ch,times=rig.clip(anim); nf=len(ch[(name['Hips'],'translation')])
pitch_axis=Ry(P['root_yaw'])@np.array([1.,0,0])
CORR={'Hips':Ry(P['root_yaw']),
 'Spine':axis_rot(pitch_axis,P['spine_pitch']),'Spine2':axis_rot(pitch_axis,P['spine2_pitch']),
 'Neck':Ry(P['neck_yaw'])@axis_rot(pitch_axis,P['neck_pitch']),
 'Head':Ry(P['head_yaw'])@axis_rot(pitch_axis,P['head_pitch']),
}
def build(lift):
 new_local={name[k]:[] for k in CORR}; new_hips_t=[]; frames_W=[]
 for f in range(nf):
  ro={i:ch[(i,'rotation')][f] for (i,p) in ch if p=='rotation'}
  tr={i:ch[(i,'translation')][f] for (i,p) in ch if p=='translation'}
  Wold=rig.worlds(ro,tr); hips_i=name['Hips']
  hips_new=Ry(P['root_yaw'])@Wold[hips_i][:3,3]+np.array([0,lift,0])
  Wd2={}
  for i in rig.topo:
   nm=nodes[i].get('name'); bind_R=qmat(nodes[i].get('rotation',[0,0,0,1]))
   old_R=qmat(ro[i]) if i in ro else bind_R
   if nm in CORR:
    base=(Wd2[parent[i]][:3,:3]@old_R) if i in parent else old_R
    WR=CORR[nm]@base
   elif i in parent: WR=Wd2[parent[i]][:3,:3]@old_R
   else: WR=Wold[i][:3,:3]
   M=np.eye(4); M[:3,:3]=WR
   if i==hips_i: M[:3,3]=hips_new
   elif i in parent:
    off=rig.Wb[parent[i]][:3,:3].T@(rig.Wb[i][:3,3]-rig.Wb[parent[i]][:3,3])
    M[:3,3]=Wd2[parent[i]][:3,3]+Wd2[parent[i]][:3,:3]@off
   else: M[:3,3]=Wold[i][:3,3]
   Wd2[i]=M
   if nm in CORR:
    local_R=Wd2[parent[i]][:3,:3].T@WR if i in parent else WR
    new_local[i].append(matq(local_R))
  pw=Wd2[parent[hips_i]] if hips_i in parent else np.eye(4)
  new_hips_t.append((np.linalg.inv(pw)@np.append(hips_new,1))[:3]); frames_W.append(Wd2)
 for i,qs in new_local.items():
  for f in range(1,len(qs)):
   if np.dot(qs[f],qs[f-1])<0: qs[f]=-qs[f]
 return new_local,new_hips_t,frames_W
# grounding: measure sampled skinned ymin with new weights, set lift so min>=+0.5mm
ibm=acc(g,buf,g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4); ibm=np.transpose(ibm,(0,2,1))
sel=np.arange(0,len(pos),2); ps=pos[sel].astype(float); js=order[sel]; ws=topw[sel].astype(float)
def ymin_min(frames_W):
 mn=9
 for Wf in frames_W:
  skin=np.stack([Wf[joints[k]]@ibm[k] for k in range(NJ)]); y=np.zeros(len(ps))
  for k in range(4):
   M=skin[js[:,k]]; y+=ws[:,k]*(M[:,1,0]*ps[:,0]+M[:,1,1]*ps[:,1]+M[:,1,2]*ps[:,2]+M[:,1,3])
  mn=min(mn,float(y.min()))
 return mn
lift=0.0012
new_local,new_hips_t,frames_W=build(lift); ym=ymin_min(frames_W)
if ym<0.0005:
 lift+=0.0005-ym; new_local,new_hips_t,frames_W=build(lift); ym=ymin_min(frames_W)
report['grounding']=dict(lift_m=round(lift,5),skinned_ymin_sampled_min=round(ym,5))
report['stance_params']=P
# ---------- write: append corrected channels + new indices ----------
new_buf=bytearray(buf)
def add(arr,typ,comp=5126,dt=np.float32):
 while len(new_buf)%4: new_buf.append(0)
 off=len(new_buf); data=np.asarray(arr,dt).tobytes(); new_buf.extend(data)
 g['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(data)))
 g['accessors'].append(dict(bufferView=len(g['bufferViews'])-1,componentType=comp,count=len(arr),type=typ))
 return len(g['accessors'])-1
for c_ in anim['channels']:
 i=c_['target']['node']; path=c_['target']['path']
 if path=='rotation' and i in new_local:
  anim['samplers'][c_['sampler']]['output']=add(np.array(new_local[i]),'VEC4')
 if path=='translation' and i==name['Hips']:
  anim['samplers'][c_['sampler']]['output']=add(np.array(new_hips_t),'VEC3')
prim['indices']=add(new_idx,'SCALAR',5125,np.uint32)
prim['attributes']['JOINTS_0']=add(order.astype(np.uint8),'VEC4',5121,np.uint8)
prim['attributes']['WEIGHTS_0']=add(topw.astype(np.float32),'VEC4',5126,np.float32)
g['buffers'][0]['byteLength']=len(new_buf)
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4: js+=b' '
while len(new_buf)%4: new_buf.append(0)
with open(OUT,'wb') as fh:
 fh.write(struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(new_buf)))
 fh.write(struct.pack('<I4s',len(js),b'JSON')); fh.write(js)
 fh.write(struct.pack('<I4s',len(new_buf),b'BIN\x00')); fh.write(new_buf)
report['out']=dict(path=OUT,bytes=os.path.getsize(OUT),sha256=hashlib.sha256(open(OUT,'rb').read()).hexdigest())
print(json.dumps(report,indent=1)); json.dump(report,open(os.path.join(os.path.dirname(OUT),'fix-report.json'),'w'),indent=1)
# — Muse Cape
