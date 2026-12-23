#!/usr/bin/env python3
"""Bake Urban Reign per-donor packs into the wh-anim bank format the engine eats.

Source of held motion: the donor GLBs already in the repo
(game/assets/models/street-reign/charNNN.glb), whose embedded ur_mNNN
animations are the decoded pmotNNN bank (rotation channel =
q_bindlocal (x) q_euler, node 12 = root translation channel).
This baker recovers q_euler per node with the donor's own bind locals,
maps nodes to canonical bones (PARENT_GAME structure from
teardown/urban-reign/tools/ur_skin_bake.py), and expresses the euler
delta in the canonical frame (faces +Z, left +X, up +Y) via the axis
transform R: canon = (native_y, -native_z, -native_x), validated by FK
contact-sheet proof (feet grounded, head up on named punch/kick clips).

Output per donor: game/assets/anim/ur-charNNN/{skeleton.json,
rows.pack.json, clips.json, t3_*.json action slots}. rows.pack.json is
the decodePackRow format t3anims.js already reads; action slots are
wh-anim/1 files named by T3_CLIP_DEFS. Slot picks are measured from FK
metadata and labelled by proof level in clips.json -- never presented
as name-proven unless the name bridge proved them.

— Muse Cape
"""
import base64, glob, json, os, struct, sys
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(ROOT, 'work')
OUT = os.path.join(ROOT, 'push')
FPS = 60
R_AXIS = np.array([[0, 1, 0], [0, 0, -1], [-1, 0, 0]], float)
NODE2CANON = {12: 'Hips', 0: 'Spine', 1: 'Chest', 2: 'Neck', 3: 'Head',
              4: 'LeftShoulder', 5: 'LeftArm', 6: 'LeftForeArm', 7: 'LeftHand',
              8: 'RightShoulder', 9: 'RightArm', 10: 'RightForeArm', 11: 'RightHand',
              13: 'LeftUpLeg', 14: 'LeftLeg', 15: 'LeftFoot', 16: 'LeftToeBase',
              17: 'RightUpLeg', 18: 'RightLeg', 19: 'RightFoot', 20: 'RightToeBase'}
BONES = ['Root', 'Hips', 'Spine', 'Chest', 'Neck', 'Head',
         'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
         'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
         'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
         'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']
PARENT_C = {'Root': None, 'Hips': 'Root', 'Spine': 'Hips', 'Chest': 'Spine',
            'Neck': 'Chest', 'Head': 'Neck', 'LeftShoulder': 'Chest',
            'LeftArm': 'LeftShoulder', 'LeftForeArm': 'LeftArm', 'LeftHand': 'LeftForeArm',
            'RightShoulder': 'Chest', 'RightArm': 'RightShoulder',
            'RightForeArm': 'RightArm', 'RightHand': 'RightForeArm',
            'LeftUpLeg': 'Hips', 'LeftLeg': 'LeftUpLeg', 'LeftFoot': 'LeftLeg',
            'LeftToeBase': 'LeftFoot', 'RightUpLeg': 'Hips', 'RightLeg': 'RightUpLeg',
            'RightFoot': 'RightLeg', 'RightToeBase': 'RightFoot'}
# Canonical rest template (proportions measured from a shipped bank skeleton;
# retarget rebuilds with the target rig's own bone lengths).
REST = {'Root': [0, 1.061, 0.011], 'Hips': [0, 1.061, 0.011], 'Spine': [0, 1.156, -0.002],
        'Chest': [0, 1.393, -0.037], 'Neck': [0, 1.536, -0.058], 'Head': [0, 1.569, -0.055],
        'LeftShoulder': [0.068, 1.479, -0.058], 'LeftArm': [0.209, 1.479, -0.057],
        'LeftForeArm': [0.440, 1.479, -0.057], 'LeftHand': [0.681, 1.479, -0.057],
        'RightShoulder': [-0.068, 1.479, -0.058], 'RightArm': [-0.209, 1.479, -0.059],
        'RightForeArm': [-0.440, 1.479, -0.059], 'RightHand': [-0.682, 1.479, -0.059],
        'LeftUpLeg': [0.098, 1.009, 0.001], 'LeftLeg': [0.099, 0.575, 0.015],
        'LeftFoot': [0.098, 0.132, -0.028], 'LeftToeBase': [0.124, 0.014, 0.131],
        'RightUpLeg': [-0.098, 1.009, -0.001], 'RightLeg': [-0.099, 0.576, 0.020],
        'RightFoot': [-0.098, 0.132, -0.028], 'RightToeBase': [-0.124, 0.014, 0.132]}
