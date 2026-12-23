#!/usr/bin/env python3
"""Kusaregedo 3D bridge build — Muse Cape.

No official/community 3D Kusaregedo model exists (SSV/VI 2D only, checked
2026-12-23). This builds the swap-ready 3D layer from held decoded data:
stance sprite -> alpha-relief textured mesh (front/back shells) -> measured
14-bone skeleton + smooth region weights -> animation clips whose durations
and hit windows come from the real MUGEN .air actions / Clsn boxes.
Final-quality route: owner-approved T-pose -> Tripo/Hunyuan -> UniRig ->
replace kusaregedo-3d.glb, same bone/clip names, zero runtime changes.
"""
import json, math, struct, io, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
ANIM = os.path.join(ROOT, 'game/assets/anim/kusaregedo')
data = json.load(open(os.path.join(ANIM, 'kusaregedo.json')))
sheet = Image.open(os.path.join(ANIM, 'kusaregedo-sheet.png')).convert('RGBA')

# --- stance sprite (action 5 frame 0), measured landmarks in sprite px ---
f0 = data['actions']['5']['frames'][0]
x, y, w, h = f0['rect']; ax, ay = f0['axis']
spr = sheet.crop((x, y, x + w, y + h))
PX = data['px_per_m']  # 80 px/m
# landmarks read off the stance sprite (px, origin top-left)
LM = {  # name: (px, py, parent)
 'hips': (62, 108, None), 'spine': (66, 84, 'hips'), 'chest': (72, 58, 'spine'),
 'head': (92, 34, 'chest'), 'jaw': (94, 52, 'head'), 'tongue': (92, 56, 'jaw'),
 'armR_upper': (34, 52, 'chest'), 'armR_fore': (30, 82, 'armR_upper'),
 'bone_blade': (44, 100, 'armR_fore'),
 'armL_upper': (96, 92, 'chest'), 'armL_fore': (112, 116, 'armL_upper'),
 'legR': (28, 122, 'hips'), 'legL': (84, 128, 'hips'),
}
BONES = list(LM)
def to_m(px, py): return ((px - ax) / PX, (ay - py) / PX, 0.0)

# --- relief mesh: grid step 2px, z from blurred alpha (volume), 2 shells ---
STEP = 2
alpha = np.asarray(spr.split()[3], dtype=np.float32) / 255.0
blur = np.asarray(spr.split()[3].filter(ImageFilter.GaussianBlur(9)), dtype=np.float32) / 255.0
verts, uvs, joints, weights, idx = [], [], [], [], []
grid = {}
for shell, zsign in enumerate((1, -1)):
    for gy in range(0, h, STEP):
        for gx in range(0, w, STEP):
            if alpha[gy, gx] < 0.35: continue
            depth = 0.16 * float(blur[gy, gx]) ** 0.7
            mx, my, _ = to_m(gx, gy)
            grid[(shell, gx, gy)] = len(verts)
            verts.append((mx, my, zsign * depth))
            uvs.append((gx / w, gy / h))
            # smooth weights: inverse-distance to bone segment points, top-4
            d = []
            for bi, b in enumerate(BONES):
                bx, by, _ = LM[b]
                d.append((math.hypot(gx - bx, gy - by), bi))
            d.sort()
            top = d[:4]
            ww = np.array([1.0 / (dd + 3.0) ** 4 for dd, _ in top]); ww /= ww.sum()
            joints.append([bi for _, bi in top]); weights.append(ww.tolist())
    for gy in range(0, h - STEP, STEP):
        for gx in range(0, w - STEP, STEP):
            q = [grid.get((shell, gx + dx, gy + dy)) for dx, dy in
                 ((0, 0), (STEP, 0), (0, STEP), (STEP, STEP))]
            if None in q: continue
            if shell == 0: idx += [q[0], q[2], q[1], q[1], q[2], q[3]]
            else: idx += [q[0], q[1], q[2], q[1], q[3], q[2]]
