# Eyes7 gates: eyelids/blink baked identical; mouth stretch/aperture/teeth clearance.
# Signed: Muse Fringe
import sys, json, hashlib
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/src')
from acc2 import *
import numpy as np
A = '/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/okashii-eyes6.glb'
B = '/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/okashii-eyes7.glb'
ja, ba = load(A); jb, bb = load(B)
g = {'model_sha256': hashlib.sha256(open(B,'rb').read()).hexdigest(),
 'base_eyes6_sha256': hashlib.sha256(open(A,'rb').read()).hexdigest(),
 'unused': 'PR #2151 eyes6 80c57220 mouth slab/teeth seating UNUSED_DO_NOT_USE (eyelids/blink kept baked)'}
EYES = ('GNM_EYE_L','GNM_EYE_R','GNM_LID_L','GNM_LID_R','GNM_SOCKET_L','GNM_SOCKET_R','GNM_EYE_3','GNM_SOCKET_3','GNM_LID_3')
na = {n['name']: n for n in ja['nodes'] if 'mesh' in n}
nb = {n['name']: n for n in jb['nodes'] if 'mesh' in n}
baked = {}
for name in EYES:
    pa = ja['meshes'][na[name]['mesh']]['primitives'][0]
    pb = jb['meshes'][nb[name]['mesh']]['primitives'][0]
    for attr in pa['attributes']:
        baked[name+'_'+attr] = bool(np.array_equal(acc2(ja,ba,pa['attributes'][attr]), acc2(jb,bb,pb['attributes'][attr])))
    tn = ja['meshes'][na[name]['mesh']].get('extras',{}).get('targetNames',[])
    for k, nm in enumerate(tn):
        baked[name+'_morph_'+nm] = bool(np.array_equal(
            acc2(ja,ba,pa['targets'][k]['POSITION']), acc2(jb,bb,pb['targets'][k]['POSITION'])))
# skin blink morphs identical
pa = ja['meshes'][0]['primitives'][0]; pb = jb['meshes'][0]['primitives'][0]
names = ja['meshes'][0]['extras']['targetNames']
for nm in ('blink_L','blink_R','blink_3'):
    k = names.index(nm)
    baked['skin_morph_'+nm] = bool(np.array_equal(acc2(ja,ba,pa['targets'][k]['POSITION']),
                                                  acc2(jb,bb,pb['targets'][k]['POSITION'])))
g['eyelids_baked_identical'] = baked
g['eyelids_all_identical'] = all(baked.values())
g['materials_identical'] = ja['materials'] == jb['materials']
g['timing'] = {'lower_period_s': 2.0, 'third_period_s': 4.0, 'third_delay_s': 0.45,
               'note': 'animation times unchanged; lip roll weights now follow skin weights (19 morphs)'}
rep = json.load(open('/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/build_report.json'))
g['aperture_snap'] = rep['aperture_snap']
g['morph_stretch'] = {k.replace('morph_',''): {'before_p99': v['stretch_before']['p99'],
    'after_p99': v['stretch_after']['p99'], 'before_max': v['stretch_before']['max'],
    'after_max': v['stretch_after']['max'], 'aperture_sep_posed_mm': v['aperture_sep_mm_posed']}
    for k, v in rep.items() if k.startswith('morph_')}
g['roll'] = rep['roll']
# teeth clearance vs lip line (rest): front z and tip y vs upper line
def pos(j, b, name):
    n = {x['name']: x for x in j['nodes'] if 'mesh' in x}[name]
    return acc2(j, b, j['meshes'][n['mesh']]['primitives'][0]['attributes']['POSITION'])
teeth = pos(jb, bb, 'GNM_TEETH_UPPER'); roll = pos(jb, bb, 'GNM_LIP_ROLL')
g['teeth_clearance'] = {
 'teeth_front_z_mm': float(teeth[:,2].max()*1000),
 'upper_lip_line_z_mm': 70.2,
 'clearance_mm': float(70.2 - teeth[:,2].max()*1000),
 'teeth_tip_y_mm': float(teeth[:,1].min()*1000),
 'upper_lip_line_y_mm': 1530.9,
 'roll_verts': int(len(roll))}
g['defects'] = [
 'AA/OH extreme closeup: one front incisor still reads as a white blob above the dark aperture (roll/skin separation residual); rest/MM/OO/FV teeth row clean, no clip through lip surface',
 'lower inner-lip/gum strip still visible as pink band in extreme closeup; tongue/sock darkened and recessed, not rebuilt',
 'mouth interior low-poly tongue/lower-teeth points jagged in extreme closeup (pre-existing donor topology)',
 'closed third crease thin dark slit extreme closeup (eyelids baked per owner, unchanged)',
 'in-engine check + owner verdict owed']
json.dump(g, open('/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/gates.json','w'), indent=1)
print(json.dumps({k: g[k] for k in ['eyelids_all_identical','materials_identical','aperture_snap','teeth_clearance']}, indent=1))
print('AA stretch', g['morph_stretch']['AA'])
