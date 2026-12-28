import sys,json,math,hashlib,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glblib import *
import numpy as np
F=np.array([0,0,-1.]); L=np.array([-1.,0,0])
def yaw(v): return math.degrees(math.atan2(v@L,v@F))
RAD={'torso':0.17,'head':0.11,'upper':0.07,'fore':0.06,'thigh':0.09,'shin':0.07,'hand':0.045}
SEG=[('torso','Hips','Spine2'),('head','Neck','Head'),
 ('Leftupper','LeftArm','LeftForeArm'),('Leftfore','LeftForeArm','LeftHand'),
 ('Rightupper','RightArm','RightForeArm'),('Rightfore','RightForeArm','RightHand'),
 ('Leftthigh','LeftUpLeg','LeftLeg'),('Leftshin','LeftLeg','LeftFoot'),
 ('Rightthigh','RightUpLeg','RightLeg'),('Rightshin','RightLeg','RightFoot')]
def rad(n):
 for k,v in RAD.items():
  if n.endswith(k) or n==k: return v
 return 0.06
PAIRS=[('Rightfore','torso'),('Rightupper','torso'),('Leftfore','torso'),('Leftupper','torso'),
 ('Rightfore','head'),('Leftfore','head'),('Rightfore','Rightthigh'),('Leftfore','Leftthigh'),
 ('Rightfore','Leftfore'),('Rightthigh','Leftthigh'),('Rightshin','Leftshin'),
 ('Rightfore','Rightshin'),('Leftfore','Leftshin'),('Rightupper','head'),('Leftupper','head')]
def stance_metrics(rig,W):
 def pos(nm): return W[rig.name[nm]][:3,3]
 def fwd(nm):
  i=rig.name[nm]; v=W[i][:3,:3]@(np.linalg.inv(rig.Wb[i][:3,:3])@F); return v/np.linalg.norm(v)
 m={}
 for nm in ['Hips','Spine2','Head','LeftFoot','RightFoot']:
  v=fwd(nm); m[nm+'_yaw']=round(yaw(v),1); m[nm+'_pitch']=round(math.degrees(math.asin(np.clip(v[1],-1,1))),1)
 hips=pos('Hips')
 for nm in ['LeftHand','RightHand','LeftFoot','RightFoot','Head']:
  d=pos(nm)-hips; m[nm]=dict(fwd=round(float(d@F),3),left=round(float(d@L),3),y=round(float(pos(nm)[1]),3))
 m['foot_stagger_fwd']=round(float((pos('LeftFoot')-pos('RightFoot'))@F),3)
 m['foot_lateral_sep']=round(abs(float((pos('LeftFoot')-pos('RightFoot'))@L)),3)
 m['rhand_to_rhip']=round(float(np.linalg.norm(pos('RightHand')-pos('RightUpLeg'))),3)
 m['hand_hand']=round(float(np.linalg.norm(pos('RightHand')-pos('LeftHand'))),3)
 # elbow/knee interior angles (180=straight)
 for nm,a,b,c in [('LeftElbow','LeftArm','LeftForeArm','LeftHand'),('RightElbow','RightArm','RightForeArm','RightHand'),
                  ('LeftKnee','LeftUpLeg','LeftLeg','LeftFoot'),('RightKnee','RightUpLeg','RightLeg','RightFoot')]:
  v1=pos(a)-pos(b); v2=pos(c)-pos(b)
  m[nm]=round(math.degrees(math.acos(np.clip(v1@v2/np.linalg.norm(v1)/np.linalg.norm(v2),-1,1))),1)
 return m
