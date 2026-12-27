import json, numpy as np
from glblib import q2m,m2q,aim,seg_seg,slerp
from rig import clearances,RADII
# Gon t3_neutral -> Dorowani aim transport (clean-room reimplementation of
# the method documented in DOROWANI-STANCE-20261226.md), then capsule CCD.
DRIVEN=[ # (dest joint, dest child, source joint, source child)
 ('LeftShoulder','LeftArm','LeftShoulder','LeftArm'),
 ('LeftArm','LeftForeArm','LeftArm','LeftForeArm'),
 ('LeftForeArm','LeftHand','LeftForeArm','LeftHand'),
 ('RightShoulder','RightArm','RightShoulder','RightArm'),
 ('RightArm','RightForeArm','RightArm','RightForeArm'),
 ('RightForeArm','RightHand','RightForeArm','RightHand'),
 ('LeftUpLeg','LeftLeg','LeftUpLeg','LeftLeg'),
 ('LeftLeg','LeftFoot','LeftLeg','LeftFoot'),
 ('RightUpLeg','RightLeg','RightUpLeg','RightLeg'),
 ('RightLeg','RightFoot','RightLeg','RightFoot'),
]
def source_fk(clip,skel,fi):
    rest={j['name']:np.array(j['rest'],float) for j in skel['joints']}
    parent={j['name']:j['parent'] for j in skel['joints']}
    world={}; pos={}
    def solve(name):
        if name in world: return
        p=parent[name]
        q=np.array(clip['rot_xyzw'].get(name,[[0,0,0,1]]*30)[fi],float)
        if p is None:
            world[name]=q2m(q); pos[name]=rest[name].copy()
        else:
            solve(p); off=rest[name]-rest[p]
            pos[name]=pos[p]+world[p]@off; world[name]=world[p]@q2m(q)
    for n in rest: solve(n)
    return pos,world
def build_stance(rig,clip,skel):
    by=rig.glb.byname; frames=len(clip['root_t'])
    root_t=np.array(clip['root_t'],float)
    # height scale: dest hips bind height / source root rest (x2 stored root_t)
    hips_bind=rig.bind_pos[by['Hips']]
    scale=float(hips_bind[1]/(2*skel['root_rest_y']))
    bob=(root_t[:,1]-root_t[:,1].mean())*scale/2*2  # relative motion, dest scale
    # note root_t stored at 2x skeleton scale; relative delta/2 * (dest/source)
    bob=(root_t[:,1]-root_t[:,1].mean())/2*(hips_bind[1]/skel['root_rest_y'])
    poses=[]  # (ts,qs) per frame, hips y pre-grounding
    for fi in range(frames):
        spos,_=source_fk(clip,skel,fi)
        ts=rig.bind_t.copy(); qs=rig.bind_q.copy()
        # hips delta transport
        qh=np.array(clip['rot_xyzw']['Hips'][fi],float)
        W={}  # desired world rot per node index
        hips_i=by['Hips']
        W[hips_i]=q2m(qh)@rig.bind_rot[hips_i]
        ts[hips_i]=rig.bind_t[hips_i].copy(); ts[hips_i][1]+=bob[fi]
        # spine counter-rotates to bind world
        W[by['Spine']]=rig.bind_rot[by['Spine']].copy()
        for dj,dc,sj,sc in DRIVEN:
            di,ci=by[dj],by[dc]
            bind_dir=rig.bind_pos[ci]-rig.bind_pos[di]
            src_dir=spos[sc]-spos[sj]
            W[di]=aim(bind_dir,src_dir)@rig.bind_rot[di]
        # feet: toe segment to levelled bind azimuth
        for side in ('Left','Right'):
            di,ci=by[side+'Foot'],by[side+'ToeBase']
            bind_dir=rig.bind_pos[ci]-rig.bind_pos[di]
            tgt=bind_dir.copy(); tgt[1]=0
            W[di]=aim(bind_dir,tgt)@rig.bind_rot[di]
        # resolve locals top-down; non-driven keep bind local
        world_rot={}
        for i in rig.order:
            p=rig.glb.parent.get(i)
            parent_rot=np.eye(3) if p is None else world_rot[p]
            if i in W:
                local=parent_rot.T@W[i]; qs[i]=m2q(local); world_rot[i]=W[i]
            else:
                world_rot[i]=parent_rot@q2m(qs[i])
        poses.append((ts,qs))
    return poses,{'height_scale':scale,'bob_m':[float(bob.min()),float(bob.max())]}
