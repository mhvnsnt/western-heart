# Gates eyes4 vs eyes3: only third-eye assembly + 3 skin junction verts change.
import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/src')
from glb import *
import numpy as np
A='/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/okashii-eyes3.glb'
B='/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/okashii-eyes4.glb'
ja,ba=load(A); jb,bb=load(B)
g={'model_sha256':hashlib.sha256(open(B,'rb').read()).hexdigest(),
   'base_eyes3_sha256':hashlib.sha256(open(A,'rb').read()).hexdigest(),
   'unused':'PR #2147 eyes3 e0c5f092 third-eye seating (bulge/clipping triangles) UNUSED_DO_NOT_USE; bottom eyes/lip/teeth of eyes3 kept perfect'}
changed=[]
for na,nb in zip(ja['nodes'],jb['nodes']):
    if 'mesh' not in na: continue
    pa=ja['meshes'][na['mesh']]['primitives'][0]; pb=jb['meshes'][nb['mesh']]['primitives'][0]
    for attr in pa['attributes']:
        x=acc(ja,ba,pa['attributes'][attr]); y=acc(jb,bb,pb['attributes'][attr])
        if not np.array_equal(x,y):
            d=np.abs(x.astype(float)-y.astype(float))
            changed.append({'part':na['name'],'attr':attr,'verts_changed':int((d.max(1)>0).sum()) if d.ndim>1 else int((d>0).sum()),
                            'maxdiff_mm':float(d.max()*1000) if attr=='POSITION' else float(d.max())})
    for k,(ta,tb) in enumerate(zip(pa.get('targets',[]),pb.get('targets',[]))):
        x=acc(ja,ba,ta['POSITION']) if 'bufferView' in ja['accessors'][ta['POSITION']] else None
        y=acc(jb,bb,tb['POSITION']) if 'bufferView' in jb['accessors'][tb['POSITION']] else None
        if x is not None and not np.array_equal(x,y):
            names=ja['meshes'][na['mesh']].get('extras',{}).get('targetNames',[])
            changed.append({'part':na['name'],'attr':'morph_'+(names[k] if k<len(names) else str(k)),
                            'maxdiff_mm':float(np.abs(x.astype(float)-y.astype(float)).max()*1000)})
g['changed']=changed
g['animations_identical']=ja['animations']==jb['animations'] and all(
    np.array_equal(acc(ja,ba,s['output']),acc(jb,bb,s2['output']))
    for s,s2 in zip(ja['animations'][0]['samplers'],jb['animations'][0]['samplers']))
g['materials_identical']=ja['materials']==jb['materials']
g['timing']={'lower_period_s':2.0,'third_period_s':4.0,'third_delay_s':0.45,'unchanged':g['animations_identical']}
g['measurements']={
 'eye3_center_z_mm':[67.59,66.19],'eye3_recess_center_mm':1.4,'socket_recess_center_mm':1.4,
 'socket_rim_tuck_mm':0.8,'eye_top_rim_tuck_mm':0.8,'lid_lower_band_forward_mm':0.8,
 'closed_lid_center_recess_mm':0.8,'skin_junction_verts':[90524,90535,90640],
 'skin_junction_move':'z-2.0mm y+0.3mm',
 'protrusion_before':'globe center +2.5mm median vs nearest forehead skin, max dz +3.77mm; rim sunk -0.82mm median',
 'defects':['white oval fully exposed, aperture taller than eyes3 (skin no longer covers top band)',
            'faint lid texture smudge above eye in extreme closeup','bottom white edge straight in extreme closeup',
            'closed lid oval edge still visible','in-engine check + owner verdict owed']}
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes4-recess-dec24/gates.json','w'),indent=1)
print(json.dumps(g,indent=1))