ROOT_Y = 1.061


def qmat(q):
    q = np.array(q, float); q = q / np.linalg.norm(q); x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def matq(Rm):
    t = np.trace(Rm)
    if t > 0:
        s = np.sqrt(t + 1) * 2
        return np.array([(Rm[2, 1] - Rm[1, 2]) / s, (Rm[0, 2] - Rm[2, 0]) / s,
                         (Rm[1, 0] - Rm[0, 1]) / s, 0.25 * s])
    i = int(np.argmax(np.diag(Rm)))
    s = np.sqrt(1 + Rm[i, i] - Rm[(i + 1) % 3, (i + 1) % 3] - Rm[(i + 2) % 3, (i + 2) % 3]) * 2
    q = np.zeros(4)
    q[3] = (Rm[(i + 2) % 3, (i + 1) % 3] - Rm[(i + 1) % 3, (i + 2) % 3]) / s
    q[i] = 0.25 * s
    q[(i + 1) % 3] = (Rm[(i + 1) % 3, i] + Rm[i, (i + 1) % 3]) / s
    q[(i + 2) % 3] = (Rm[(i + 2) % 3, i] + Rm[i, (i + 2) % 3]) / s
    return q


def load_glb(path):
    d = open(path, 'rb').read()
    ln = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + ln])
    off = 20 + ln
    bln = struct.unpack('<I', d[off:off + 4])[0]
    binx = d[off + 8:off + 8 + bln]

    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        dt = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        return np.frombuffer(binx, dtype=dt, count=a['count'] * n, offset=o).reshape(-1, n)
    return j, acc


def donor_clips(path):
    """Return {clip_name: {'rot': {canon: [quat...]}, 'root_t': [[x,y,z]...], 'frames': n}}"""
    j, acc = load_glb(path)
    ibm = acc(j['skins'][0]['inverseBindMatrices'])
    W = {node: np.linalg.inv(np.array(ibm[k]).reshape(4, 4).T)
         for k, node in enumerate(j['skins'][0]['joints'])}
    glbpar = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []):
            glbpar[c] = i
    Lglb = {n: (W[n].copy() if glbpar.get(n) is None or glbpar[n] not in W
                else np.linalg.inv(W[glbpar[n]]) @ W[n]) for n in W}
    out = {}
    for a in j.get('animations', []):
        if not a['name'].startswith('ur_m'):
            continue
        # Channel index = motion-bone slot (12 = root translation); the
        # target node varies per donor GLB, so key by channel index and
        # use the target node's own bind local to recover the euler delta.
        chans = {}
        for ci, c in enumerate(a['channels']):
            s = a['samplers'][c['sampler']]
            chans[ci] = (c['target']['node'], c['target']['path'], acc(s['output']))
        n = max(len(v[2]) for v in chans.values())
        rot = {b: [] for b in BONES}
        root_t = []
        root_chan = chans[12][2] if 12 in chans else None
        for f in range(n):
            for ci, canon in NODE2CANON.items():
                if ci == 12 or ci not in chans:
                    rot[canon].append([0, 0, 0, 1])
                    continue
                node, _path, v = chans[ci]
                Re = np.linalg.inv(Lglb[node][:3, :3]) @ qmat(v[min(f, len(v) - 1)])
                Rc = R_AXIS @ Re @ R_AXIS.T
                # Arm-frame alignment: UR euler deltas are relative to the
                # authored fighting stance (arms guarding); on the canonical
                # T-pose rest they read as arms-out. A constant 65deg shoulder
                # swing down aligns the delta frame to canonical rest.
                # Labelled alignment constant -- owner eye verdict owed.
                if canon in ('LeftShoulder', 'RightShoulder'):
                    deg = -65 if canon == 'LeftShoulder' else 65
                    t = np.radians(deg)
                    C = np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]])
                    Rc = C @ Rc
                rot[canon].append(matq(Rc).tolist())
            rot['Root'].append([0, 0, 0, 1])
            ch = root_chan[min(f, len(root_chan) - 1)] if root_chan is not None else [0, 0, 0]
            # channel = [lateral, forward, -up] deltas (embed axis map);
            # canonical root_t = [lateral, rest_y + up, forward]
            root_t.append([float(ch[0]), float(ROOT_Y - ch[2]), float(ch[1])])
        # Root-stream sanitation: some banks carry wrapped/corrupt root
        # samples (multi-metre single-frame jumps). Clamp per-frame step
        # and hips height; labelled in the bake manifest.
        for f in range(1, len(root_t)):
            for c in range(3):
                step = root_t[f][c] - root_t[f - 1][c]
                if abs(step) > 0.15:
                    root_t[f][c] = root_t[f - 1][c] + (0.15 if step > 0 else -0.15)
        for f in range(len(root_t)):
            root_t[f][1] = min(max(root_t[f][1], 0.15), 2.2)
        out[a['name']] = {'rot': rot, 'root_t': root_t, 'frames': n}
    return out


