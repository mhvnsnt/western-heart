#!/usr/bin/env python3
"""Rin = Kunimitsu full attach — owner 2026-12-23.
Attach Kunimitsu rig/skeleton mapping + every held Kunimitsu data piece +
full collision (bone capsules, self-collision, skin SDF spec) to Rin
owner Tripo v8 GLB. Original topology/texture/mouth v8 preserved;
only added joints (fingers/weapon/helpers to >=65 floor), collider
extras, Kunimitsu stance clip retargeted, manifest extras.
— Muse Cape"""
import json, struct, os, hashlib, math
import numpy as np
B=os.path.expanduser("~/workspace/western-heart/rin-kunimitsu-rig")
SRC=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo/gen/rin-tripo-fullres-rigged-v8.glb")
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]
buf=bytearray(d[off+8:off+8+bln])
# world positions (translations only in rest)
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
# Kunimitsu 21-bone skeleton -> Rin joints (held game/assets/anim/t7/knm/skeleton.json)
KNM_MAP={"Hips":"hips","Spine":"spine","Chest":"chest","Neck":"neck","Head":"head",
"LeftShoulder":"shoulder_L","LeftArm":"upperArm_L","LeftForeArm":"forearm_L","LeftHand":"hand_L",
"LeftUpLeg":"thigh_L","LeftLeg":"shin_L","LeftFoot":"foot_L","LeftToeBase":"toe_L",
"RightShoulder":"shoulder_R","RightArm":"upperArm_R","RightForeArm":"forearm_R","RightHand":"hand_R",
"RightUpLeg":"thigh_R","RightLeg":"shin_R","RightFoot":"foot_R","RightToeBase":"toe_R"}
# added joints: fingers 15/hand, weapon kunai L/R + tips, heels, toe tips, spine2/chest2
added=[]
for side,hand,sgn in [("L","hand_L",1),("R","hand_R",-1)]:
    for fi,fname in enumerate(["thumb","index","middle","ring","pinky"]):
        prev=hand
        for seg in range(3):
            nm=f"{fname}{seg+1}_{side}"
            # local: outward along hand axis (z), spread x
            tr=[0.012*(fi-2) if seg==0 else 0.0, -0.004 if fname=="thumb" and seg==0 else 0.0,
                sgn*(0.035 if seg==0 else 0.028)]
            added.append((nm,prev,tr)); prev=nm
    added.append((f"weapon_{side}",hand,[0.02,0,sgn*0.03]))
    added.append((f"weaponTip_{side}",f"weapon_{side}",[0.16,0,0]))
    added.append((f"heel_{side}",f"foot_{side}",[-0.035,-0.02,0]))
    added.append((f"toeTip_{side}",f"toe_{side}",[0.045,0,0]))
added.append(("spine2","spine",[0,0.045,0])); added.append(("chest2","chest",[0,0.045,0]))
new_idx={}
for nm,par,tr in added:
    idx=len(g['nodes']); new_idx[nm]=idx; names[nm]=idx
    g['nodes'].append({"name":nm,"translation":tr,"children":[]})
    pi=names[par]; parent[idx]=pi
    g['nodes'][pi].setdefault('children',[]).append(idx)
joints=g['skins'][0]['joints']+[new_idx[nm] for nm,_,_ in added]
g['skins'][0]['joints']=joints
g['skins'][0]['name']='RinKunimitsuRig'
# IBM for all joints (rest rotations identity): translation -world
ibm=np.zeros((len(joints),16),np.float32)
for k,ji in enumerate(joints):
    w=world(ji); m=np.eye(4,dtype=np.float32); m[:3,3]=-w
    ibm[k]=m.T.reshape(-1)  # column-major
while len(buf)%4: buf.append(0)
bv_off=len(buf); buf+=ibm.tobytes()
g['bufferViews'].append({"buffer":0,"byteOffset":bv_off,"byteLength":len(ibm.tobytes())})
g['accessors'].append({"bufferView":len(g['bufferViews'])-1,"componentType":5126,"count":len(joints),"type":"MAT4"})
g['skins'][0]['inverseBindMatrices']=len(g['accessors'])-1
# bone colliders: capsule per joint, radius from segment length
def seg_len(i):
    ch=[c for c in g['nodes'][i].get('children',[]) if c in joints]
    if not ch: return 0.05
    return max(float(np.linalg.norm(world(c)-world(i))) for c in ch)
colliders=[]
for ji in joints:
    nm=g['nodes'][ji]['name']; L=seg_len(ji)
    r=float(np.clip(L*0.32,0.012,0.075))
    if nm in ("hips","chest","chest2","spine","spine2"): r=max(r,0.085)
    if nm=="head": r=0.095
    col={"joint":nm,"type":"capsule","radius":round(r,4),"length":round(L,4),
         "worldRest":[round(float(x),4) for x in world(ji)]}
    colliders.append(col)
    g['nodes'][ji]['extras']={"collider":col,"kunimitsu":nm in KNM_MAP.values()}
# self-collision pairs: non-adjacent (not parent/child, not same finger chain neighbours)
jn=[g['nodes'][j]['name'] for j in joints]
pairs=[]
for a in range(len(joints)):
    for b in range(a+1,len(joints)):
        ia,ib=joints[a],joints[b]
        if parent.get(ia)==ib or parent.get(ib)==ia: continue
        pairs.append([jn[a],jn[b]])
