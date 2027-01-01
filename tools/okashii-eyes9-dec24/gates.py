# Eyes9 gates vs eyes8/eyes7. Signed: Muse Fringe
import sys, json, hashlib
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/src')
from glb import *
import numpy as np
P = {'eyes7': '/home/hatch/workspace/wh-okashii-eyes7-mouth-dec24/okashii-eyes7.glb',
     'eyes8': '/home/hatch/workspace/wh-okashii-eyes8-mouth-dec24/okashii-eyes8.glb',
     'eyes9': '/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/okashii-eyes9.glb'}
G = {k: load(v) for k, v in P.items()}
def prims(j):
    out = {}
    for n in j['nodes']:
        if 'mesh' in n: out[n['name']] = j['meshes'][n['mesh']]['primitives'][0]
    return out
PR = {k: prims(j) for k, (j, b) in G.items()}
def arr(tag, name, kind, key):
    j, b = G[tag]; p = PR[tag][name]
    ai = p['attributes'][key] if kind == 'attr' else p['targets'][kind][key]
    a = j['accessors'][ai]
    if 'bufferView' in a and 'sparse' not in a: return acc(j, b, ai)
    out = acc(j, b, ai).astype(np.float64) if 'bufferView' in a else np.zeros((a['count'], 3))
    if 'sparse' in a:
        sp = a['sparse']
        idx = np.frombuffer(b[j['bufferViews'][sp['indices']['bufferView']].get('byteOffset', 0):
            j['bufferViews'][sp['indices']['bufferView']].get('byteOffset', 0) + sp['count'] * 4], dtype=np.uint32)
        vals = np.frombuffer(b[j['bufferViews'][sp['values']['bufferView']].get('byteOffset', 0):
            j['bufferViews'][sp['values']['bufferView']].get('byteOffset', 0) + sp['count'] * 12], dtype=np.float32).reshape(-1, 3)
        out[idx] = vals
    return out
def same(a, b): return a.shape == b.shape and bool(np.array_equal(a, b))
g = {}
# bottom lids/eyes/sockets identical eyes8->eyes9
for nm in ['GNM_LID_L', 'GNM_LID_R', 'GNM_EYE_L', 'GNM_EYE_R', 'GNM_SOCKET_L', 'GNM_SOCKET_R', 'GNM_EYE_3', 'GNM_SOCKET_3']:
    ok = True
    for key in PR['eyes8'][nm]['attributes']:
        ok &= same(arr('eyes8', nm, 'attr', key), arr('eyes9', nm, 'attr', key))
    for ti, tg in enumerate(PR['eyes8'][nm].get('targets', [])):
        for key in tg: ok &= same(arr('eyes8', nm, ti, key), arr('eyes9', nm, ti, key))
    g[nm + '_identical_eyes8'] = bool(ok)
# mouth parts identical
for nm in ['GNM_LIP_ROLL', 'GNM_TEETH_UPPER', 'GNM_TEETH_LOWER', 'GNM_GUMS_UPPER', 'GNM_GUMS_LOWER',
           'GNM_TONGUE', 'GNM_MOUTH_SOCK', 'GNM_SOFT_PALATE', 'GNM_UVULA', 'GNM_PHARYNX']:
    ok = True
    for key in PR['eyes8'][nm]['attributes']:
        ok &= same(arr('eyes8', nm, 'attr', key), arr('eyes9', nm, 'attr', key))
    for ti, tg in enumerate(PR['eyes8'][nm].get('targets', [])):
        for key in tg: ok &= same(arr('eyes8', nm, ti, key), arr('eyes9', nm, ti, key))
    g[nm + '_identical_eyes8'] = bool(ok)
# skin: attrs identical, morphs identical except blink_3 (idx2) == eyes7
g['skin_attrs_identical'] = all(same(arr('eyes8', 'OkashiiGyoza', 'attr', k), arr('eyes9', 'OkashiiGyoza', 'attr', k))
                                for k in PR['eyes8']['OkashiiGyoza']['attributes'])
g['skin_morphs_except_blink3_identical'] = all(
    same(arr('eyes8', 'OkashiiGyoza', ti, 'POSITION'), arr('eyes9', 'OkashiiGyoza', ti, 'POSITION'))
    for ti in range(len(PR['eyes8']['OkashiiGyoza']['targets'])) if ti != 2)
d9 = arr('eyes9', 'OkashiiGyoza', 2, 'POSITION').astype(float)
d7 = arr('eyes7', 'OkashiiGyoza', 2, 'POSITION').astype(float)
g['skin_blink3_max_abs_diff_vs_eyes7_mm'] = float(np.abs(d9 - d7).max() * 1000)
# lid3: position/delta/joints/weights identical, uv changed, normal morph added
for key in ['POSITION', 'NORMAL', 'JOINTS_0', 'WEIGHTS_0']:
    g['lid3_' + key + '_identical'] = same(arr('eyes8', 'GNM_LID_3', 'attr', key), arr('eyes9', 'GNM_LID_3', 'attr', key))
g['lid3_blink_position_delta_identical'] = same(arr('eyes8', 'GNM_LID_3', 0, 'POSITION'), arr('eyes9', 'GNM_LID_3', 0, 'POSITION'))
g['lid3_uv_changed'] = not same(arr('eyes8', 'GNM_LID_3', 'attr', 'TEXCOORD_0'), arr('eyes9', 'GNM_LID_3', 'attr', 'TEXCOORD_0'))
g['lid3_normal_morph_present'] = 'NORMAL' in PR['eyes9']['GNM_LID_3']['targets'][0]
# materials + animations identical
g['materials_identical'] = G['eyes8'][0]['materials'] == G['eyes9'][0]['materials']
g['animations_identical'] = G['eyes8'][0]['animations'] == G['eyes9'][0]['animations']
# mouth cavity measurements (side depth)
sock = arr('eyes9', 'GNM_MOUTH_SOCK', 'attr', 'POSITION').astype(float)
teeth = arr('eyes9', 'GNM_TEETH_UPPER', 'attr', 'POSITION').astype(float)
roll = arr('eyes9', 'GNM_LIP_ROLL', 'attr', 'POSITION').astype(float)
g['mouth_sock_front_z_mm'] = float(sock[:, 2].max() * 1000)
g['mouth_sock_back_z_mm'] = float(sock[:, 2].min() * 1000)
g['lip_front_z_mm'] = float(roll[:, 2].max() * 1000)
g['cavity_depth_lip_to_sock_front_mm'] = float((roll[:, 2].max() - sock[:, 2].max()) * 1000)
g['upper_teeth_front_z_mm'] = float(teeth[:, 2].max() * 1000)
g['model_sha256'] = hashlib.sha256(open(P['eyes9'], 'rb').read()).hexdigest()
print(json.dumps(g, indent=1))
json.dump(g, open('/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/gates.json', 'w'), indent=1)
assert all(v for k, v in g.items() if isinstance(v, bool)), 'GATE FAIL'
print('ALL BOOL GATES PASS')
