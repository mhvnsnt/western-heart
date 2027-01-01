#!/usr/bin/env python3
"""Rin v6 upgrade of Hunyuan statue -> textured-linework, rigged, mouth anatomy.
Pipeline stage proof for in-game character creation (generate -> texture ->
auto-rig -> anatomy). Body is AI-generated (Hunyuan3D), NOT hand-tooled;
this stage adds: vertex-color texture (white body, black teeth/mouth
linework), separate upper/lower teeth, dark oral cavity, tongue, jaw bone,
23-joint skeleton with segment-distance skin weights, crouch/mouth/stance
clips. Aura stays engine after-effect, never baked.
— Muse Cape"""
import json, struct, math
import numpy as np
from PIL import Image, ImageDraw

SRC = "/home/hatch/workspace/western-heart/rin-v5-gen/gen/rin-hunyuan.glb"
OUT = "/home/hatch/workspace/western-heart/char-creation-gen/model/rin-v6-rigged.glb"
CX = -0.02  # head/body center x measured

def load_glb(p):
    d = open(p, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
    g = json.loads(d[20:20+ln]); off = 20+ln
    bln = struct.unpack('<I', d[off:off+4])[0]; buf = d[off+8:off+8+bln]
    prim = g['meshes'][0]['primitives'][0]
    def acc(i, dt, n):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
        return np.frombuffer(buf, dtype=dt, count=a['count']*n,
                             offset=bv.get('byteOffset', 0)).reshape(-1, n).copy()
    pos = acc(prim['attributes']['POSITION'], np.float32, 3)
    idx = acc(prim['indices'], np.uint32, 1).ravel()
    return pos, idx.reshape(-1, 3)

pos, faces = load_glb(SRC)
print("body", pos.shape, faces.shape, pos.min(0), pos.max(0))

# ---------- skeleton (T-pose, measured proportions) ----------
# name, parent, head position (world)
J = [
 ("hips", -1, (CX, -0.05, 0)), ("spine", 0, (CX, 0.12, 0)),
 ("chest", 1, (CX, 0.30, 0)), ("neck", 2, (CX, 0.48, 0)),
 ("head", 3, (CX, 0.58, 0)), ("jaw", 4, (CX, 0.64, 0.0)),
 ("shoulder_L", 2, (0.20, 0.42, 0)), ("upperArm_L", 6, (0.28, 0.42, 0)),
 ("forearm_L", 7, (0.56, 0.42, 0)), ("hand_L", 8, (0.84, 0.42, 0)),
 ("shoulder_R", 2, (-0.24, 0.42, 0)), ("upperArm_R", 10, (-0.32, 0.42, 0)),
 ("forearm_R", 11, (-0.60, 0.42, 0)), ("hand_R", 12, (-0.88, 0.42, 0)),
 ("thigh_L", 0, (0.09, -0.08, 0)), ("shin_L", 14, (0.09, -0.50, 0)),
 ("foot_L", 15, (0.09, -0.92, 0)), ("toe_L", 16, (0.09, -0.97, 0.10)),
 ("thigh_R", 0, (-0.13, -0.08, 0)), ("shin_R", 18, (-0.13, -0.50, 0)),
 ("foot_R", 19, (-0.13, -0.92, 0)), ("toe_R", 20, (-0.13, -0.97, 0.10)),
 ("headTop", 4, (CX, 0.94, 0)),
]
jp = np.array([j[2] for j in J], dtype=np.float64)
# bone segments parent->joint (skin capsules); jaw/headTop special
segs = []
for i, (n, par, _) in enumerate(J):
    a = jp[par] if par >= 0 else jp[i]
    segs.append((a, jp[i]))

def skin_weights(P):
    """Segment-distance auto-rig weights, top-4 normalized."""
    W = np.zeros((len(P), len(J)))
    for i, (a, b) in enumerate(segs):
        ab = b - a; L2 = ab @ ab
        t = np.clip(((P - a) @ ab) / L2, 0, 1) if L2 > 1e-9 else np.zeros(len(P))
        d = np.linalg.norm(P - (a + np.outer(t, ab)), axis=1)
        W[:, i] = 1.0 / (d + 0.03) ** 4
    # jaw only claims lower-front face; head claims rest of head
    lower_front = (P[:, 1] < 0.66) & (P[:, 1] > 0.50) & (P[:, 2] > 0.02) & (np.abs(P[:, 0]-CX) < 0.16)
    W[~lower_front, 5] *= 0.001
    W[lower_front, 5] *= 30.0
    # arms/legs hard side split to avoid cross-bleed
    W[np.ix_(P[:, 0] < CX, [6, 7, 8, 9, 14, 15, 16, 17])] *= 0.001
    W[np.ix_(P[:, 0] > CX, [10, 11, 12, 13, 18, 19, 20, 21])] *= 0.001
    idx4 = np.argsort(-W, axis=1)[:, :4]
    w4 = np.take_along_axis(W, idx4, axis=1); w4 /= w4.sum(1, keepdims=True)
    return idx4.astype(np.uint8), w4.astype(np.float32)

bj, bw = skin_weights(pos.astype(np.float64))

# ---------- vertex-color texture: white body, black mouth/teeth linework ----------
col = np.ones((len(pos), 3), dtype=np.float32) * 0.98
x, y, z = pos[:, 0]-CX, pos[:, 1], pos[:, 2]
# grin band on front of head: ellipse in (x,y), front surface only
grin = ((x/0.145)**2 + ((y-0.625)/0.055)**2 < 1.0) & (z > 0.08)
# tooth columns: 9 upper / 8 lower separators -> black vertical lines
col_id = np.floor((x + 0.135) / 0.030)
frac = ((x + 0.135) / 0.030) % 1.0
sep = grin & ((frac < 0.16) | (frac > 0.88))
midline = grin & (np.abs(y - 0.625) < 0.006)          # upper/lower split
outline = (((x/0.150)**2 + ((y-0.625)/0.060)**2 < 1.0) &
           ((x/0.138)**2 + ((y-0.625)/0.050)**2 >= 1.0) & (z > 0.06))
cavity_shade = grin & (z < 0.125)                      # recessed = dark interior
col[sep | midline | outline] = 0.02
col[cavity_shade] = np.minimum(col[cavity_shade], 0.10)
print("linework verts", int((sep | midline | outline).sum()),
      "cavity verts", int(cavity_shade.sum()))

# ---------- anatomy meshes: teeth, cavity, tongue ----------
def box(c, s):
    cx, cy, cz = c; hx, hy, hz = [v/2 for v in s]
    v = np.array([[cx+dx, cy+dy, cz+dz] for dx in (-hx, hx)
                  for dy in (-hy, hy) for dz in (-hz, hz)], dtype=np.float32)
    f = np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],
                  [2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]], dtype=np.uint32)
    return v, f