def ground(rig,poses,weights=None):
    shifts=[]
    for ts,qs in poses:
        world=rig.fk(ts,qs); jm=rig.joint_matrices(world)
        sk=rig.skin(jm,weights=weights); ymin=float(sk[:,1].min())
        ts[rig.glb.byname['Hips']][1]-=ymin; shifts.append(-ymin)
    return shifts
def capsule_ccd(rig,poses,target_margin=0.02,iters=24):
    """Push arm segments out of torso capsule by rotating Arm/ForeArm.
    Returns (before, after) worst clearances; no-op when already clear."""
    by=rig.glb.byname
    def worst(poses):
        w={}
        for fi,(ts,qs) in enumerate(poses):
            for k,v in clearances(rig,rig.fk(ts,qs)).items():
                if k not in w or v<w[k][0]: w[k]=[float(v),fi]
        return w
    before=worst(poses); rotations=0; max_deg=0.0
    for fi,(ts,qs) in enumerate(poses):
        for _ in range(iters):
            world=rig.fk(ts,qs); P=lambda n: rig.node_pos(world,n)
            torso=(P('Spine'),P('Spine2')); moved=False
            for side in ('Left','Right'):
                for joint,end in ((side+'Arm',side+'ForeArm'),(side+'ForeArm',side+'Hand')):
                    d,c1,c2=seg_seg(P(joint),P(end),*torso)
                    need=RADII['torso']+RADII['arm']+target_margin
                    if d>=need: continue
                    # target: closest point on arm segment pushed radially out
                    radial=c1-c2
                    if np.linalg.norm(radial)<1e-6:
                        radial=np.array([1.0 if side=='Left' else -1.0,0,0.3])
                    radial=radial/np.linalg.norm(radial)
                    # bias outward+forward (guard), renormalized to need
                    bias=np.array([0.6 if side=='Left' else -0.6,0,0.8])
                    dirv=radial+0.35*bias; dirv/=np.linalg.norm(dirv)
                    target=c2+dirv*need
                    pivot=P(joint); v1=c1-pivot; v2=target-pivot
                    if np.linalg.norm(v1)<1e-6 or np.linalg.norm(v2)<1e-6: continue
                    R=aim(v1,v2)
                    ang=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1)))
                    if ang<0.05: continue
                    if ang>12:  # clamp step
                        R=aim(v1, v1+ (v2/np.linalg.norm(v2)*np.linalg.norm(v1)-v1)*(12/ang))
                        ang=12
                    # apply world rotation R about pivot to joint local quat:
                    # new world rot = R @ old world rot; local = parentW^T @ that
                    ji=by[joint]; parent=rig.glb.parent[ji]
                    parent_rot=world[parent][:3,:3]
                    # strip scale (bind scales ~unit on limbs; verified in audit)
                    old_world=world[ji][:3,:3]
                    qs[ji]=m2q(parent_rot.T@R@old_world)
                    rotations+=1; max_deg=max(max_deg,float(ang)); moved=True
                    world=rig.fk(ts,qs); P=lambda n: rig.node_pos(world,n)
                    torso=(P('Spine'),P('Spine2'))
            if not moved: break
    # temporal smoothing of arm channels (3-tap slerp), then re-check
    arm_nodes=[by[n] for n in ('LeftArm','LeftForeArm','RightArm','RightForeArm',
                               'LeftShoulder','RightShoulder')]
    if rotations:
        orig=[qs.copy() for _,qs in poses]
        for fi in range(len(poses)):
            for ni in arm_nodes:
                a=orig[max(0,fi-1)][ni]; b=orig[fi][ni]; c=orig[min(len(poses)-1,fi+1)][ni]
                poses[fi][1][ni]=slerp(slerp(a,b,0.75),c,0.125) if False else \
                    slerp(b, slerp(a,c,0.5), 0.25)
    after=worst(poses)
    return before,after,{'ccd_rotations':rotations,'max_step_deg':max_deg}