verts = np.array(verts, np.float32); uvs = np.array(uvs, np.float32)
joints = np.array(joints, np.uint8); weights = np.array(weights, np.float32)
idx = np.array(idx, np.uint32)
# normals: +z front / -z back (relief shells, texture carries detail)
normals = np.zeros_like(verts); normals[:, 2] = np.where(np.arange(len(verts)) < len(verts)//2, 1, -1)

# --- clips: duration + hit window from real actions; poses keyframed ---
def act_meta(aid):
    a = data['actions'][str(aid)]; t = 0; hit = None
    for fr in a['frames']:
        if fr.get('clsn1') and hit is None: hit = t / 60.0
        t += max(fr['ticks'], 0)
    return t / 60.0, hit
# bone -> list of (t01, euler XYZ deg, translation m) ; authored to action beats
CLIPS = {
 'stance': (5, {'chest': [(0,(4,0,0),None),(.5,(7,0,2),None),(1,(4,0,0),None)],
                'head': [(0,(0,0,0),None),(.5,(3,-6,0),None),(1,(0,0,0),None)],
                'jaw': [(0,(6,0,0),None),(.5,(14,0,0),None),(1,(6,0,0),None)]}),
 'walk': (12, {'hips': [(0,(0,0,3),(0,0,0)),(.5,(0,0,-3),(0.35,0.02,0)),(1,(0,0,3),(0.7,0,0))],
               'armL_upper': [(0,(-18,0,0),None),(.5,(18,0,0),None),(1,(-18,0,0),None)],
               'armR_upper': [(0,(18,0,0),None),(.5,(-18,0,0),None),(1,(18,0,0),None)]}),
 'ground_slap': (200, {'armR_upper': [(0,(0,0,0),None),(.35,(-70,0,-30),None),(.55,(55,0,20),None),(1,(0,0,0),None)],
                       'chest': [(0,(0,0,0),None),(.55,(26,0,0),None),(1,(0,0,0),None)]}),
 'bone_slash': (240, {'armR_upper': [(0,(0,0,0),None),(.3,(-40,50,0),None),(.5,(30,-70,0),None),(1,(0,0,0),None)],
                      'bone_blade': [(0,(0,0,0),None),(.5,(0,0,-40),None),(1,(0,0,0),None)],
                      'hips': [(0,(0,0,0),None),(.5,(0,-28,0),(0.25,0,0)),(1,(0,0,0),None)]}),
 'tongue_lash': (460, {'jaw': [(0,(0,0,0),None),(.3,(34,0,0),None),(.8,(34,0,0),None),(1,(0,0,0),None)],
                       'tongue': [(0,(0,0,0),(0,0,0)),(.35,(0,0,0),(0.55,-0.1,0)),(.8,(0,0,0),(0.55,-0.1,0)),(1,(0,0,0),(0,0,0))],
                       'head': [(0,(0,0,0),None),(.35,(16,0,0),None),(1,(0,0,0),None)]}),
 'heretic_brand': (1100, {'armR_upper': [(0,(0,0,0),None),(.25,(-80,0,0),None),(.45,(20,0,0),(0.4,0,0)),(1,(0,0,0),None)],
                          'jaw': [(0,(0,0,0),None),(.45,(40,0,0),None),(1,(0,0,0),None)]}),
 'vomit': (1200, {'chest': [(0,(0,0,0),None),(.3,(-12,0,0),None),(.5,(38,0,0),None),(1,(0,0,0),None)],
                  'jaw': [(0,(0,0,0),None),(.5,(45,0,0),None),(1,(0,0,0),None)]}),
 'flying_head': (3100, {'head': [(0,(0,0,0),(0,0,0)),(.3,(0,0,0),(0.9,0.25,0)),(.6,(0,360,0),(1.4,0.1,0)),(1,(0,720,0),(0,0,0))],
                        'jaw': [(0,(20,0,0),None),(.6,(45,0,0),None),(1,(20,0,0),None)]}),
 'throw': (800, {'armL_upper': [(0,(0,0,0),None),(.4,(-90,0,0),None),(.7,(40,0,0),None),(1,(0,0,0),None)],
                 'armR_upper': [(0,(0,0,0),None),(.4,(-90,0,0),None),(.7,(40,0,0),None),(1,(0,0,0),None)]}),
 'crouch': (5, {'hips': [(0,(0,0,0),(0,0,0)),(.5,(0,0,0),(0,-0.35,0)),(1,(0,0,0),(0,0,0))],
                'chest': [(0,(0,0,0),None),(.5,(30,0,0),None),(1,(0,0,0),None)]}),
}
def quat(e):
    x, y, z = [math.radians(v) / 2 for v in e]
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return [sx*cy*cz+cx*sy*sz, cx*sy*cz-sx*cy*sz, cx*cy*sz+sx*sy*cz, cx*cy*cz-sx*sy*sz]

# --- write GLB ---
buf = bytearray(); views = []; accs = []
def add(arr, typ, comp, normalized=False):
    global buf
    raw = arr.tobytes()
    while len(buf) % 4: buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(raw)})
    buf += raw
    a = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(arr), 'type': typ}
    if normalized: a['normalized'] = True
    if typ in ('VEC3', 'SCALAR') and comp == 5126:
        a['min'] = arr.min(axis=0).tolist() if arr.ndim > 1 else [float(arr.min())]
        a['max'] = arr.max(axis=0).tolist() if arr.ndim > 1 else [float(arr.max())]
    accs.append(a); return len(accs) - 1
pos = add(verts, 'VEC3', 5126); nor = add(normals, 'VEC3', 5126)
uv = add(uvs, 'VEC2', 5126); jnt = add(joints, 'VEC4', 5121)
wgt = add(weights, 'VEC4', 5126); ind = add(idx, 'SCALAR', 5125)
# texture: stance sprite png
tb = io.BytesIO(); spr.save(tb, 'PNG'); tb = tb.getvalue()
while len(buf) % 4: buf.append(0)
views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(tb)}); buf += tb
img_view = len(views) - 1
# inverse bind matrices (translation only, rest pose axis-aligned)
ibm = []
for b in BONES:
    px, py, _ = LM[b]; mx, my, _ = to_m(px, py)
    m = [1,0,0,0, 0,1,0,0, 0,0,1,0, -mx,-my,0,1]; ibm += m
