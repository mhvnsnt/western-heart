#!/usr/bin/env python3
"""Head-to-head: TKMovesets2 (tkm_pose JSON) vs a WH bake-cache clip (wh-anim/1) for the same T7 clip.
Per frame: FK the WH clip on skeleton.json, rigid-fit the TKM2 mannequin joints (hips-relative) and report the residual,
plus the root_t (hips) mapping. 0.000 m residual = WH body pose identical to the community decoder + applier.
usage: compare_bake.py TKM.json WH_CLIP.json SKELETON.json"""
import json, sys
import numpy as np
from scipy.spatial.transform import Rotation as R
tk, wh, sk = (json.load(open(p)) for p in sys.argv[1:4])
J = sk['joints']; rest = {j['name']: np.array(j['rest']) for j in J}; par = {j['name']: j['parent'] for j in J}
T7 = {'Hips': 'Hip', 'Spine': 'Spine1', 'Chest': 'Spine2', 'Neck': 'Neck', 'Head': 'Head'}
for s, t in (('Left', 'L'), ('Right', 'R')):
    for a in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot'): T7[s + a] = t + '_' + a
def fk(f):
    G, P = {}, {}
    for j in J:
        n, p = j['name'], par[j['name']]; L = R.from_quat(wh['rot_xyzw'][n][f]).as_matrix()
        if p is None: G[n], P[n] = L, np.array(wh['root_t'][f])
        else: G[n], P[n] = G[p] @ L, P[p] + G[p] @ (rest[n] - rest[p])
    return P
def kabsch(X, Y):
    U, S, Vt = np.linalg.svd((Y - Y.mean(0)).T @ (X - X.mean(0))); D = np.eye(3)
    if np.linalg.det(U @ Vt) < 0: D[2, 2] = -1
    return U @ D @ Vt
names = tk['joint_names']; keys = list(T7); worst = 0.0; rots = []
for f in range(len(tk['frames_data'])):
    P = fk(f); tj = tk['frames_data'][f]['j']
    X = np.array([tj[names.index(T7[k])] for k in keys]); Y = np.array([P[k] for k in keys])
    X0, Y0 = X - X[0], Y - Y[0]; Rm = kabsch(X0, Y0); worst = max(worst, float(np.abs((Rm @ X0.T).T - Y0).max())); rots.append(Rm)
print(json.dumps({'frames': len(rots), 'body_max_residual_m': round(worst, 6),
                  'body_rotation_f0': np.round(rots[0], 3).tolist(),
                  'hips_tkm_f0': tk['frames_data'][0]['j'][names.index('Hip')], 'hips_wh_f0': wh['root_t'][0]}))
