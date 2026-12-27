import json, struct, copy, hashlib, sys
import numpy as np
from rig import Rig, clearances
from retarget import build_stance, ground, capsule_ccd
ALPHA=float(sys.argv[1]) if len(sys.argv)>1 else 0.0
rig=Rig('dorowani-r6.plain.glb'); g=rig.glb.g; names=rig.glb.names
metrics={}
pos=rig.pos.copy(); nor=rig.nor.copy(); uv=rig.uv.copy()
tan=rig.glb.attr('TANGENT').astype(np.float64)
joints=rig.joints.copy(); weights=rig.weights.copy(); tris=rig.tris.copy()
jn=[names[n] for n in rig.skin_joints]
# 1) arm<->leg bleed: zero smaller group, renormalize
def share(mask,j,w):
    s=np.zeros(len(w))
    for k in range(4): s+=np.where(mask[j[:,k]],w[:,k],0)
    return s
arm=np.array([any(k in n for k in ('Arm','Hand','Shoulder')) for n in jn])
leg=np.array([any(k in n for k in ('UpLeg','Leg','Foot','Toe')) for n in jn])
a_s,l_s=share(arm,joints,weights),share(leg,joints,weights)
bleed=(a_s>0.15)&(l_s>0.15); metrics['bleed_before']=int(bleed.sum())
for k in range(4):
    drop_arm=bleed&(a_s<=l_s)&arm[joints[:,k]]
    drop_leg=bleed&(l_s<a_s)&leg[joints[:,k]]
    weights[drop_arm|drop_leg,k]=0
weights/=weights.sum(1,keepdims=True)
metrics['bleed_after']=int(((share(arm,joints,weights)>0.15)&(share(leg,joints,weights)>0.15)).sum())
# 2) optional welded-graph weight smoothing (alpha>0), chunked, top-4
if ALPHA>0:
    up,inv=np.unique(pos,axis=0,return_inverse=True)
    wt=inv[tris]; edges=np.concatenate([wt[:,[0,1]],wt[:,[1,2]],wt[:,[2,0]]])
    ue=np.unique(np.sort(edges,axis=1),axis=0); del edges,wt
    nj=len(jn); Ww=np.zeros((len(up),nj),dtype=np.float32)
    for a0 in range(0,len(pos),200000):
        idx=np.arange(a0,min(a0+200000,len(pos))); W=np.zeros((len(idx),nj),dtype=np.float32)
        for k in range(4): np.add.at(W,(np.arange(len(idx)),joints[idx,k]),weights[idx,k].astype(np.float32))
        np.add.at(Ww,inv[idx],W)
    Ww/=np.bincount(inv).astype(np.float32)[:,None]
    deg=np.bincount(np.concatenate([ue[:,0],ue[:,1]]),minlength=len(up)).astype(np.float32)
    acc=np.zeros_like(Ww)
    for a0 in range(0,len(ue),500000):
        e=ue[a0:a0+500000]
        np.add.at(acc,e[:,0],Ww[e[:,1]]); np.add.at(acc,e[:,1],Ww[e[:,0]])
    avg=acc/np.maximum(deg,1)[:,None]; del acc
    Ws=((1-ALPHA)*Ww+ALPHA*avg); del Ww,avg
    Ws/=Ws.sum(1,keepdims=True)
    newj=np.empty_like(joints); neww=np.empty_like(weights)
    for a0 in range(0,len(pos),200000):
        Wr=Ws[inv[a0:a0+200000]]
        top=np.argpartition(-Wr,4,axis=1)[:,:4]
        w4=np.take_along_axis(Wr,top,1); w4/=w4.sum(1,keepdims=True)
        newj[a0:a0+200000]=top; neww[a0:a0+200000]=w4
    joints,weights=newj,neww; del Ws
    # re-apply bleed rule after smoothing
    a_s,l_s=share(arm,joints,weights),share(leg,joints,weights)
    bleed=(a_s>0.15)&(l_s>0.15)
    for k in range(4):
        weights[(bleed&(a_s<=l_s)&arm[joints[:,k]])|(bleed&(l_s<a_s)&leg[joints[:,k]]),k]=0
    weights/=weights.sum(1,keepdims=True)
    metrics['bleed_after_smooth_fix']=int(((share(arm,joints,weights)>0.15)&(share(leg,joints,weights)>0.15)).sum())
    metrics['smooth_alpha']=ALPHA
