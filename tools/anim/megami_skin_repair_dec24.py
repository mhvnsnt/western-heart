"""Megami skin/hierarchy repair (2026-12-24, Muse Fringe).

Measured defects in served final-combine-v2 (afro/tattoos/V25/taller):
- glam_lashes: unskinned scene root, never followed the head (bbox top
  stayed y=1.541 in every clip while the head moved). Reparent under
  Head, bind global preserved (same rigid-follow as Goggles/Hair.001).
- chest.twk (pectoral/breast/torso weights) hung off Spine2, so chest
  weights did not follow the Chest driver. Reparent under Chest.
- left1/right1/back1 (Left2/Right2/Back2 carry the Top outfit's
  collar weights) hung off Head, so the top followed head rotation.
  Reparent under Chest. Bind globals preserved exactly.
- Torso-6 (Full RenderStrandHairGeom, 368k tris) and AngelAfroDomeMat
  were near-zero base colour + metallic, failing the texture gate as
  lost-texture black. Authored flat hair colours (matching AngelAfroMat
  / lash_dark values already in the file), metallic 0.
JSON-only edit; binary chunk untouched. Usage: [model.glb]
"""
import json, struct, sys
import numpy as np
p = sys.argv[1] if len(sys.argv) > 1 else 'roster/parvati/attires/attire1/model-final-combine-v2-cdn.glb'
d = open(p, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
g = json.loads(d[20:20+ln]); rest = d[20+ln:]
names = [n.get('name', '') for n in g['nodes']]; par = {}
for i, n in enumerate(g['nodes']):
    for c in n.get('children', []): par[c] = i
def mat(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    t = np.array(n.get('translation', [0, 0, 0]), float)
    x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    s = np.array(n.get('scale', [1, 1, 1]), float)
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                  [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                  [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M = np.eye(4); M[:3, :3] = R @ np.diag(s); M[:3, 3] = t; return M
glob = {}
def G(i):
    if i not in glob:
        glob[i] = (G(par[i]) @ mat(g['nodes'][i])) if i in par else mat(g['nodes'][i])
    return glob[i]
for i in range(len(names)): G(i)
moves = [('glam_lashes', 'Head'), ('chest.twk', 'Chest'),
         ('left1', 'Chest'), ('right1', 'Chest'), ('back1', 'Chest')]
for nm, newpar in moves:
    i = names.index(nm); np_i = names.index(newpar); old = par.get(i)
    local = np.linalg.inv(glob[np_i]) @ glob[i]
    if old is not None: g['nodes'][old]['children'].remove(i)
    for sc in g.get('scenes', []):
        if i in sc.get('nodes', []): sc['nodes'].remove(i)
    g['nodes'][np_i].setdefault('children', []).append(i)
    node = g['nodes'][i]
    for k in ('translation', 'rotation', 'scale', 'matrix'): node.pop(k, None)
    node['matrix'] = [float(v) for v in local.T.reshape(-1)]
    print(nm, names[old] if old is not None else 'scene-root', '->', newpar, 'bind global preserved')
for m in g['materials']:
    if m.get('name') == 'Torso-6':
        m['pbrMetallicRoughness'] = {'baseColorFactor': [0.02, 0.015, 0.012, 1],
                                     'metallicFactor': 0, 'roughnessFactor': 0.9}
        print('Torso-6 authored flat hair colour, metallic 0')
    if m.get('name') == 'AngelAfroDomeMat':
        m['pbrMetallicRoughness'] = {'baseColorFactor': [0.01, 0.008, 0.006, 1],
                                     'metallicFactor': 0, 'roughnessFactor': 0.9}
        print('AngelAfroDomeMat authored flat afro colour (matches AngelAfroMat)')
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest
open(p, 'wb').write(out); print(p, len(out))
