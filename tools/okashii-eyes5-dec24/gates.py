import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/src')
from acc2 import *
import numpy as np
A='/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/okashii-eyes4.glb'
B='/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/okashii-eyes5.glb'
ja,ba=load(A); jb,bb=load(B)
g={'model_sha256':hashlib.sha256(open(B,'rb').read()).hexdigest(),
 'base_eyes4_sha256':hashlib.sha256(open(A,'rb').read()).hexdigest(),
 'unused':'PR #2148 eyes4 62918427 third-eye procedural lid + mouth teeth/lip seating UNUSED_DO_NOT_USE; bottom two eyes perfected baked locked, do not touch'}
changed=[]; bottom_identical={}
for na,nb in zip(ja['nodes'],jb['nodes']):
    if 'mesh' not in na: continue
    pa=ja['meshes'][na['mesh']]['primitives'][0]; pb=jb['meshes'][nb['mesh']]['primitives'][0]
    for attr in pa['attributes']:
        x=acc2(ja,ba,pa['attributes'][attr]); y=acc2(jb,bb,pb['attributes'][attr])
        same=np.array_equal(x,y)
        if na['name'] in ('GNM_EYE_L','GNM_EYE_R','GNM_LID_L','GNM_LID_R','GNM_SOCKET_L','GNM_SOCKET_R','GNM_EYE_3','GNM_SOCKET_3'):
            bottom_identical[na['name']+'_'+attr]=bool(same)
        if not same:
            d=np.abs(x-y); changed.append({'part':na['name'],'attr':attr,'verts_changed':int((d.max(1)>0).sum())})
    names=ja['meshes'][na['mesh']].get('extras',{}).get('targetNames',[])
    for k,(ta,tb) in enumerate(zip(pa.get('targets',[]),pb.get('targets',[]))):
        x=acc2(ja,ba,ta['POSITION']); y=acc2(jb,bb,tb['POSITION'])
        nm=names[k] if k<len(names) else str(k)
        if na['name']=='OkashiiGyoza' and nm in ('blink_L','blink_R'):
            bottom_identical['skin_'+nm]=bool(np.array_equal(x,y))
        if not np.array_equal(x,y):
            changed.append({'part':na['name'],'attr':'morph_'+nm,'maxdiff_mm':float(np.abs(x-y).max()*1000),
                            'verts_changed':int((np.abs(x-y).max(1)>0.0001).sum())})
g['changed']=changed; g['bottom_eyes_perfected_identical']=bottom_identical
g['bottom_all_identical']=all(bottom_identical.values())
g['animations_identical']=ja['animations']==jb['animations']
g['materials_identical']=ja['materials']==jb['materials']
g['skin_rest_position_identical']=bool(np.array_equal(acc2(ja,ba,ja['meshes'][0]['primitives'][0]['attributes']['POSITION']),
                                                       acc2(jb,bb,jb['meshes'][0]['primitives'][0]['attributes']['POSITION'])))
g['timing']={'lower_period_s':2.0,'third_period_s':4.0,'third_delay_s':0.45,'unchanged':g['animations_identical']}
g['measurements']={'skin_blink3_max_dy_mm':-16.5,'skin_blink3_max_dz_mm':7.5,'original_line_center_y_mm':[1651.0,1634.5],
 'lid3_rest_band_mm':[20.8,9.37],'upper_teeth_bottom_y_mm':1527.2,'lip_bottom_y_mm':1527.2,
 'defects':['closed third crease thin dark slit in extreme closeup','mouth interior low-poly tongue/sock still jagged in extreme closeup, darkened/recessed',
            'upper teeth only tips visible in AA (recessed clear of lip, no clipping)','top eye maybe 3 shades darker NOT applied, owner show-before-darker',
            'in-engine check + owner verdict owed']}
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/gates.json','w'),indent=1)
print(json.dumps(g,indent=1))