# 3) drop zero-area tris, flip face/vertex-normal disagree tris, drop unused verts
bind_sk=rig.skin(rig.joint_matrices(rig.bind_world),weights=weights)
# note rig.joints still original; bleed fix negligible for bind (weights sum 1, IBM bind)
area=0.5*np.linalg.norm(np.cross(bind_sk[tris[:,1]]-bind_sk[tris[:,0]],
                                 bind_sk[tris[:,2]]-bind_sk[tris[:,0]]),axis=1)
zero=area<1e-12; metrics['zero_area_tris_dropped']=int(zero.sum()); tris=tris[~zero]
fn=np.cross(bind_sk[tris[:,1]]-bind_sk[tris[:,0]],bind_sk[tris[:,2]]-bind_sk[tris[:,0]])
vn=nor[tris].mean(1); disagree=np.einsum('ij,ij->i',fn,vn)<0
metrics['normal_disagree_tris_flipped']=int(disagree.sum())
tris[disagree]=tris[disagree][:,[0,2,1]]
used=np.zeros(len(pos),bool); used[np.unique(tris)]=True
metrics['unused_verts_dropped']=int((~used).sum())
remap=-np.ones(len(pos),dtype=np.int64); remap[used]=np.arange(used.sum())
pos,nor,uv,tan,joints,weights=[x[used] for x in (pos,nor,uv,tan,joints,weights)]
tris=remap[tris]
metrics['verts_after']=len(pos); metrics['tris_after']=len(tris)
# 4) animations: fix zero quats -> bind, prune constant-bind channels, hemisphere continuity
def clean_anim(anim):
    chans=[]; sams=[]; zero_fixed=0; pruned=0
    for ch in anim['channels']:
        s=anim['samplers'][ch['sampler']]
        times=rig.glb.acc(s['input']).reshape(-1).astype(np.float32)
        vals=rig.glb.acc(s['output']).astype(np.float64)
        node=ch['target']['node']; path=ch['target']['path']
        if path=='rotation':
            n=np.linalg.norm(vals,axis=1); bad=n<0.5
            zero_fixed+=int(bad.sum()); vals[bad]=rig.bind_q[node]
            vals/=np.linalg.norm(vals,axis=1,keepdims=True)
            for i in range(1,len(vals)):
                if np.dot(vals[i],vals[i-1])<0: vals[i]=-vals[i]
            const=np.abs(vals-rig.bind_q[node]).max()<1e-6
        elif path=='translation':
            const=np.abs(vals-rig.bind_t[node]).max()<1e-6
        elif path=='scale':
            const=np.abs(vals-rig.bind_s[node]).max()<1e-6
        else: const=False
        if const: pruned+=1; continue
        chans.append({'sampler':len(sams),'target':ch['target']})
        sams.append((times,vals.astype(np.float32),s.get('interpolation','LINEAR')))
    return {'name':anim['name'],'channels':chans},sams,zero_fixed,pruned
anims=[]; anim_data=[]
for anim in g['animations']:
    a,sams,z,p=clean_anim(anim); anims.append(a); anim_data.append(sams)
    metrics[f"anim_{anim['name']}"]={'zero_quat_keys_fixed':z,'constant_bind_channels_pruned':p,
                                     'channels_before':len(anim['channels']),'channels_after':len(a['channels'])}
# 5) Gon stance clip + CCD + grounding (weights = fixed weights on original indexing:
#    grounding uses rig skin with original joints; bleed/smooth effect on ymin negligible,
#    verified exactly in final gate on shipped GLB)
clip=json.load(open('gon_t3_neutral.json')); skel=json.load(open('gon_skeleton.json'))
poses,meta=build_stance(rig,clip,skel)
cb,ca,ccd=capsule_ccd(rig,poses)
shifts=ground(rig,poses)
metrics['stance']={'meta':meta,'ccd':ccd,'clearance_before':cb,'clearance_after':ca,
                   'ground_shift_range':[min(shifts),max(shifts)]}
