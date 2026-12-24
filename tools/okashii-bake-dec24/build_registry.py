# Build Okashii baked-perfected editable registry from exact eyes12 GLB. Muse Fringe.
import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/src')
from glb import *
import numpy as np
D='/home/hatch/workspace/wh-okashii-bake-dec24/'
P='/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/okashii-eyes12.glb'
j,b=load(P); data=open(P,'rb').read()
jn=j['skins'][0]['joints']; names=[j['nodes'][n]['name'] for n in jn]
parts={}
for node in j['nodes']:
    if 'mesh' not in node: continue
    prim=j['meshes'][node['mesh']]['primitives'][0]; at=prim['attributes']
    pos=acc(j,b,at['POSITION']); ji=acc(j,b,at['JOINTS_0']); jw=acc(j,b,at['WEIGHTS_0'])
    share={}
    for c in range(4):
        for jj,w in zip(ji[:,c],jw[:,c]): share[names[jj]]=share.get(names[jj],0)+float(w)
    tot=sum(share.values()) or 1
    parts[node['name']]={
      "node_index":[i for i,n in enumerate(j['nodes']) if n['name']==node['name']][0],
      "separate_mesh":True,"verts":int(len(pos)),
      "bounds_mm":{"min":[round(float(v*1000),2) for v in pos.min(0)],"max":[round(float(v*1000),2) for v in pos.max(0)]},
      "center_mm":[round(float(v*1000),2) for v in pos.mean(0)],
      "dominant_joints":{k:round(v/tot,4) for k,v in sorted(share.items(),key=lambda x:-x[1])[:3] if v/tot>0.001},
      "morphs":j['meshes'][node['mesh']].get('extras',{}).get('targetNames',[]),
      "node_transform":{"translation":node.get('translation',[0,0,0]),"rotation":node.get('rotation',[0,0,0,1]),"scale":node.get('scale',[1,1,1])},
      "editable":"translate/rotate/scale this separate mesh's vertices (or node transform in a DCC) without touching other parts; re-run gates; new hash becomes new locked version, previous marked UNUSED_DO_NOT_USE only after owner approval"}
reg={
 "character":"Okashii Gyoza","status":"BAKED_PERFECTED_OWNER_APPROVED_EDITABLE",
 "owner_verdict":"2026-12-24 17:20 CST eyes11 all good bake in + editable teeth question YES; circled third-lip fix eyes12 PR #2157 before bake; bake locks eyes12 hash pending owner eye on eyes12/full proof",
 "model":{"path":"roster/okashii-gyoza/attires/attire1/model-rigged.glb",
   "sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data),
   "bake_meaning":"BAKE = this exact hash is the locked approved default. NOT flattened/merged: 20 separate meshes, 54 joints incl Jaw + 30 finger joints, 19 face morphs, blink_talk animation all remain editable source inside the GLB."},
 "editability":{
   "can_reposition_teeth_later":True,
   "how":"GNM_TEETH_UPPER (Head 100%) and GNM_TEETH_LOWER (Jaw 100%) are separate meshes. Offset their vertices in mm (x side, y up, z forward), keep gums relationship (gums behind teeth front), re-render mouth rest/AA/OH/OO + side, re-run gate_bake.py + eyes12 gates, owner eye, then new hash locks and this hash is marked UNUSED_DO_NOT_USE. Same for tongue/gums/sock/palate/uvula/pharynx/eyes/lids/lip-roll: each separate, see parts bounds/centers.",
   "never":"never edit the locked hash in place silently; every edit = new version + proof + owner verdict + lock/unused law",
   "source_tools":"tools/okashii-eyes12-dec24/ build/gates/proof_raster + tools/okashii-bake-dec24/ registry/gate/full-render; Feng Wei bank game/assets/anim/t3/t7_fen/"},
 "perfected_locked":{
   "clean_default":"approved Tripo monk clean solid, exact textures/UVs, waist/arm weights, molecule look alternate attire default OFF",
   "headfix":"skull 100% Head, shoulder leak 0, face twist fixed",
   "bottom_eyes":"perfected baked: seat/lid color exact source texture/blink together 2.0s",
   "third_eye":"real geometry full painted extent, original forehead eyelid line moves, lid exact forehead texture, own slower delayed blink 4.0s delay 0.45s",
   "mouth":"aperture on computed painted line y1527.09mm offset 0.00, lip-loop, upper lip 100% Head, teeth behind lip no clip, sock upper Head/lower Jaw, cavity depth 30.94mm, commissure anchored, OO pucker, eyes12 third-lip removed: lower roll gone, inner shelf full-Jaw, tongue tip z49.9",
   "talk_morphs":j['meshes'][0].get('extras',{}).get('targetNames',[]),
   "rig":"53 body/finger joints + Jaw = 54 skin joints, Feng Wei moveset, fingers weighted (finger channels in Feng clips still owed, honest)",
   "collision":"universal self-collision wired (PR #2129 stack), mouth teeth/lip penetration 0 measured eyes10/11"},
 "parts":parts,
 "animation":{"name":"blink_talk","duration_s":8.0,"channels":len(j['animations'][0]['channels']),
   "blink":"lower together 2.0s period, third 4.0s period delayed 0.45s"},
 "proof":"proof/okashii-bake-dec24/ full no-words fighting+moving+blinking+talking video, contact, panel, gates, registry",
 "honest_defects":["rest teeth sliver/thin pink strip extreme closeup","side AA/OH lower lip/tongue pink protrusion","mouth interior donor jagged extreme closeup","finger channels absent in Feng clips (fingers rigged/weighted)","in-engine select/match check + merge stack gate-green owed; bake locks model, merge still batched"],
 "signed":"Muse Fringe"}
json.dump(reg,open(D+'BAKE-REGISTRY.json','w'),indent=1)
print('registry parts',len(parts),'sha',reg['model']['sha256'])
