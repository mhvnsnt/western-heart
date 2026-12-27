import json, numpy as np, sys
from rig import Rig, clearances
rig=Rig(sys.argv[1]); g=rig.glb.g; names=rig.glb.names
out={'file':sys.argv[1],'verts':len(rig.pos),'tris':len(rig.tris)}
bind_sk=rig.skin(rig.joint_matrices(rig.bind_world))
out['bind_skinned_bbox']=[bind_sk.min(0).tolist(),bind_sk.max(0).tolist()]
out['bind_ymin']=float(bind_sk[:,1].min()); out['bind_height']=float(bind_sk[:,1].max()-bind_sk[:,1].min())
jn=[names[n] for n in rig.skin_joints]
def share(mask):
    s=np.zeros(len(rig.pos))
    for k in range(4): s+=np.where(mask[rig.joints[:,k]],rig.weights[:,k],0)
    return s
arm=np.array([any(k in n for k in ('Arm','Hand','Shoulder')) for n in jn])
leg=np.array([any(k in n for k in ('UpLeg','Leg','Foot','Toe')) for n in jn])
out['arm_leg_bleed_gt15']=int(((share(arm)>0.15)&(share(leg)>0.15)).sum())
out['weight_sum_dev_gt_0.01']=int((np.abs(rig.weights.sum(1)-1)>0.01).sum())
used=np.zeros(len(rig.pos),bool); used[np.unique(rig.tris)]=True
out['unused_verts']=int((~used).sum())
area=0.5*np.linalg.norm(np.cross(bind_sk[rig.tris[:,1]]-bind_sk[rig.tris[:,0]],
                                 bind_sk[rig.tris[:,2]]-bind_sk[rig.tris[:,0]]),axis=1)
out['zero_area_tris']=int((area<1e-12).sum())
fn=np.cross(bind_sk[rig.tris[:,1]]-bind_sk[rig.tris[:,0]],bind_sk[rig.tris[:,2]]-bind_sk[rig.tris[:,0]])
out['normal_disagree_tris']=int((np.einsum('ij,ij->i',fn,rig.nor[rig.tris].mean(1))<0).sum())
rng=np.random.default_rng(7); sample=rng.choice(len(rig.tris),200000,replace=False); t=rig.tris[sample]
def strain(sk):
    def e(p): return np.stack([np.linalg.norm(p[t[:,0]]-p[t[:,1]],axis=1),
        np.linalg.norm(p[t[:,1]]-p[t[:,2]],axis=1),np.linalg.norm(p[t[:,2]]-p[t[:,0]],axis=1)],1)
    r=e(sk)/e(bind_sk); r=r[np.isfinite(r)]
    return {'p50':float(np.percentile(r,50)),'p95':float(np.percentile(r,95)),
            'p99':float(np.percentile(r,99)),'frac_gt_1p5':float((r>1.5).mean()),
            'frac_lt_0p67':float((r<0.67).mean())}
clips={}
for anim in g['animations']:
    times=rig.anim_times(anim); zero=0; maxstep=0
    for ch in anim['channels']:
        if ch['target']['path']=='rotation':
            v=rig.glb.acc(anim['samplers'][ch['sampler']]['output']).astype(float)
            zero+=int((np.linalg.norm(v,axis=1)<0.5).sum())
            if len(v)>1:
                d=np.abs(np.einsum('ij,ij->i',v[:-1],v[1:]))
                maxstep=max(maxstep,float(np.degrees(2*np.arccos(np.clip(d,0,1))).max()))
    ymins=[]; clear={}
    for fi,tm in enumerate(times):
        ts,qs=rig.anim_pose(anim,tm); world=rig.fk(ts,qs)
        for k,v in clearances(rig,world).items():
            if k not in clear or v<clear[k][0]: clear[k]=[float(v),fi]
        if anim['name'].startswith('Stance') or fi%12==0 or fi==len(times)//2:
            sk=rig.skin(rig.joint_matrices(world)); ymins.append([fi,float(sk[:,1].min()),float(sk[:,1].max())])
            if fi==len(times)//2:
                mid={n:[round(float(x),4) for x in rig.node_pos(world,n)] for n in
                     ['Hips','Head','LeftHand','RightHand','LeftFoot','RightFoot','LeftLeg','RightLeg','LeftToeBase','RightToeBase']}
                st=strain(sk)
    clips[anim['name']]={'frames':len(times),'channels':len(anim['channels']),
        'zero_quat_keys':zero,'max_rot_step_deg':maxstep,'clearance_worst':clear,
        'ymin_samples':ymins,'mid_joints':mid,'strain_mid':st}
out['clips']=clips
print(json.dumps(out,indent=1)); json.dump(out,open(sys.argv[2],'w'),indent=1)