def audit(path):
 g,buf=load(path); rig=Rig(g,buf); out={'file':os.path.basename(path),'bytes':os.path.getsize(path),
  'sha256':hashlib.sha256(open(path,'rb').read()).hexdigest()}
 prim=g['meshes'][0]['primitives'][0]
 pos=acc(g,buf,prim['attributes']['POSITION']).astype(np.float32)
 nor=acc(g,buf,prim['attributes']['NORMAL']).astype(np.float32)
 uv=acc(g,buf,prim['attributes']['TEXCOORD_0']).astype(np.float32)
 jnt=acc(g,buf,prim['attributes']['JOINTS_0']).astype(np.int32)
 wgt=acc(g,buf,prim['attributes']['WEIGHTS_0']).astype(np.float32)
 idx=acc(g,buf,prim['indices']).ravel().astype(np.int64).reshape(-1,3)
 joints=g['skins'][0]['joints']; jnames=[g['nodes'][i].get('name') for i in joints]
 out['mesh']=dict(verts=int(len(pos)),tris=int(len(idx)),
  bbox_min=np.round(pos.min(0),3).tolist(),bbox_max=np.round(pos.max(0),3).tolist(),
  uv_min=np.round(uv.min(0),3).tolist(),uv_max=np.round(uv.max(0),3).tolist(),
  uv_outside_01=int(((uv<0)|(uv>1)).any(1).sum()),
  normal_len_dev_p99=round(float(np.percentile(np.abs(np.linalg.norm(nor,axis=1)-1),99)),5),
  nan_verts=int((~np.isfinite(pos)).any(1).sum()))
 # topology chunked
 deg_rep=0; areas=[]
 for s in range(0,len(idx),400000):
  t=idx[s:s+400000]
  deg_rep+=int(((t[:,0]==t[:,1])|(t[:,1]==t[:,2])|(t[:,0]==t[:,2])).sum())
  a=pos[t[:,0]]; b=pos[t[:,1]]; c=pos[t[:,2]]
  ar=0.5*np.linalg.norm(np.cross(b-a,c-a),axis=1); areas.append(ar)
 areas=np.concatenate(areas)
 out['topology']=dict(degenerate_repeated_index=deg_rep,
  zero_area=int((areas==0).sum()),area_lt_1e_10=int((areas<1e-10).sum()),area_lt_1e_8=int((areas<1e-8).sum()),
  area_median=float(np.median(areas)))
 # duplicate positions (quantized 0.1mm) + seam spread
 q=np.round(pos*10000).astype(np.int64)
 key=q[:,0]*1000000007+q[:,1]*100003+q[:,2]  # collisions possible; verify via unique rows on sample basis below
 uq,inv,cnt=np.unique(q,axis=0,return_inverse=True,return_counts=True)
 out['topology'].update(unique_pos_0p1mm=int(len(uq)),dup_pos_verts=int(len(pos)-len(uq)),
  max_dup_multiplicity=int(cnt.max()))
 # edges: manifold/boundary on welded positions (sample-free, int64 keys)
 wi=inv[idx]
 e=np.concatenate([wi[:,[0,1]],wi[:,[1,2]],wi[:,[2,0]]])
 e=np.sort(e,axis=1); e=e[e[:,0]!=e[:,1]]
 ek=e[:,0].astype(np.int64)*len(uq)+e[:,1]
 ue,ec=np.unique(ek,return_counts=True)
 out['topology'].update(welded_edges=int(len(ue)),boundary_edges=int((ec==1).sum()),
  nonmanifold_edges=int((ec>2).sum()),edge_use_max=int(ec.max()))
 del e,ek,ue,ec,wi
 # weights
 ws=wgt.sum(1)
 out['weights']=dict(sum_dev_gt_1e3=int((np.abs(ws-1)>1e-3).sum()),sum_min=round(float(ws.min()),4),sum_max=round(float(ws.max()),4),
  zero_weight_slots=int((wgt==0).sum()),verts_1_influence=int(((wgt>0).sum(1)==1).sum()),
  verts_4_influence=int(((wgt>0).sum(1)==4).sum()),max_weight_p50=round(float(np.median(wgt.max(1))),3))
 def group(names): return np.array([jnames.index(n) for n in names if n in jnames])
 armL=group([n for n in jnames if n.startswith('Left') and 'Leg' not in n and 'Foot' not in n and 'Toe' not in n])
 armR=group([n for n in jnames if n.startswith('Right') and 'Leg' not in n and 'Foot' not in n and 'Toe' not in n])
 legL=group(['LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase']); legR=group(['RightUpLeg','RightLeg','RightFoot','RightToeBase'])
 head=group(['Head','Neck'])
 def wsum(idxs):
  m=np.isin(jnt,idxs); return (wgt*m).sum(1)
 for label,a,b in [('arm_leg_bleed_gt15',np.concatenate([armL,armR]),np.concatenate([legL,legR])),
                   ('leftarm_rightleg_gt15',armL,legR),('rightarm_leftleg_gt15',armR,legL),
                   ('head_leg_gt15',head,np.concatenate([legL,legR]))]:
  out['weights'][label]=int(((wsum(a)>0.15)&(wsum(b)>0.15)).sum())
 # dominant-joint vert counts for fingers (hand integrity)
 dom=jnt[np.arange(len(pos)),np.argmax(wgt,axis=1)]
 out['weights']['dominant_verts']={jnames[k]:int((dom==k).sum()) for k in range(len(jnames)) if (dom==k).sum()>0}
 # animations
 ibm=acc(g,buf,g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4); ibm=np.transpose(ibm,(0,2,1))
 sel=np.arange(0,len(pos),3)  # sampled skinning
 ps,js,wss=pos[sel].astype(float),jnt[sel],wgt[sel].astype(float)
 out['anims']={}
 for anim in g['animations']:
  frames,ch,times=rig.frames(anim); nf=len(frames)
  clear={f'{a}-{b}':9 for a,b in PAIRS}; ymin=[]; footmin=[]
  elb={'LeftElbow':[],'RightElbow':[],'LeftKnee':[],'RightKnee':[]}
  for W in frames:
   P={nm:W[rig.name[nm]][:3,3] for nm in set([s[1] for s in SEG]+[s[2] for s in SEG])}
   segs={n:(P[a],P[b]) for n,a,b in SEG}
   for a,b in PAIRS:
    d,_,_=seg_seg(segs[a][0],segs[a][1],segs[b][0],segs[b][1])
    clear[f'{a}-{b}']=min(clear[f'{a}-{b}'],d-rad(a)-rad(b))
   skin=np.stack([W[joints[k]]@ibm[k] for k in range(len(joints))])
   y=np.zeros(len(ps))
   for k in range(4):
    M=skin[js[:,k]]; y+=wss[:,k]*(M[:,1,0]*ps[:,0]+M[:,1,1]*ps[:,1]+M[:,1,2]*ps[:,2]+M[:,1,3])
   ymin.append(float(y.min()))
   sm=stance_metrics(rig,W)
   for k in elb: elb[k].append(sm[k])
  # loop seam: channel first vs last
  seam={}
  for (i,p),v in ch.items():
   if len(v)>1:
    d=float(np.linalg.norm(v[0]-v[-1]))
    if d>1e-4: seam[f"{g['nodes'][i].get('name')}:{p}"]=round(d,4)
  # channel velocity spikes (rotation quat step deg)
  spike={}
  for (i,p),v in ch.items():
   if p=='rotation' and len(v)>2:
    dots=np.abs(np.sum(v[1:]*v[:-1],axis=1)); ang=np.degrees(2*np.arccos(np.clip(dots,-1,1)))
    if ang.max()>25: spike[g['nodes'][i].get('name')]=round(float(ang.max()),1)
  mid=stance_metrics(rig,frames[nf//2])
  out['anims'][anim['name']]=dict(frames=nf,channels=len(anim['channels']),
   duration=round(float(max(v.max() for v in times.values())),3),
   capsule_clearance_worst_m={k:round(float(v),3) for k,v in clear.items()},
   skinned_ymin_sampled=dict(min=round(min(ymin),4),max=round(max(ymin),4),mid=round(ymin[nf//2],4)),
   joint_angle_range={k:[round(min(v),1),round(max(v),1)] for k,v in elb.items()},
   loop_seam_channels=seam,rot_step_gt25deg=spike,mid=mid)
 # strain: sampled tri edges, stance mid + bind
 anim=[a for a in g['animations'] if a['name'].startswith('Stance')][0]
 frames,_,_=rig.frames(anim)
 rng=np.random.default_rng(7); tri_sel=rng.choice(len(idx),size=120000,replace=False)
 t=idx[tri_sel]; ev=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),axis=1),axis=0)
 base=np.linalg.norm(pos[ev[:,0]]-pos[ev[:,1]],axis=1); keep=base>0.002; ev,base=ev[keep],base[keep]
 def skinned(W,verts):
  skin=np.stack([W[joints[k]]@ibm[k] for k in range(len(joints))])
  p=pos[verts].astype(float); j=jnt[verts]; w=wgt[verts].astype(float); o=np.zeros_like(p)
  for k in range(4):
   M=skin[j[:,k]]; o+=w[:,k:k+1]*(M[:,:3,:3]@p[:,:,None])[:,:,0]+w[:,k:k+1]*M[:,:3,3]
  return o
 verts=np.unique(ev)
 for label,f in [('stance_f0',0),('stance_mid',len(frames)//2),('stance_last',len(frames)-1)]:
  sp=skinned(frames[f],verts); mp={v:i for i,v in enumerate(verts.tolist())}
  ea=np.array([mp[v] for v in ev[:,0].tolist()]); eb=np.array([mp[v] for v in ev[:,1].tolist()])
  ratio=np.linalg.norm(sp[ea]-sp[eb],axis=1)/base
  out.setdefault('strain',{})[label]=dict(edges=int(len(ev)),p50=round(float(np.percentile(ratio,50)),3),
   p99=round(float(np.percentile(ratio,99)),3),p999=round(float(np.percentile(ratio,99.9)),3),
   max=round(float(ratio.max()),3),frac_gt1p5=round(float((ratio>1.5).mean()),5),frac_lt0p5=round(float((ratio<0.5).mean()),5),stretch_p99_mm=round(float(np.percentile(np.linalg.norm(sp[ea]-sp[eb],axis=1)-base,99))*1000,2))
 return out
if __name__=='__main__':
 res=audit(sys.argv[1]); print(json.dumps(res,indent=1))
 if len(sys.argv)>2: json.dump(res,open(sys.argv[2],'w'),indent=1)
# — Muse Cape
