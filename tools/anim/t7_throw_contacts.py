#!/usr/bin/env python3
"""T7 throw hand-contact table (2026-12-04): for every thrower/receiver clip pair in throws/pairs.json, King T7 FK of
both clips in their shared pair frame (same frame as t7PairPos: fwd = root_t.x, lat = root_t.z, origin-free because
only joint-to-joint offsets are stored), and per T7 frame, per thrower hand, the nearest receiver grab joint and the
hand's offset from it. Frames whose gap is under CONTACT_MAX are the contact frames the runtime hand IK
(fighter.js _applyT7PairWarp) uses; the stored offset is the T7-relative target (hand = joint + offset).

Usage: t7_throw_contacts.py game/assets/anim/t7/king   -> writes throws/contacts.json
Pure data from the shipped T7 clips (no game files); deterministic.
2026-12-21 lane 3: GRAB extended with LeftFoot/RightFoot/LeftToeBase/RightToeBase — measured leg-lock
chain-end pairs (rotsm_751/803/851) grip the receiver's feet/toes (hand-to-toe 0.062-0.233 m) while
no hand comes within 0.30 m of any previously listed joint. Regeneration took Pantera contacts
16/86 (stale table) -> 85/86; rotsm_843|rotsm_844 remains ungated (min hand gap 0.509 m, named in
proof/lane3-contacts-20261221/gate.json), never hand-tooled.
"""
import json, os, sys
import numpy as np
from scipy.spatial.transform import Rotation as R

CONTACT_MAX = 0.30  # m; T7 hand-to-receiver gap in the grabs is 0.12-0.23 m (throw-pose-fix README)
HANDS = ['LeftHand', 'RightHand']
GRAB = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm',
        'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg',
        'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']


def fk_all(J, prest, clip):
    n = max(len(v) for v in clip['rot_xyzw'].values())
    n = max(n, len(clip['root_t']))
    out = []
    for f in range(n):
        P, G = {}, {}
        for j in J:
            nm, p = j['name'], j['parent']
            arr = clip['rot_xyzw'].get(nm)
            q = arr[min(f, len(arr) - 1)] if arr else [0, 0, 0, 1]
            L = R.from_quat(q)
            if p is None:
                G[nm] = L; P[nm] = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)], float)
            else:
                G[nm] = G[p] * L; P[nm] = P[p] + G[p].apply(np.array(j['rest']) - np.array(prest[p]))
        rt = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)], float); h = P['Hips']
        # pair frame (fwd, up, lat) exactly as compare.py / t7PairPos
        out.append({k: np.array([rt[0] + (v[2] - h[2]), v[1], rt[2] + (v[0] - h[0])]) for k, v in P.items()})
    return out


def pairs_in(obj, acc):
    if isinstance(obj, dict):
        m, r = obj.get('motion'), obj.get('receiver')
        if isinstance(m, dict) and isinstance(r, dict) and m.get('key') and r.get('key'):
            acc.add((m['key'], r['key']))
        for v in obj.values(): pairs_in(v, acc)
    elif isinstance(obj, list):
        for v in obj: pairs_in(v, acc)


def main(kd):
    sk = json.load(open(os.path.join(kd, 'skeleton.json'))); J = sk['joints']; prest = {j['name']: j['rest'] for j in J}
    td = os.path.join(kd, 'throws'); pairs = set(); pairs_in(json.load(open(os.path.join(td, 'pairs.json'))), pairs)
    cache, out = {}, {}
    for mk, rk in sorted(pairs):
        try:
            for k in (mk, rk):
                if k not in cache: cache[k] = fk_all(J, prest, json.load(open(os.path.join(td, k + '.json'))))
        except FileNotFoundError:
            continue
        A, B = cache[mk], cache[rk]; n = min(len(A), len(B)); rows = {h: [] for h in HANDS}
        for f in range(n):
            for h in HANDS:
                best = None
                for g in GRAB:
                    d = float(np.linalg.norm(A[f][h] - B[f][g]))
                    if best is None or d < best[0]: best = (d, g)
                if best[0] < CONTACT_MAX:
                    off = A[f][h] - B[f][best[1]]
                    rows[h].append([f, best[1], round(float(off[0]), 4), round(float(off[1]), 4), round(float(off[2]), 4), round(best[0], 4)])
        if any(rows.values()): out[mk + '|' + rk] = rows
    doc = {'format': 'wh-t7-throw-contacts-1', 'contact_max_m': CONTACT_MAX, 'fields': ['t7_frame', 'receiver_joint', 'd_fwd', 'd_up', 'd_lat', 'gap_m'],
           'tool': 'tools/anim/t7_throw_contacts.py', 'pairs': out}
    p = os.path.join(td, 'contacts.json'); json.dump(doc, open(p, 'w'), separators=(',', ':'))
    print('wrote', p, len(out), 'pairs', os.path.getsize(p), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'game/assets/anim/t7/king')
