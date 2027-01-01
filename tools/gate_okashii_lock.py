#!/usr/bin/env python3
"""Okashii Gyoza baked-in lock gate (owner Dec 24, 2026). Muse Fringe.
Fails if the shipped model/wiring regresses from roster/okashii-gyoza/LOCK.json.
Usage: python3 tools/gate_okashii_lock.py [repo_root]"""
import json, struct, hashlib, sys, os
import numpy as np
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCK = json.load(open(os.path.join(ROOT, 'roster/okashii-gyoza/LOCK.json')))
DT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5122: np.int16, 5120: np.int8}
N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def load(p):
    d = open(p, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20+ln]); off = 20+ln; b = b''
    if off < len(d):
        bl = struct.unpack('<I', d[off:off+4])[0]; b = d[off+8:off+8+bl]
    return j, b, d
def acc(j, b, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    dt = DT[a['componentType']]; n = N[a['type']]
    stride = bv.get('byteStride', np.dtype(dt).itemsize*n)
    base = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    raw = np.frombuffer(b, dtype=np.uint8, count=stride*a['count'], offset=base).reshape(a['count'], stride)
    out = raw[:, :np.dtype(dt).itemsize*n].copy().view(dt).reshape(a['count'], n)
    if a.get('normalized'):
        mx = {np.uint8: 255, np.uint16: 65535, np.int8: 127, np.int16: 32767}[dt]
        out = out.astype(np.float32)/mx
    return out
fails = []
def check(name, cond, detail=''):
    print(('PASS' if cond else 'FAIL'), name, detail)
    if not cond: fails.append(name)
mpath = os.path.join(ROOT, LOCK['model']['path'])
j, b, raw = load(mpath)
check('model sha256', hashlib.sha256(raw).hexdigest() == LOCK['model']['sha256'])
check('model bytes', len(raw) == LOCK['model']['bytes'], str(len(raw)))
prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']
pos = acc(j, b, at['POSITION']).astype(np.float64); uv = acc(j, b, at['TEXCOORD_0'])
joints = acc(j, b, at['JOINTS_0']).astype(int); weights = acc(j, b, at['WEIGHTS_0']).astype(np.float64)
tri = acc(j, b, prim['indices']).reshape(-1, 3).astype(int)
check('verts/tris', len(pos) == LOCK['model']['verts'] and len(tri) == LOCK['model']['tris'], f"{len(pos)}/{len(tri)}")
check('attrs', sorted(at) == sorted(LOCK['model']['attrs']))
check('uv 0..1', float(uv.min()) >= 0 and float(uv.max()) <= 1, f"{uv.min()}..{uv.max()}")
check('weights sum 1', abs(weights.sum(1).min()-1) < 1e-4 and abs(weights.sum(1).max()-1) < 1e-4)
names = [j['nodes'][n]['name'] for n in j['skins'][0]['joints']]
check('53 joints exact order', names == LOCK['skeleton']['names'], str(len(names)))
fing = [n for n in names if any(x in n for x in ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'])]
check('30 finger joints', fing == LOCK['skeleton']['finger_joints'])
mass = np.zeros(len(names))
for s in range(4): np.add.at(mass, joints[:, s], weights[:, s])
for n in fing:
    check('finger weight mass ' + n, mass[names.index(n)]/len(pos)*100 > 0.005,
          f"{mass[names.index(n)]/len(pos)*100:.3f}%")
# welded manifold
k = np.round(pos/1e-5).astype(np.int64); _, inv = np.unique(k, axis=0, return_inverse=True)
wt = inv[tri]; e = np.vstack([wt[:, [0, 1]], wt[:, [1, 2]], wt[:, [2, 0]]]); es = np.sort(e, axis=1)
_, cnt = np.unique(es[:, 0].astype(np.int64)*1000000+es[:, 1], return_counts=True)
check('welded boundary 0', int(np.sum(cnt == 1)) == 0, str(int(np.sum(cnt == 1))))
check('welded nonmanifold 0', int(np.sum(cnt > 2)) == 0, str(int(np.sum(cnt > 2))))
# PBR images
for i, im in enumerate(j['images']):
    bv = j['bufferViews'][im['bufferView']]
    rawim = b[bv.get('byteOffset', 0):bv.get('byteOffset', 0)+bv['byteLength']]
    check('image ' + LOCK['images'][i]['name'],
          hashlib.sha256(rawim).hexdigest() == LOCK['images'][i]['sha256'])
tex = j['textures']; mat = j['materials'][0]
check('baseColor->Color image', tex[mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] == 0)
check('metallicRoughness->ORM image', tex[mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index']]['source'] == 1)
check('normal->NormalGL image', tex[mat['normalTexture']['index']]['source'] == 2)
check('no texture transform', 'KHR_texture_transform' not in json.dumps(mat))
# wiring strings (select / default clean / Feng / collision bones)
def grep(path, needle):
    p = os.path.join(ROOT, path)
    return os.path.exists(p) and needle in open(p, errors='ignore').read()
check('select roster entry', grep('game/js/roster-full.js', "id: 'okashii-gyoza'"))
check('tintStrength 0 (true Tripo colours)', grep('game/js/roster-full.js', "model: 'okashii-gyoza', tintStrength: 0"))
check('single clean attire default', grep('game/js/attires.js', "ATTIRE 1 · THIRD-EYE MONK (TRIPO)"))
check('model url', grep('game/js/assets.js', "'okashii-gyoza': '../roster/okashii-gyoza/attires/attire1/model-rigged.glb'"))
check('feng bank map', grep('game/js/fighter.js', "'okashii-gyoza': 't7_fen'"))
check('hurt segments present', grep('game/js/hitbox.js', 'HURT_SEGMENTS'))
for bone in ['Spine1', 'Spine2', 'LeftHand', 'RightHand', 'LeftToeBase', 'RightToeBase']:
    check('collision bone in rig ' + bone, bone in names)
# clips: 19 t7_fen, 21 bones, finger channels honestly absent until source bank carries them
clipdir = os.path.join(ROOT, 'game/assets/anim/t3/t7_fen')
if os.path.isdir(clipdir):
    for fn, meta in LOCK['clips']['files'].items():
        p = os.path.join(clipdir, fn)
        check('clip ' + fn, os.path.exists(p) and hashlib.sha256(open(p, 'rb').read()).hexdigest() == meta['sha256'])
print('RESULT', 'ALL PASS' if not fails else f'{len(fails)} FAIL: {fails}')
sys.exit(1 if fails else 0)