ibm_acc = add(np.array(ibm, np.float32).reshape(-1, 16), 'MAT4', 5126)
nodes = [{'name': 'kusaregedo', 'mesh': 0, 'skin': 0}]
bone_node = {}
for b in BONES:
    px, py, parent = LM[b]; mx, my, _ = to_m(px, py)
    if parent:
        qx, qy, _ = LM[parent]; pmx, pmy, _ = to_m(qx, qy); tr = [mx - pmx, my - pmy, 0]
    else: tr = [mx, my, 0]
    bone_node[b] = len(nodes); nodes.append({'name': b, 'translation': tr, 'children': []})
for b in BONES:
    p = LM[b][2]
    if p: nodes[bone_node[p]]['children'].append(bone_node[b])
animations = []; manifest_clips = {}
for cname, (aid, tracks) in CLIPS.items():
    dur, hit = act_meta(aid); dur = max(dur, 0.2)
    samplers, channels = [], []
    for bone, keys in tracks.items():
        times = np.array([k[0] * dur for k in keys], np.float32)
        rots = np.array([quat(k[1]) for k in keys], np.float32)
        samplers.append({'input': add(times, 'SCALAR', 5126), 'output': add(rots, 'VEC4', 5126), 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers) - 1, 'target': {'node': bone_node[bone], 'path': 'rotation'}})
        if any(k[2] for k in keys):
            base = np.array(nodes[bone_node[bone]]['translation'], np.float32)
            trs = np.array([base + np.array(k[2] or (0, 0, 0), np.float32) for k in keys], np.float32)
            samplers.append({'input': add(times, 'SCALAR', 5126), 'output': add(trs, 'VEC3', 5126), 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': bone_node[bone], 'path': 'translation'}})
    animations.append({'name': cname, 'samplers': samplers, 'channels': channels})
    manifest_clips[cname] = {'action': aid, 'duration_s': round(dur, 3),
                             'hit_start_s': None if hit is None else round(hit, 3)}
gltf = {'asset': {'version': '2.0', 'generator': 'kusaregedo_3d_build.py — Muse Cape'},
 'scene': 0, 'scenes': [{'nodes': [0, bone_node['hips']]}],
 'nodes': nodes,
 'meshes': [{'name': 'kusaregedo-relief', 'primitives': [{'attributes':
   {'POSITION': pos, 'NORMAL': nor, 'TEXCOORD_0': uv, 'JOINTS_0': jnt, 'WEIGHTS_0': wgt},
   'indices': ind, 'material': 0}]}],
 'materials': [{'name': 'kusaregedo-sprite', 'pbrMetallicRoughness':
   {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 0.9},
   'alphaMode': 'MASK', 'alphaCutoff': 0.35, 'doubleSided': True}],
 'textures': [{'source': 0}], 'images': [{'bufferView': img_view, 'mimeType': 'image/png'}],
 'skins': [{'joints': [bone_node[b] for b in BONES], 'inverseBindMatrices': ibm_acc,
            'skeleton': bone_node['hips']}],
 'animations': animations, 'accessors': accs, 'bufferViews': views,
 'buffers': [{'byteLength': len(buf)}]}
js = json.dumps(gltf).encode()
while len(js) % 4: js += b' '
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf))
glb += struct.pack('<II', len(js), 0x4E4F534A) + js
glb += struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
out = os.path.join(ANIM, 'kusaregedo-3d.glb'); open(out, 'wb').write(glb)
manifest = {'model': 'kusaregedo-3d.glb', 'kind': 'sprite-relief bridge (swap-ready)',
 'verts': int(len(verts)), 'tris': int(len(idx) // 3), 'bones': BONES,
 'clips': manifest_clips,
 'action_to_clip': {'5': 'stance', '12': 'walk', '200': 'ground_slap', '240': 'bone_slash',
   '460': 'tongue_lash', '800': 'throw', '1100': 'heretic_brand', '1200': 'vomit',
   '3100': 'flying_head'},
 'forms': {'burger-speed-demon': {'scale': 0.82, 'tempo': 1.25},
           'burger-the-mouth': {'scale': 1.0, 'tempo': 0.91},
           'burger-demon': {'scale': 1.22, 'tempo': 1.0}},
 'final_route': 'owner T-pose -> Tripo/Hunyuan -> UniRig -> same bones/clips'}
json.dump(manifest, open(os.path.join(ANIM, 'kusaregedo-3d.json'), 'w'), indent=1)
print(json.dumps(manifest, indent=1)); print('glb bytes', len(glb))