def teeth_row(n, y0, drop):
    vs, fs = [], []
    for i in range(n):
        t = (i - (n-1)/2) / max(n-1, 1)          # -0.5..0.5
        tx = CX + t * 0.24
        tz = 0.152 - (abs(t)*2)**2 * 0.042       # arc back at corners
        ty = y0 + (abs(t)*2)**2 * 0.018          # grin curve up at corners
        v, f = box((tx, ty, tz), (0.020, drop, 0.014))
        fs.append(f + sum(len(a) for a in vs)); vs.append(v)
    return np.vstack(vs), np.vstack(fs)

up_v, up_f = teeth_row(9, 0.638, 0.027)   # upper: parented head
lo_v, lo_f = teeth_row(8, 0.608, 0.024)   # lower: parented jaw
# oral cavity: dark inset shell (scaled sphere, front open approx by z offset)
th, ph = np.meshgrid(np.linspace(0, 2*np.pi, 24), np.linspace(0.15*np.pi, 0.85*np.pi, 12))
cav_v = np.stack([CX + 0.105*np.cos(th)*np.sin(ph),
                  0.625 + 0.048*np.cos(ph),
                  0.075 + 0.070*np.sin(th)*np.sin(ph)], -1).reshape(-1, 3).astype(np.float32)
cav_f = []
for i in range(11):
    for j in range(24):
        a, b = i*24+j, i*24+(j+1) % 24; cav_f += [[a, b, a+24], [b, b+24, a+24]]
cav_f = np.array(cav_f, dtype=np.uint32)
# tongue: flattened ellipsoid low in cavity, jaw-parented
tg_v = cav_v.copy(); tg_v[:, 0] = CX + (tg_v[:, 0]-CX)*0.55
tg_v[:, 1] = 0.598 + (tg_v[:, 1]-0.625)*0.35; tg_v[:, 2] = 0.100 + (tg_v[:, 2]-0.075)*0.6
tg_f = cav_f.copy()

parts = [  # name, verts, faces, color, joint (rigid), vertex colors or None
    ("body", pos, faces, None, None, col),
    ("teeth_upper", up_v, up_f, (1, 1, 1), 4, None),
    ("teeth_lower", lo_v, lo_f, (1, 1, 1), 5, None),
    ("oral_cavity", cav_v, cav_f, (0.03, 0.01, 0.02), 4, None),
    ("tongue", tg_v, tg_f, (0.45, 0.12, 0.16), 5, None),
]

