# Eyes12 gates vs eyes11. Muse Fringe.
import sys,json
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/src')
from glb import *
import numpy as np
def loadp(p):
 j,b=load(p); return j,b
ja,ba=loadp('/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/okashii-eyes11.glb')
jb,bb=loadp('/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/okashii-eyes12.glb')
def prim(j,n):
 node=[x for x in j['nodes'] if x['name']==n][0];return j['meshes'][node['mesh']]['primitives'][0]
def arr(j,b,n,a): return acc(j,b,prim(j,n)['attributes'][a])
def same(n,a): 
 x,y=arr(ja,ba,n,a),arr(jb,bb,n,a); return x.shape==y.shape and bool(np.array_equal(x,y))
g={}
for n in ['GNM_EYE_L','GNM_LID_L','GNM_SOCKET_L','GNM_EYE_R','GNM_LID_R','GNM_SOCKET_R','GNM_EYE_3','GNM_LID_3','GNM_SOCKET_3','GNM_MOUTH_SOCK','GNM_SOFT_PALATE','GNM_UVULA','GNM_PHARYNX','GNM_TEETH_LOWER','GNM_GUMS_LOWER']:
 g[n+'_pos_identical']=same(n,'POSITION')
g['skin_uv_identical']=same('OkashiiGyoza','TEXCOORD_0')
g['skin_normal_identical']=same('OkashiiGyoza','NORMAL')
g['materials_identical']=ja['materials']==jb['materials']
g['animation_identical']=ja['animations']==jb['animations']
g['images_identical']=ja['images']==jb['images']
# lip roll lower gone
roll=arr(jb,bb,'GNM_LIP_ROLL','POSITION')*1000
tri=acc(jb,bb,prim(jb,'GNM_LIP_ROLL')['indices']).reshape(-1,3)
g['lip_roll_lower_tris_gone']=bool((roll[tri].mean(1)[:,1]<1527.09).sum()==0)
g['lip_roll_upper_kept']=bool(len(tri)==557)
# shelf jaw
names=[jb['nodes'][i]['name'] for i in jb['skins'][0]['joints']]; JAW=names.index('Jaw')
ji=arr(jb,bb,'OkashiiGyoza','JOINTS_0'); jw=arr(jb,bb,'OkashiiGyoza','WEIGHTS_0').astype(float)
jaw=np.where(ji==JAW,jw,0).sum(1); pos=arr(jb,bb,'OkashiiGyoza','POSITION')*1000
sel=(np.abs(pos[:,0])<18)&(pos[:,1]>1520)&(pos[:,1]<1527)&(pos[:,2]>62)
g['shelf_jaw_mean_gt_0.85']=bool(jaw[sel].mean()>0.85) if sel.any() else False
g['tongue_tip_z_49.9']=abs(float(arr(jb,bb,'GNM_TONGUE','POSITION')[:,2].max()*1000)-49.9)<0.2
g['upper_teeth_bottom_1525.1']=abs(float(arr(jb,bb,'GNM_TEETH_UPPER','POSITION')[:,1].min()*1000)-1525.1)<0.2
print(json.dumps(g,indent=1)); print('PASS' if all(g.values()) else 'FAIL',sum(g.values()),'/',len(g))
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/gates.json','w'),indent=1)
sys.exit(0 if all(g.values()) else 1)