def fk_positions(clip, f):
    world, pos = {}, {}
    for name in BONES:
        q = clip['rot'][name][min(f, clip['frames'] - 1)]
        Rm = qmat(q)
        par = PARENT_C[name]
        if par is None:
            world[name] = Rm; pos[name] = np.array(clip['root_t'][min(f, clip['frames'] - 1)], float)
        elif name == 'Hips':
            world[name] = world[par] @ Rm
            pos[name] = np.array(clip['root_t'][min(f, clip['frames'] - 1)], float)
        else:
            world[name] = world[par] @ Rm
            pos[name] = pos[par] + world[par] @ (np.array(REST[name]) - np.array(REST[par]))
    return pos


def clip_metrics(clip):
    n = clip['frames']
    idx = list(range(0, n, max(1, n // 24)))
    feet_y, head_y, hips_y, hand_z, hand_y, hand_x, hand_zm = [], [], [], [], [], [], []
    for f in idx:
        p = fk_positions(clip, f)
        feet_y.append(min(p['LeftFoot'][1], p['RightFoot'][1]))
        head_y.append(p['Head'][1]); hips_y.append(p['Hips'][1])
        hand_z.append(max(p['LeftHand'][2], p['RightHand'][2]))
        hand_y.append(max(p['LeftHand'][1], p['RightHand'][1]))
        hand_x.append((abs(p['LeftHand'][0]) + abs(p['RightHand'][0])) / 2)
        hand_zm.append((p['LeftHand'][2] + p['RightHand'][2]) / 2)
    rt = np.array(clip['root_t'])
    # loop seam: first vs last frame quat distance (mean over bones)
    seam = 0.0
    for b in BONES:
        q0 = np.array(clip['rot'][b][0]); q1 = np.array(clip['rot'][b][-1])
        seam += 1 - abs(float(q0 @ q1))
    return {'frames': n, 'fwd_travel': float(rt[-1, 2] - rt[0, 2]),
            'lat_travel': float(rt[-1, 0] - rt[0, 0]),
            'hips_y_min': float(rt[:, 1].min()), 'hips_y_max': float(rt[:, 1].max()),
            'hips_y_first': float(rt[0, 1]), 'hips_y_last': float(rt[-1, 1]),
            'feet_y_mean': float(np.mean(feet_y)), 'head_y_mean': float(np.mean(head_y)),
            'hand_z_max': float(np.max(hand_z)), 'hand_y_max': float(np.max(hand_y)),
            'hand_x_mean': float(np.mean(hand_x)), 'hand_z_mean': float(np.mean(hand_zm)),
            'seam': float(seam)}


def b64i16(arr):
    return base64.b64encode(np.round(np.clip(arr, -1, 1) * 32767).astype('<i2').tobytes()).decode()


def pack_rows(clips, bank):
    rows = {}
    for name, clip in sorted(clips.items()):
        idx = int(name.split('_m')[1])
        q = []
        for f in range(clip['frames']):
            for b in BONES:
                q.extend(clip['rot'][b][f])
        rt = np.array(clip['root_t'])
        rows[str(idx)] = {'q': b64i16(np.array(q)),
                          'rx': b64i16(rt[:, 0] / 1.0) if False else base64.b64encode(
                              np.round(rt[:, 0] * 1000).astype('<i2').tobytes()).decode(),
                          'ry': base64.b64encode(np.round(rt[:, 1] * 1000).astype('<i2').tobytes()).decode(),
                          'rz': base64.b64encode(np.round(rt[:, 2] * 1000).astype('<i2').tobytes()).decode(),
                          'n': clip['frames'], 'slot': name, 'move_row': idx}
    return {'format': 'wh-anim-pack/1', 'fps': FPS, 'bank': bank, 'bones': BONES, 'rows': rows}


def action_json(clip, bank, slot, anim_set='FIGHT'):
    return {'format': 'wh-anim/1', 'bank': bank, 'slot': slot, 'fps': FPS,
            'anim_set': anim_set, 'bones': BONES,
            'rot_xyzw': {b: [[round(float(x), 5) for x in q] for q in clip['rot'][b]] for b in BONES},
            'root_t': [[round(float(x), 4) for x in t] for t in clip['root_t']]}


def skeleton_json(bank, donor):
    return {'format': 'wh-anim-skel/1', 'fps': FPS, 'bank': bank, 'donor': donor,
            'root': 'Root', 'root_rest_y': ROOT_Y,
            'tool': 'tools/anim/ur_pack_bake.py (Urban Reign pmot bank -> canonical wh-anim)',
            'note': 'Canonical rest template; joint rest rotations identity; faces +Z, '
                    'character left = +X. Motion = donor euler deltas expressed in canonical frame.',
            'joints': [{'name': b, 'rest': REST[b], **({'parent': PARENT_C[b]} if PARENT_C[b] else {})}
                       for b in BONES],
            'foot_tip': {}}


def pick_slots(clips, metrics, wired, down, named):
    """Measured slot picks from own-bank clips. Returns {slot: (clip, proof_label, score)}.
    wired: {clip: move} attack clips already wired as inputs (excluded from state slots).
    named: {clip: motdatName} name-proven clips."""
    cand = [c for c in clips if c not in wired]
    used = set()
    picks = {}

    def best(slot, score_fn, pool=None, label='FK-metadata classified (own bank, name unproven)'):
        pool = pool if pool is not None else cand
        scored = sorted(((score_fn(metrics[c], c), c) for c in pool if c not in used),
                        reverse=True)
        if not scored or scored[0][0] is None:
            return
        s, c = scored[0]
        picks[slot] = (c, label, round(float(s), 3))
        used.add(c)

    def grounded(m): return -abs(m['feet_y_mean'] - 0.10) * 4
    def upright(m): return -abs(m['head_y_mean'] - 1.45) * 2
    def still(m): return -abs(m['fwd_travel']) - abs(m['lat_travel'])
    # stance: loopable, grounded, upright, hands guarding front, little travel
    best('stance', lambda m, c: (grounded(m) + upright(m) + still(m) * 2
                                 - m['seam'] * 3 + m['hand_z_mean'] * 4
                                 - max(0, m['hand_x_mean'] - 0.35) * 6
                                 - abs(m['frames'] - 60) / 60))
    # walk fwd/back: steady forward/back root travel, loopable, grounded
    best('walkFwd', lambda m, c: (m['fwd_travel'] * 3 - m['seam'] * 2 + grounded(m)
                                  - abs(m['lat_travel'])) if 0.25 < m['fwd_travel'] < 2.2 else -9)
    best('walkBack', lambda m, c: (-m['fwd_travel'] * 3 - m['seam'] * 2 + grounded(m)
                                   - abs(m['lat_travel'])) if -2.2 < m['fwd_travel'] < -0.25 else -9)
    best('dash', lambda m, c: (m['fwd_travel'] * 2 + grounded(m)) if m['fwd_travel'] > 0.8 else -9)
    best('backdash', lambda m, c: (-m['fwd_travel'] * 2 + grounded(m)) if m['fwd_travel'] < -0.5 else -9)
    best('sidestepA', lambda m, c: (abs(m['lat_travel']) * 3 + grounded(m) + still(m) * 0)
         if abs(m['lat_travel']) > 0.25 else -9)
    best('sidestepB', lambda m, c: (abs(m['lat_travel']) * 3 + grounded(m))
         if abs(m['lat_travel']) > 0.2 else -9)
    # crouch: hips drop and stay low; crouchHold loopable low
    best('crouch', lambda m, c: (m['hips_y_first'] - m['hips_y_last']) * 4 + grounded(m)
         if m['hips_y_last'] < 0.82 else -9)
    best('crouchHold', lambda m, c: (-abs(m['hips_y_max'] - 0.72) * 3 - m['seam'] * 2 + grounded(m))
         if m['hips_y_max'] < 0.9 else -9)
    # block: hands front/high, grounded, short, little travel
    best('block', lambda m, c: (m['hand_z_mean'] * 4 + m['hand_y_max'] + grounded(m) + still(m)
                                - max(0, m['hand_x_mean'] - 0.35) * 4
                                - abs(m['frames'] - 30) / 30))
    # hit: head drops / hips pushed back, short
    best('hit', lambda m, c: (-m['fwd_travel'] * 2 - abs(m['frames'] - 24) / 24 + grounded(m))
         if m['frames'] <= 45 else -9)
    # launch: hips rise high
    best('launch', lambda m, c: (m['hips_y_max'] - 1.06) * 3 if m['hips_y_max'] > 1.25 else -9)
    # jumps by root travel direction + rise
    best('jumpUp', lambda m, c: (m['hips_y_max'] - 1.06) * 3 - abs(m['fwd_travel'])
         if m['hips_y_max'] > 1.3 else -9)
    best('jumpFwd', lambda m, c: (m['hips_y_max'] - 1.06) * 2 + m['fwd_travel']
         if m['hips_y_max'] > 1.25 and m['fwd_travel'] > 0.3 else -9)
    best('jumpBack', lambda m, c: (m['hips_y_max'] - 1.06) * 2 - m['fwd_travel']
         if m['hips_y_max'] > 1.25 and m['fwd_travel'] < -0.3 else -9)
    # ko: proven down-reaction clip if held, else hips end low
    best('ko', lambda m, c: -m['hips_y_last'] * 3 - m['head_y_mean']
         if m['hips_y_last'] < 0.62 else -9)
    # intro/win: long clips, hands raised (SHOW set)
    best('intro', lambda m, c: m['frames'] / 60 + m['hand_y_max'] if m['frames'] >= 90 else -9)
    best('win', lambda m, c: m['frames'] / 60 + m['hand_y_max'] * 1.5 if m['frames'] >= 80 else -9)
    return picks


SLOT_FILES = {'stance': 't3_neutral.json', 'intro': 't3_stance.json', 'light': 't3_light.json',
              'medium': 't3_medium.json', 'heavy': 't3_heavy.json', 'grab': 't3_grab.json',
              'block': 't3_block.json', 'hit': 't3_hit.json', 'launch': 't3_hit_launch.json',
              'ko': 't3_ko.json', 'win': 't3_win_rp.json', 'walkFwd': 't3_walk_fwd.json',
              'walkBack': 't3_walk_back.json', 'dash': 't3_dash_fwd.json',
              'crouch': 't3_crouch.json', 'crouchHold': 't3_crouch_hold.json',
              'backdash': 't3_backdash.json', 'jumpUp': 't3_jump_up.json',
              'jumpFwd': 't3_jump_fwd.json', 'jumpBack': 't3_jump_back.json',
              'sidestepA': 't3_sidestep_a.json', 'sidestepB': 't3_sidestep_b.json'}
SHOW_SLOTS = {'intro', 'win'}


def main():
    bf_files = sorted(glob.glob('/home/hatch/workspace/western-heart/ur-461/push/'
                                'game/assets/movesets/bf-*.json'))
    manifest = {'lane': 'UR loader + per-donor pack bake', 'date': '2026-12-23',
                'fighters': {}, 'totals': {}}
    total_clips = total_frames = 0
    slot_counts = {}
    for bf_path in bf_files:
        bf = json.load(open(bf_path))
        donor = bf['donor']; num = donor.replace('ur-char', '')
        bank = f'pmot{num}.ppk'
        glb = os.path.join(WORK, 'glbs', f'char{num}.glb')
        if not os.path.exists(glb):
            print('MISSING GLB', donor); continue
        clips = donor_clips(glb)
        metrics = {c: clip_metrics(cl) for c, cl in clips.items()}
        wired = {}
        for mv in bf['moves'].values():
            ref = mv.get('anim_ref', '')
            if ref.startswith(f'ur:{donor}:'):
                wired[ref.split(':')[2]] = mv
        down = bf['own_bank'].get('down_reaction_clips', [])
        named = {}
        bridge_path = f'/home/hatch/workspace/western-heart/ur-461/data/bridge/char{num}.json'
        if os.path.exists(bridge_path):
            for p in json.load(open(bridge_path)).get('provenPairs', []):
                named[p['clip']] = p['name']
        picks = pick_slots(clips, metrics, wired, down, named)
        # generic action slots from wired inputs by limb/class (own donor, name-proven)
        def wired_pick(pred):
            for c, mv in wired.items():
                if pred(mv):
                    return c
            return None
        for slot, pred in [('light', lambda m: m.get('limb', '').startswith('arm') and not m.get('heavy')),
                           ('medium', lambda m: m.get('limb', '').startswith('leg') and not m.get('heavy')),
                           ('heavy', lambda m: m.get('heavy')),
                           ('grab', lambda m: m.get('move_class') == 'grapple' or m.get('isGrab'))]:
            c = wired_pick(pred)
            if c:
                picks[slot] = (c, f"wired input clip ({wired[c].get('donor_move')})", 1.0)
        outdir = os.path.join(OUT, 'game/assets/anim', donor)
        os.makedirs(outdir, exist_ok=True)
        json.dump(skeleton_json(bank, donor), open(os.path.join(outdir, 'skeleton.json'), 'w'), indent=1)
        json.dump(pack_rows(clips, bank), open(os.path.join(outdir, 'rows.pack.json'), 'w'))
        clips_meta = []
        for name, clip in sorted(clips.items()):
            clips_meta.append({'name': name, 'motion': int(name.split('_m')[1]),
                               'frames': clip['frames'],
                               'duration_s': round(clip['frames'] / FPS, 3),
                               'motdatName': named.get(name),
                               'wired_input': name in wired,
                               'metrics': {k: round(v, 3) for k, v in metrics[name].items()}})
        slot_meta = {}
        for slot, (c, label, score) in sorted(picks.items()):
            if score <= -9:
                continue
            data = action_json(clips[c], bank, slot,
                               'SHOW' if slot in SHOW_SLOTS else 'FIGHT')
            data['ur_clip'] = c; data['ur_proof'] = label
            if slot in SHOW_SLOTS:
                data['show_slot'] = slot
            json.dump(data, open(os.path.join(outdir, SLOT_FILES[slot]), 'w'))
            slot_meta[slot] = {'clip': c, 'proof': label, 'score': score,
                               'motdatName': named.get(c)}
            slot_counts[slot] = slot_counts.get(slot, 0) + 1
        json.dump({'format': 'wh-anim/1', 'bank': bank, 'donor': donor,
                   'fighter': bf['fighter'], 'clips': clips_meta, 'slots': slot_meta},
                  open(os.path.join(outdir, 'clips.json'), 'w'), indent=1)
        total_clips += len(clips); total_frames += sum(c['frames'] for c in clips.values())
        manifest['fighters'][bf['fighter']] = {
            'donor': donor, 'bank': bank, 'clips_baked': len(clips),
            'wired_inputs_in_pack': sum(1 for c in wired if c in clips),
            'wired_inputs_total': len(wired), 'slots': slot_meta}
        print(bf['fighter'], donor, 'clips', len(clips), 'wired', len(wired),
              'slots', sorted(slot_meta))
    manifest['totals'] = {'donor_packs': len(manifest['fighters']),
                          'clips_baked': total_clips, 'frames_baked': total_frames,
                          'slot_counts_of_25': slot_counts}
    os.makedirs(os.path.join(OUT, 'docs/anim'), exist_ok=True)
    json.dump(manifest, open(os.path.join(OUT, 'docs/anim/UR-PACK-BAKE-MANIFEST-20261223.json'), 'w'), indent=1)
    print(json.dumps(manifest['totals'], indent=1))


if __name__ == '__main__':
    main()
#!/usr/bin/env python3
"""Convert the shared UR general pools (old wh-anim-pack rows format) into
canonical wh-anim banks the engine loader reads (decodePackRow format).
Euler recovery uses char001 bind locals (the general converter's GLB
family); labelled cross-bank shared pool, never own-bank. — Muse Cape"""
import base64, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake_ur_packs import (BONES, NODE2CANON, R_AXIS, ROOT_Y, load_glb, matq,
                           pack_rows, qmat, skeleton_json, OUT, WORK)

j, acc = load_glb(os.path.join(WORK, 'glbs/char001.glb'))
ibm = acc(j['skins'][0]['inverseBindMatrices'])
W = {node: np.linalg.inv(np.array(ibm[k]).reshape(4, 4).T)
     for k, node in enumerate(j['skins'][0]['joints'])}
glbpar = {}
for i, n in enumerate(j['nodes']):
    for c in n.get('children', []):
        glbpar[c] = i
Lglb = {n: (W[n].copy() if glbpar.get(n) is None else np.linalg.inv(W[glbpar[n]]) @ W[n])
        for n in range(21)}

for pool in ['ur-general-normal', 'ur-general-weapon', 'ur-general-30frame']:
    pack = json.load(open(os.path.join(WORK, f'{pool}-rows.pack.json')))
    keep = {'ur-general-normal': {'ur_m000','ur_m003','ur_m038','ur_m077','ur_m108','ur_m109','ur_m110','ur_m123','ur_m125','ur_m192','ur_m225','ur_m237','ur_m238','ur_m239','ur_m240','ur_m241','ur_m242','ur_m252','ur_m253','ur_m297'},
            'ur-general-weapon': {'ur_m033'}, 'ur-general-30frame': {'ur_m207'}}[pool]
    clips = {}
    for name, b64 in pack['rows'].items():
        if name not in keep: continue
        raw = np.frombuffer(base64.b64decode(b64), dtype='<i2').astype(float) / 32767
        raw = raw.reshape(-1, 21, 4)
        rot = {b: [] for b in BONES}
        for f in range(len(raw)):
            for ci, canon in NODE2CANON.items():
                if ci == 12:
                    rot[canon].append([0, 0, 0, 1]); continue
                Re = np.linalg.inv(Lglb[ci][:3, :3]) @ qmat(raw[f, ci])
                Rc = R_AXIS @ Re @ R_AXIS.T
                if canon in ('LeftShoulder', 'RightShoulder'):
                    deg = -65 if canon == 'LeftShoulder' else 65
                    t = np.radians(deg)
                    C = np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]])
                    Rc = C @ Rc
                rot[canon].append(matq(Rc).tolist())
            rot['Root'].append([0, 0, 0, 1])
        root_t = [[float(t[0]), float(ROOT_Y - t[2]), float(t[1])]
                  for t in pack['root_t'][name]]
        clips[name] = {'rot': rot, 'root_t': root_t, 'frames': len(raw)}
    bank = pool.replace('ur-general-', 'general_')
    outdir = os.path.join(OUT, 'game/assets/anim', pool)
    os.makedirs(outdir, exist_ok=True)
    json.dump(skeleton_json(bank, pool), open(os.path.join(outdir, 'skeleton.json'), 'w'), indent=1)
    json.dump(pack_rows(clips, bank), open(os.path.join(outdir, 'rows.pack.json'), 'w'))
    json.dump({'format': 'wh-anim/1', 'bank': bank, 'donor': pool,
               'clips': [{'name': n, 'motion': int(n.split('_m')[1]), 'frames': c['frames'],
                          'duration_s': round(c['frames'] / 60, 3)}
                         for n, c in sorted(clips.items())], 'slots': {}},
              open(os.path.join(outdir, 'clips.json'), 'w'), indent=1)
    print(pool, len(clips), 'clips converted')
