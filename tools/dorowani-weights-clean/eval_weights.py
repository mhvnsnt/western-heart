import numpy as np, json, gc, sys
from rig import Rig, strain
from glblib import q2m,m2q
SRC='/home/hatch/workspace/western-heart/bake-charger-diablo-dorowani/work/dorowani-guard.plain.glb'
r=Rig(SRC); sk=np.load('bind_skinned.npy'); col=np.load('vert_color.npy')
x,y,z=sk[:,0],sk[:,1],sk[:,2]
R,G,B=col[:,0],col[:,1],col[:,2]
gold=(R>0.35)&(G>0.25)&(B<0.45)&(R>B+0.15)
regions={
 'shell': gold&(z<-0.12)&(y>0.32)&(y<1.12)&(np.abs(x)<0.48),
 'tail': (z<-0.30)&(y<0.60)&(np.abs(x)<0.32)&~gold,
 'bottom': (y>0.32)&(y<0.62)&(z>-0.15)&(np.abs(x)<0.34),
 'crotch': (np.abs(x)<0.16)&(y>0.38)&(y<0.60)&(z>-0.25)&(z<0.25),
 'belly': (z>0.02)&(y>0.5)&(y<0.92)&(np.abs(x)<0.3),
 'head': y>1.05,
}
groups={'hips':[0],'spine':[1,2,3,56],'head':[57,58],'armL':list(range(6,31)),'armR':list(range(31,56)),
 'legL':[59,61,62,63,64,65,66],'legR':[60,67,68,69,70,71,72]}
def groupW(joints,weights):
 GW={k:np.zeros(len(sk),dtype=np.float32) for k in groups}
 for slot in range(4):
  for k,js in groups.items():
   m=np.isin(joints[:,slot],js); GW[k][m]+=weights[m,slot].astype(np.float32)
 return GW
def region_report(joints,weights):
 GW=groupW(joints,weights); out={}
 for rn,m in regions.items():
  out[rn]={'verts':int(m.sum()),'mean':{k:round(float(GW[k][m].mean()),4) for k in groups}}
 return out
# sample tris deterministic
rng=np.random.default_rng(7); sample=rng.choice(len(r.tris),200000,replace=False)
def clip_strain(joints,weights):
 old_j=r.joints.copy(); r.joints=joints
 out={}
 for anim in r.glb.g['animations']:
  times=r.anim_times(anim); frames=[0,len(times)//4,len(times)//2,3*len(times)//4,len(times)-1]
  ss=[]
  for fi in frames:
   ts,qs=r.anim_pose(anim,times[fi]); world=r.fk(ts,qs); jm=r.joint_matrices(world)
   skinned=r.skin(jm,weights=weights)
   s=strain(r,skinned,sample); s['ymin']=float(skinned[:,1].min()); ss.append(s)
  out[anim['name']]={'p95_max':max(s['p95'] for s in ss),'p99_max':max(s['p99'] for s in ss),
   'frac15_max':max(s['frac_gt_1p5'] for s in ss),'ymin_min':min(s['ymin'] for s in ss)}
 r.joints=old_j
 return out
def rot_axis(axis,deg):
 a=np.array(axis,float); a/=np.linalg.norm(a); th=np.deg2rad(deg)
 K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
 return np.eye(3)+np.sin(th)*K+(1-np.cos(th))*(K@K)
def rom(joints,weights):
 # world-space delta rotations applied at named joints from bind
 tests={
  'head_nod35':[('Head',[1,0,0],35)],
  'left_leg_flex60':[('LeftUpLeg',[1,0,0],-60)],
  'legs_split25':[('LeftUpLeg',[0,0,1],25),('RightUpLeg',[0,0,1],-25)],
  'spine_bend25':[('Spine',[1,0,0],12),('Spine1',[1,0,0],13)],
  'arms_raise60':[('LeftArm',[0,0,1],-60),('RightArm',[0,0,1],60)],
 }
 old_j=r.joints.copy(); r.joints=joints; out={}
 for name,mods in tests.items():
  ts=r.bind_t.copy(); qs=r.bind_q.copy()
  for jname,axis,deg in mods:
   i=r.glb.byname[jname]; world=r.fk(ts,qs); p=r.glb.parent[i]
   Pw=world[p][:3,:3]; D=rot_axis(axis,deg)
   L=q2m(qs[i]); qs[i]=m2q(Pw.T@D@Pw@L)
  world=r.fk(ts,qs); jm=r.joint_matrices(world); skinned=r.skin(jm,weights=weights)
  disp=np.linalg.norm(skinned-sk,axis=1)
  out[name]={rn:{'disp_mean_mm':round(float(disp[m].mean()*1000),2),'disp_p95_mm':round(float(np.percentile(disp[m],95)*1000),2)} for rn,m in regions.items()}
 r.joints=old_j
 return out
def edge_disc(joints,weights):
 GW=groupW(joints,weights); GM=np.stack([GW[k] for k in groups],axis=1)
 t=r.tris[::7]; ds=[]
 for a,b in [(0,1),(1,2),(2,0)]:
  ds.append(np.abs(GM[t[:,a]]-GM[t[:,b]]).sum(1)/2)
 d=np.concatenate(ds)
 return {'p95':round(float(np.percentile(d,95)),4),'p99':round(float(np.percentile(d,99)),4),'frac_gt_0p5':round(float((d>0.5).mean()),5)}
results={}
sets=[('before',r.joints,r.weights)]
for name in ['V_final_g135_tip2','W_final_g145_tip2']:
 d=np.load(f'variant_{name}.npz'); sets.append((name,d['joints'],d['weights'].astype(np.float64)))
for name,joints,weights in sets:
 print("===",name,flush=True)
 res={'regions':region_report(joints,weights),'edge':edge_disc(joints,weights),
      'clips':clip_strain(joints,weights),'rom':rom(joints,weights)}
 results[name]=res
 print(json.dumps({'edge':res['edge'],'clips':res['clips']},indent=1))
 for rn in regions: print(rn,res['regions'][rn]['mean'])
 for tn in res['rom']: print(tn,{rn:res['rom'][tn][rn]['disp_p95_mm'] for rn in regions})
json.dump(results,open('eval_results.json','w'),indent=1)
