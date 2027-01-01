# Eyes6 gates: eyelids/colors/blink baked identical; teeth-lip penetration per pose.
import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/src')
from acc2 import *
import numpy as np
from scipy.spatial import cKDTree
A='/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/okashii-eyes5.glb'
B='/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/okashii-eyes6.glb'
ja,ba=load(A); jb,bb=load(B)
g={'model_sha256':hashlib.sha256(open(B,'rb').read()).hexdigest(),
 'base_eyes5_sha256':hashlib.sha256(open(A,'rb').read()).hexdigest(),
 'unused':'PR #2150 eyes5 88a3682a mouth lip slab/teeth seating UNUSED_DO_NOT_USE (eyelids/blink from eyes5 BAKED GOOD, kept identical)'}
changed=[]; baked={}
EYES=('GNM_EYE_L','GNM_EYE_R','GNM_LID_L','GNM_LID_R','GNM_SOCKET_L','GNM_SOCKET_R','GNM_EYE_3','GNM_SOCKET_3','GNM_LID_3')
for na,nb in zip(ja['nodes'],jb['nodes']):
    if 'mesh' not in na: continue
    pa=ja['meshes'][na['mesh']]['primitives'][0]; pb=jb['meshes'][nb['mesh']]['primitives'][0]
    for attr in pa['attributes']:
        x=acc2(ja,ba,pa['attributes'][attr]); y=acc2(jb,bb,pb['attributes'][attr])
        same=bool(np.array_equal(x,y))
        if na['name'] in EYES: baked[na['name']+'_'+attr]=same
        if not same: changed.append({'part':na['name'],'attr':attr,'verts_changed':int((np.abs(x-y).max(1)>0).sum())})
    names=ja['meshes'][na['mesh']].get('extras',{}).get('targetNames',[])
    for k,(ta,tb) in enumerate(zip(pa.get('targets',[]),pb.get('targets',[]))):
        x=acc2(ja,ba,ta['POSITION']); y=acc2(jb,bb,tb['POSITION'])
        nm=names[k] if k<len(names) else str(k)
        if nm.startswith('blink'): baked[na['name']+'_morph_'+nm]=bool(np.array_equal(x,y))
        if not np.array_equal(x,y):
            changed.append({'part':na['name'],'attr':'morph_'+nm,'maxdiff_mm':float(np.abs(x-y).max()*1000)})
g['changed']=changed; g['eyelids_baked_identical']=baked
g['eyelids_all_identical']=all(baked.values())
g['animations_identical']=ja['animations']==jb['animations']
g['materials_identical']=ja['materials']==jb['materials']
g['timing']={'lower_period_s':2.0,'third_period_s':4.0,'third_delay_s':0.45,'unchanged':g['animations_identical']}
# penetration: teeth front vs lip sheet, rest + each lip morph full weight
nodes={n['name']:n for n in jb['nodes'] if 'mesh' in n}
def prim(n): return jb['meshes'][nodes[n]['mesh']]['primitives'][0]
def pos(n): return acc2(jb,bb,prim(n)['attributes']['POSITION'])
lip=pos('GNM_LIP_UPPER'); teeth=pos('GNM_TEETH_UPPER'); gums=pos('GNM_GUMS_UPPER')
front=np.vstack([teeth[teeth[:,2]>0.052],gums[gums[:,2]>0.052]])
lip_names=jb['meshes'][nodes['GNM_LIP_UPPER']['mesh']]['extras']['targetNames']
poses={'rest':lip}
for k,nm in enumerate(lip_names): poses[nm]=lip+acc2(jb,bb,prim('GNM_LIP_UPPER')['targets'][k]['POSITION'])
pen={}
for nm,L in poses.items():
    d,idx=cKDTree(front[:,:2]).query(L[:,:2])
    m=(d<0.003)&(L[:,1]>teeth[:,1].min()-0.001)&(L[:,1]<gums[:,1].max())
    behind=(front[idx,2]-L[:,2])*1000
    pen[nm]={'lip_verts_in_teeth_footprint':int(m.sum()),
             'lip_behind_teeth_front_verts':int((behind[m]>0.4).sum()),
             'max_behind_mm':float(behind[m].max()) if m.any() else 0.0,
             'lip_ybot_mm':float(L[:,1].min()*1000)}
g['teeth_lip_penetration']=pen
g['teeth_bottom_y_mm']=float(teeth[:,1].min()*1000); g['teeth_front_zmax_mm']=float(teeth[:,2].max()*1000)
skin=acc2(jb,bb,jb['meshes'][0]['primitives'][0]['attributes']['POSITION'])
sf=skin[(skin[:,2]>0.045)&(skin[:,1]>1.505)&(skin[:,1]<1.555)&(np.abs(skin[:,0])<0.045)]
d,idx=cKDTree(sf[:,:2]).query(lip[:,:2]); dz=(lip[:,2]-sf[idx,2])*1000; m=d<0.0025
g['lip_vs_skin']={'median_mm':float(np.median(dz[m])),'p90_mm':float(np.percentile(dz[m],90)),
 'max_mm':float(dz[m].max()),'was_eyes5':'median +0.98 p90 +4.66 max +6.41 (second lip)'}
g['defects']=['mouth interior low-poly tongue/lower-teeth points jagged in extreme closeup AA (pre-existing, not rebuilt)',
 'upper teeth mostly hidden behind roll in AA, tips show FV/OO; lip texture seam line still faintly visible extreme closeup',
 'closed third crease thin dark slit extreme closeup (eyes5, unchanged, eyelids baked per owner)',
 'in-engine check + owner verdict owed']
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/gates.json','w'),indent=1)
print(json.dumps({k:g[k] for k in ['eyelids_all_identical','animations_identical','materials_identical','lip_vs_skin','teeth_lip_penetration','changed']},indent=1))