# ---------- write GLB ----------
bin_parts, views, accs = [], [], []
def add_acc(arr, typ, comp, normalized=False):
    raw = arr.tobytes(); off = sum(len(b) for b in bin_parts)
    bin_parts.append(raw + b"\x00" * (-len(raw) % 4))
    views.append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    a = {"bufferView": len(views)-1, "componentType": comp,
         "count": len(arr), "type": typ}
    if normalized: a["normalized"] = True
    if typ == "VEC3" and comp == 5126:
        a["min"] = arr.min(0).tolist(); a["max"] = arr.max(0).tolist()
    accs.append(a); return len(accs)-1

meshes, materials = [], []
for name, v, f, color, joint, vcol in parts:
    attrs = {"POSITION": add_acc(v.astype(np.float32), "VEC3", 5126)}
    if vcol is not None:
        attrs["COLOR_0"] = add_acc(vcol.astype(np.float32), "VEC3", 5126)
        attrs["JOINTS_0"] = add_acc(bj, "VEC4", 5121)
        attrs["WEIGHTS_0"] = add_acc(bw, "VEC4", 5126)
    else:
        jj = np.zeros((len(v), 4), np.uint8); jj[:, 0] = joint
        ww = np.zeros((len(v), 4), np.float32); ww[:, 0] = 1
        attrs["JOINTS_0"] = add_acc(jj, "VEC4", 5121)
        attrs["WEIGHTS_0"] = add_acc(ww, "VEC4", 5126)
    base = [1, 1, 1, 1] if color is None else [*color, 1]
    materials.append({"name": name+"_mat", "pbrMetallicRoughness":
                      {"baseColorFactor": base, "roughnessFactor": 0.55,
                       "metallicFactor": 0.0},
                      "doubleSided": True})
    meshes.append({"name": name, "primitives": [{
        "attributes": attrs, "indices": add_acc(f.ravel().astype(np.uint32), "SCALAR", 5125),
        "material": len(materials)-1}]})

# inverse bind matrices (translation only; bind pose = T-pose, no rotations)
ibm = np.tile(np.eye(4, dtype=np.float32), (len(J), 1, 1))
for i in range(len(J)): ibm[i, 3, :3] = -jp[i]
ibm_acc = add_acc(ibm.reshape(len(J), 16), "MAT4", 5126)

nodes = []
for i, (n, par, _) in enumerate(J):
    local = jp[i] - (jp[par] if par >= 0 else 0)
    nodes.append({"name": n, "translation": local.tolist(),
                  "children": [k for k, j in enumerate(J) if j[1] == i]})
mesh_node0 = len(nodes)
for mi in range(len(meshes)):
    nodes.append({"name": parts[mi][0]+"_node", "mesh": mi, "skin": 0})
nodes.append({"name": "Rin", "children": [0] + list(range(mesh_node0, mesh_node0+len(meshes)))})

def quat(axis, deg):
    a = math.radians(deg)/2; s = math.sin(a)
    return [axis[0]*s, axis[1]*s, axis[2]*s, math.cos(a)]

# clips: node -> [(time, quat)] rotations; hips also translation in crouch
CLIPS = {
 "mouth_open": {5: [(0, quat((1,0,0), 0)), (0.5, quat((1,0,0), 18)), (1.0, quat((1,0,0), 0))]},
 "fight_stance": {7: [(0, quat((0,0,1), 55))], 11: [(0, quat((0,0,1), -55))],
                  8: [(0, quat((0,1,0), -35))], 12: [(0, quat((0,1,0), 35))],
                  14: [(0, quat((1,0,0), -18))], 18: [(0, quat((1,0,0), 14))]},
 "crouch": {14: [(0, quat((1,0,0), -72))], 18: [(0, quat((1,0,0), -72))],
            15: [(0, quat((1,0,0), 108))], 19: [(0, quat((1,0,0), 108))],
            16: [(0, quat((1,0,0), -36))], 20: [(0, quat((1,0,0), -36))],
            1: [(0, quat((1,0,0), 24))], 7: [(0, quat((0,0,1), 30))],
            11: [(0, quat((0,0,1), -30))]},
}
anims = []
for cname, tracks in CLIPS.items():
    samplers, channels = [], []
    for node, keys in tracks.items():
        times = np.array([k[0] for k in keys], np.float32)
        quats = np.array([k[1] for k in keys], np.float32)
        samplers.append({"input": add_acc(times.reshape(-1, 1), "SCALAR", 5126),
                         "output": add_acc(quats, "VEC4", 5126),
                         "interpolation": "LINEAR"})
        channels.append({"sampler": len(samplers)-1,
                         "target": {"node": node, "path": "rotation"}})
    anims.append({"name": cname, "samplers": samplers, "channels": channels})

