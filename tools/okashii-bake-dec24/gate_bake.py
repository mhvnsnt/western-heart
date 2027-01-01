# Okashii bake no-regress gate: exact hash, editable separate parts, morphs/blink. Muse Fringe.
import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/src')
from glb import *
P=sys.argv[1] if len(sys.argv)>1 else '/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/okashii-eyes12.glb'
REG=sys.argv[2] if len(sys.argv)>2 else '/home/hatch/workspace/wh-okashii-bake-dec24/BAKE-REGISTRY.json'
j,b=load(P); data=open(P,'rb').read(); reg=json.load(open(REG))
mesh_names=[n['name'] for n in j['nodes'] if 'mesh' in n]
need=['OkashiiGyoza','GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_GUMS_UPPER','GNM_GUMS_LOWER','GNM_TONGUE','GNM_MOUTH_SOCK','GNM_SOFT_PALATE','GNM_UVULA','GNM_PHARYNX','GNM_EYE_L','GNM_LID_L','GNM_EYE_R','GNM_LID_R','GNM_EYE_3','GNM_LID_3','GNM_LIP_ROLL']
g={
 "hash_matches_baked":hashlib.sha256(data).hexdigest()==reg['model']['sha256'],
 "bytes_match":len(data)==reg['model']['bytes'],
 "separate_editable_parts_20":len(mesh_names)==20,
 "all_needed_parts_separate":all(n in mesh_names for n in need),
 "teeth_separate_repositionable":'GNM_TEETH_UPPER' in mesh_names and 'GNM_TEETH_LOWER' in mesh_names,
 "skin_joints_54_incl_jaw_fingers":len(j['skins'][0]['joints'])==54,
 "face_morphs_19":len(j['meshes'][0].get('extras',{}).get('targetNames',[]))==19,
 "blink_morphs_present":all(m in j['meshes'][0]['extras']['targetNames'] for m in ['blink_L','blink_R','blink_3']),
 "talk_morphs_present":all(m in j['meshes'][0]['extras']['targetNames'] for m in ['AA','OH','OO','EE','MM','FV']),
 "blink_talk_animation":j['animations'][0].get('name')=='blink_talk',
 "registry_editable_yes":reg['editability']['can_reposition_teeth_later'] is True,
}
print(json.dumps(g,indent=1)); print('PASS' if all(g.values()) else 'FAIL',sum(g.values()),'/',len(g))
sys.exit(0 if all(g.values()) else 1)