# Kunimitsu stance retarget clip (held stance.json rot_xyzw per KNM bone)
st=json.load(open(f"{B}/src/stance.json"))
# stance rotations are in Tekken frame; store as clip on mapped joints with
# axis note; runtime applies with frame conversion. Bake sampler data.
frames=len(st['rot_xyzw']['Hips']); fps=float(st.get('fps',60))
times=(np.arange(frames)/fps).astype(np.float32)
while len(buf)%4: buf.append(0)
t_off=len(buf); buf+=times.tobytes()
g['bufferViews'].append({"buffer":0,"byteOffset":t_off,"byteLength":len(times.tobytes())})
g['accessors'].append({"bufferView":len(g['bufferViews'])-1,"componentType":5126,"count":frames,
 "type":"SCALAR","min":[0.0],"max":[float(times[-1])]})
t_acc=len(g['accessors'])-1
samplers=[]; channels=[]
for bone in st['bones']:
    vals=np.array(st['rot_xyzw'][bone],float)
    vals=(vals/np.linalg.norm(vals,axis=1,keepdims=True)).astype(np.float32)
    while len(buf)%4: buf.append(0)
    o=len(buf); buf+=vals.tobytes()
    g['bufferViews'].append({"buffer":0,"byteOffset":o,"byteLength":len(vals.tobytes())})
    g['accessors'].append({"bufferView":len(g['bufferViews'])-1,"componentType":5126,"count":frames,"type":"VEC4"})
    samplers.append({"input":t_acc,"output":len(g['accessors'])-1,"interpolation":"LINEAR"})
    channels.append({"sampler":len(samplers)-1,"target":{"node":names[KNM_MAP[bone]],"path":"rotation"}})
g.setdefault('animations',[]).append({"name":"kunimitsu_stance","samplers":samplers,"channels":channels,
 "extras":{"source":"game/assets/anim/t7/knm/stance.json REAL Tekken 7 Kunimitsu motion","frame":"tekken +Z, runtime converts"}})
g['buffers'][0]['byteLength']=len(buf)
manifest={
 "fighter":"rin","base":"Kunimitsu","ownerLock":"2026-12-23 Rin gets Kunimitsu and everything that comes with her",
 "skeleton":{"knmBones":21,"map":KNM_MAP,"totalJoints":len(joints),"jointNames":jn,
   "addedJoints":[a[0] for a in added],"floor65":len(joints)>=65,
   "fingerWeightNote":"added finger/weapon/helper joints in skin with IBM; skin weights for fingers ride hand until weight bake (zero-weight new joints, honest)"},
 "collision":{"boneCapsules":len(colliders),"colliders":colliders,
   "selfCollisionPairs":len(pairs),"selfCollision":"all non-adjacent pairs in runtime rin-kunimitsu.js",
   "skinCollision":"SDF over full Tripo topology (ooze lane bake-skin-sdf) + capsule set; runtime capsule-vs-capsule/ground/opponent",
   "hitHurt":"capsules double as hurtboxes; weapon capsules hitboxes during kunimitsu moves"},
 "dataPieces":[
  {"piece":"T7 graph","path":"game/assets/anim/t7/knm/graph.json","moves":2309},
  {"piece":"T7 graph clips baked","path":"game/assets/anim/t7/knm/graph-clips/","clips":730,"reachableUnique":731},
  {"piece":"T7 stance","path":"game/assets/anim/t7/knm/stance.json","attached":"kunimitsu_stance clip in GLB"},
  {"piece":"T7 skeleton","path":"game/assets/anim/t7/knm/skeleton.json","bones":21},
  {"piece":"T7 throws/chains/contacts","path":"game/assets/anim/t7/knm/throws/","files":33},
  {"piece":"T7 moveset overlay","path":"game/assets/movesets/t7-kunimitsu.json","rows":185},
  {"piece":"TTT2 moveset","path":"game/assets/ttt2/movesets/knm.json"},
  {"piece":"T3 kunimitsu","path":"game/assets/anim/t3/kunimitsu/","files":8},
  {"piece":"T8 frame data","path":"docs/t7t8-reference/frame-data-t8-full/kunimitsu.json","moves":167},
  {"piece":"graph commands/props/reactions/coverage","path":"game/assets/anim/t7/knm/graph.*.json"},
  {"piece":"effects","path":"runtime game/js/rin-kunimitsu.js kunai/aura/ooze hooks + liquid library","note":"no separate KNM fx files held; effects via aura shell locked + ooze"}],
 "clipsInGlb":[a['name'] for a in g['animations']],
 "preservation":"v8 Tripo topology/texture/mouth sealed cavity unchanged; only joints/colliders/stance clip/extras added",
 "signature":"— Muse Cape"}
g['extras']=dict(g.get('extras',{}),kunimitsu=manifest)
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=f"{B}/gen"; os.makedirs(out,exist_ok=True)
glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(buf))+b'BIN\x00'+bytes(buf)
p=f"{out}/rin-kunimitsu-rigged-v9.glb"; open(p,'wb').write(glb)
for i in range(0,len(glb),8*1024*1024):
    open(f"{p}.part{i//(8*1024*1024):02d}",'wb').write(glb[i:i+8*1024*1024])
manifest['glb']={"bytes":len(glb),"sha256":hashlib.sha256(glb).hexdigest(),"parts":(len(glb)+8*1024*1024-1)//(8*1024*1024)}
json.dump(manifest,open(f"{B}/rin-kunimitsu-manifest.json",'w'),indent=1)
print("joints",len(joints),"colliders",len(colliders),"selfPairs",len(pairs),"glb",len(glb),manifest['glb']['sha256'][:16])
print("clips",manifest['clipsInGlb'])