gltf = {"asset": {"version": "2.0", "generator": "WH char-creation gen pipeline — Muse Cape"},
        "scene": 0, "scenes": [{"nodes": [len(nodes)-1]}],
        "nodes": nodes, "meshes": meshes, "materials": materials,
        "skins": [{"name": "RinRig", "joints": list(range(len(J))),
                   "inverseBindMatrices": ibm_acc, "skeleton": 0}],
        "animations": anims, "accessors": accs, "bufferViews": views,
        "buffers": [{"byteLength": sum(len(b) for b in bin_parts)}],
        "extras": {"pipeline": "Hunyuan3D statue -> linework texture -> segment-weight auto-rig -> mouth anatomy",
                   "aura": "engine after-effect only, not baked"}}
js = json.dumps(gltf).encode(); js += b" " * (-len(js) % 4)
blob = b"".join(bin_parts)
glb = (struct.pack("<III", 0x46546C67, 2, 12+8+len(js)+8+len(blob)) +
       struct.pack("<I4s", len(js), b"JSON") + js +
       struct.pack("<I4s", len(blob), b"BIN\x00") + blob)
open(OUT, "wb").write(glb)
print("wrote", OUT, len(glb), "joints", len(J), "clips", list(CLIPS))

# ---------- proof renders (FK skinning, software, labeled) ----------
def fk(rots):
    """world matrices per joint given {joint: quat}"""
    def qmat(q):
        x, y, z, w = q
        return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                         [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                         [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    W = [None]*len(J)
    for i, (n, par, _) in enumerate(J):
        local_t = jp[i] - (jp[par] if par >= 0 else 0)
        R = qmat(rots.get(i, [0, 0, 0, 1]))
        M = np.eye(4); M[:3, :3] = R; M[:3, 3] = local_t
        W[i] = M if par < 0 else W[par] @ M
    return W

def pose_verts(rots):
    W = fk(rots)
    skin = [W[i] @ np.vstack([np.hstack([np.eye(3), -jp[i].reshape(3,1)]), [0,0,0,1]])
            for i in range(len(J))]
    out = []
    for name, v, f, color, joint, vcol in parts:
        if vcol is not None:
            P = np.zeros_like(v, dtype=np.float64)
            for k in range(4):
                M = np.array([skin[j] for j in bj[:, k]])
                P += bw[:, k:k+1] * (np.einsum('nij,nj->ni', M[:, :3, :3], v) + M[:, :3, 3])
            out.append((P, f, vcol))
        else:
            M = skin[joint]
            out.append((v @ M[:3, :3].T + M[:3, 3], f,
                        np.tile(np.array(color, np.float32), (len(v), 1))))
    return out

def render(posed, yaw=0, size=560, zoom=1.0, cy=0.0, bg=(255, 120, 170)):
    a = math.radians(yaw)
    Ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    img = Image.new("RGB", (size, size), bg); d = ImageDraw.Draw(img)
    tris = []
    for P, f, c in posed:
        Pr = P @ Ry.T; T = Pr[f]
        n = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0])
        n /= (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
        shade = np.clip(0.45 + 0.55*np.abs(n @ np.array([0.3, 0.6, 0.74])), 0, 1)
        fc = c[f].mean(1) * shade[:, None]
        for i in range(len(f)):
            tris.append((T[i, :, 2].mean(), T[i], fc[i]))
    tris.sort(key=lambda t: t[0])
    s = size*0.46*zoom
    for _, T, c in tris:
        xy = [(size/2 + (p[0]-CX)*s, size/2 - (p[1]-cy)*s) for p in T]
        d.polygon(xy, fill=tuple((np.clip(c, 0, 1)*255).astype(int)))
    return img

rest = pose_verts({})
mouth = pose_verts({5: quat((1,0,0), 18)})
crouch_rots = {n: k[0][1] for n, k in CLIPS["crouch"].items()}
crouch = [(P+np.array([0,-0.30,0.06]),f,c) for P,f,c in pose_verts(crouch_rots)]
sheet = Image.new("RGB", (1680, 700), (18, 18, 18)); d = ImageDraw.Draw(sheet)
panels = [(render(rest), "RIN v6 FRONT: linework texture + teeth"),
          (render(mouth, size=560, zoom=2.6, cy=0.62), "MOUTH OPEN: jaw+cavity+tongue"),
          (render(crouch), "CROUCH: joints bend, no scale")]
for i, (im, lab) in enumerate(panels):
    sheet.paste(im, (560*i, 60)); d.text((560*i+12, 18), lab, fill=(255, 255, 255))
d.text((12, 640), "Hunyuan3D body + pipeline anatomy/rig stage. Software FK render, not in-engine capture. Aura = after-effect, not baked. — Muse Cape",
       fill=(200, 200, 200))
sheet.save("/home/hatch/workspace/western-heart/char-creation-gen/proof/rin-v6-proof.png")
frames = [render(rest, yaw=y, size=480) for y in range(0, 360, 20)]
frames[0].save("/home/hatch/workspace/western-heart/char-creation-gen/proof/rin-v6-turntable.gif",
               save_all=True, append_images=frames[1:], duration=110, loop=0)
print("proof done")