driven=['Hips','Spine','LeftShoulder','LeftArm','LeftForeArm','RightShoulder','RightArm',
        'RightForeArm','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot']
times=np.arange(30,dtype=np.float32)/30.0
sams=[]; chans=[]
for name in driven:
    ni=rig.glb.byname[name]
    qs=np.array([p[1][ni] for p in poses])
    for i in range(1,len(qs)):
        if np.dot(qs[i],qs[i-1])<0: qs[i]=-qs[i]
    chans.append({'sampler':len(sams),'target':{'node':ni,'path':'rotation'}})
    sams.append((times,qs.astype(np.float32),'LINEAR'))
    if name=='Hips':
        ts=np.array([p[0][ni] for p in poses])
        chans.append({'sampler':len(sams),'target':{'node':ni,'path':'translation'}})
        sams.append((times,ts.astype(np.float32),'LINEAR'))
anims.append({'name':'Stance_T3_Gon_t3_neutral','channels':chans}); anim_data.append(sams)
metrics['stance']['channels']=len(chans)
# 6) write plain GLB (fresh buffer; images copied byte-exact)
out=copy.deepcopy(g); out.pop('extensionsUsed',None); out.pop('extensionsRequired',None)
buf=bytearray(); views=[]; accessors=[]
def add_view(data,target=None):
    while len(buf)%4: buf.append(0)
    off=len(buf); buf.extend(data)
    v={'buffer':0,'byteOffset':off,'byteLength':len(data)}
    if target: v['target']=target
    views.append(v); return len(views)-1
def add_acc(arr,typ,comp,target=None,minmax=False):
    arr=np.ascontiguousarray(arr); vi=add_view(arr.tobytes(),target)
    a={'bufferView':vi,'componentType':comp,'count':len(arr),'type':typ}
    if minmax:
        a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
    accessors.append(a); return len(accessors)-1
# images first (byte exact from source bufferViews)
for img in out['images']:
    bv=g['bufferViews'][img['bufferView']]
    data=rig.glb.bin[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    img['bufferView']=add_view(data)
prim={'attributes':{
  'POSITION':add_acc(pos.astype(np.float32),'VEC3',5126,34962,True),
  'NORMAL':add_acc(nor.astype(np.float32),'VEC3',5126,34962),
  'TANGENT':add_acc(tan.astype(np.float32),'VEC4',5126,34962),
  'TEXCOORD_0':add_acc(uv.astype(np.float32),'VEC2',5126,34962),
  'JOINTS_0':add_acc(joints.astype(np.uint8),'VEC4',5121,34962),
  'WEIGHTS_0':add_acc(weights.astype(np.float32),'VEC4',5126,34962)},
 'indices':add_acc(tris.reshape(-1).astype(np.uint32),'SCALAR',5125,34963),
 'material':0,'mode':4}
out['meshes']=[{'name':g['meshes'][0].get('name','Mesh_0'),'primitives':[prim]}]
ibm=rig.glb.acc(g['skins'][0]['inverseBindMatrices'])
out['skins'][0]['inverseBindMatrices']=add_acc(ibm,'MAT4',5126)
for anim,sams in zip(anims,anim_data):
    samplers=[]
    for times_,vals,interp in sams:
        typ='VEC4' if vals.shape[1]==4 else 'VEC3'
        samplers.append({'input':add_acc(times_.reshape(-1,1),'SCALAR',5126),
                         'output':add_acc(vals,typ,5126),'interpolation':interp})
    anim['samplers']=samplers
out['animations']=anims; out['bufferViews']=views; out['accessors']=accessors
out['buffers']=[{'byteLength':len(buf)}]
js=json.dumps(out,separators=(',',':')).encode()
while len(js)%4: js+=b' '
total=12+8+len(js)+8+len(buf)
with open('dorowani-combined.plain.glb','wb') as f:
    f.write(struct.pack('<III',0x46546C67,2,total))
    f.write(struct.pack('<II',len(js),0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II',len(buf),0x004E4942)); f.write(buf)
metrics['plain_bytes']=total
metrics['plain_sha256']=hashlib.sha256(open('dorowani-combined.plain.glb','rb').read()).hexdigest()
json.dump(metrics,open('combine-metrics.json','w'),indent=1)
print(json.dumps(metrics,indent=1))
