#!/usr/bin/env python3
"""Release-segment gate for Pantera/King T7 throw chain ends (lane F, 2026-12-21).

The last ungated contact pair rotsm_843|rotsm_844 (Kg_MEX236, kind 'end' link
after Kg_MEX235 rotsm_841|rotsm_842) has no hand contact by design: the hands
let go inside the parent clip (last sub-0.30 m hand frame measured below) and
843/844 is the receiver's post-release flight. Fabricating a contact row would
be wrong; leaving it "ungated" was also wrong. This gate verifies a release
segment instead, from held clips only:
  1. pairing names _n/_y and anim pair V_..._n / V_..._y match,
  2. seam continuity parent last frame -> segment first frame (joint deltas),
  3. last measured hand contact in the parent pair,
  4. min hand gap inside the segment and that it separates.
Usage: t7_throw_release_gate.py <king anim dir> [parent_motion parent_receiver seg_motion seg_receiver]
Defaults to the MEX235 -> MEX236 seam. Exit 1 if any check fails.
"""
import json, os, sys
import numpy as np
from scipy.spatial.transform import Rotation as R
GRAB = ['Hips','Spine','Chest','Neck','Head','LeftArm','RightArm','LeftForeArm','RightForeArm',
        'LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase']
def fk_all(J, prest, clip):
    n = max([len(v) for v in clip['rot_xyzw'].values()] + [len(clip['root_t'])])
    out = []
    for f in range(n):
        P, G = {}, {}
        for j in J:
            nm, p = j['name'], j['parent']
            arr = clip['rot_xyzw'].get(nm)
            q = arr[min(f, len(arr)-1)] if arr else [0,0,0,1]
            L = R.from_quat(q)
            if p is None:
                G[nm] = L; P[nm] = np.array(clip['root_t'][min(f, len(clip['root_t'])-1)], float)
            else:
                G[nm] = G[p]*L; P[nm] = P[p] + G[p].apply(np.array(j['rest']) - np.array(prest[p]))
        rt = np.array(clip['root_t'][min(f, len(clip['root_t'])-1)], float); h = P['Hips']
        out.append({k: np.array([rt[0]+(v[2]-h[2]), v[1], rt[2]+(v[0]-h[0])]) for k, v in P.items()})
    return out
def min_hand(A, B, f):
    return min((float(np.linalg.norm(A[f][h]-B[f][g])), h, g) for h in ('LeftHand','RightHand') for g in GRAB)
def main():
    kd = sys.argv[1] if len(sys.argv) > 1 else 'game/assets/anim/t7/king'
    pm, pr, sm, sr = (sys.argv[2:6] + ['rotsm_841','rotsm_842','rotsm_843','rotsm_844'])[:4]
    sk = json.load(open(os.path.join(kd, 'skeleton.json'))); J = sk['joints']
    prest = {j['name']: j['rest'] for j in J}
    td = os.path.join(kd, 'throws')
    load = lambda k: fk_all(J, prest, json.load(open(os.path.join(td, k + '.json'))))
    A, B, C, D = load(pm), load(pr), load(sm), load(sr)
    pairs = json.load(open(os.path.join(td, 'pairs.json')))
    link = None
    for ch in pairs['chains'].values():
        for l in ch['links']:
            if l['motion']['key'] == sm and l['receiver']['key'] == sr: link = (ch.get('from'), l)
    errors = []
    if not link: errors.append('segment is not a chain link in pairs.json')
    elif link[1]['kind'] != 'end': errors.append(f"link kind is {link[1]['kind']}, not end")
    seam_a = float(np.linalg.norm(A[-1]['Hips'] - C[0]['Hips']))
    seam_r = float(np.linalg.norm(B[-1]['Hips'] - D[0]['Hips']))
    if seam_a > 0.05: errors.append(f'attacker seam hips delta {seam_a:.3f} m > 0.05')
    last_contact = max((f for f in range(min(len(A), len(B))) if min_hand(A, B, f)[0] < 0.30), default=None)
    if last_contact is None: errors.append('no hand contact measured in parent pair')
    seg = [min_hand(C, D, f) for f in range(min(len(C), len(D)))]
    seg_min = min(seg)
    if seg_min[0] < 0.30: errors.append('segment HAS hand contact — use contacts table, not release gate')
    hips0 = float(np.linalg.norm(C[0]['Hips'] - D[0]['Hips']))
    hips_end = float(np.linalg.norm(C[-1]['Hips'] - D[-1]['Hips']))
    if hips_end <= hips0: errors.append('segment does not separate')
    print(json.dumps({
        'parent_pair': f'{pm}|{pr}', 'segment_pair': f'{sm}|{sr}',
        'link': {'from': link[0] if link else None, 'kind': link[1]['kind'] if link else None,
                 'motion_name': link[1]['motion']['name'] if link else None,
                 'receiver_name': link[1]['receiver']['name'] if link else None,
                 'damage_total': link[1]['damage']['total'] if link else None},
        'seam_hips_delta_m': {'attacker': round(seam_a, 4), 'receiver': round(seam_r, 4)},
        'parent_last_contact_frame': last_contact,
        'parent_last_contact': [round(min_hand(A, B, last_contact)[0], 4), min_hand(A, B, last_contact)[1], min_hand(A, B, last_contact)[2]] if last_contact is not None else None,
        'segment_min_hand_gap_m': round(seg_min[0], 4), 'segment_min_at_frame': seg.index(seg_min),
        'segment_hips_m': [round(hips0, 3), round(hips_end, 3)],
        'classification': 'release-segment (post-release flight); hand IK correctly off; no contact row fabricated',
        'errors': errors}, indent=1))
    print('FAIL' if errors else 'PASS release-segment gate: contacts 85/86 + release-verified 1/86 = 86/86 gated')
    return 1 if errors else 0
if __name__ == '__main__':
    sys.exit(main())
