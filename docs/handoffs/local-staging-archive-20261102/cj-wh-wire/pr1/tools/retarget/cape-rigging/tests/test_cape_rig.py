#!/usr/bin/env python3
"""Proof tests for tools/retarget/cape-rigging/cape_rig.py (stdlib unittest).

Synthetic data only -- no Cape Jones mesh, no WH GLB, no Blender.
  * A T-pose point cloud (CJ Z-up, feet at z=0, ~0.925 m) built from discs
    with CJ-like radii (thigh bulge, knee pinch, calf bulge, ankle pinch).
  * The WH 52-template joint subset (exact head/tail values from
    tools/auto_rig/backends/skeleton_template.json, 1.8 m, Y-up).
  * A small cage-vertex set around the WH skeleton.
"""
import math, os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from cape_rig import (detect_joints, fit_blenrig_guides, warp_bones,
                      cage_weights, vdist, qapply, vnorm)

def disc_points(cx, cy, z, r, step=0.01):
    pts = []
    n = int(2*r/step) + 1
    for i in range(-n, n+1):
        for j in range(-n, n+1):
            x, y = cx + i*step, cy + j*step
            if (x-cx)**2 + (y-cy)**2 <= r*r:
                pts.append((x, y, z))
    return pts

def leg_radius(z):
    if z >= 0.30: return 0.055   # thigh
    if z >= 0.24: return 0.030   # knee pinch
    if z >= 0.10: return 0.045   # calf
    if z >= 0.06: return 0.025   # ankle pinch
    return 0.040

def synthetic_cj_mesh():
    pts = []
    z = 0.0
    while z <= 0.925:
        if z <= 0.50:
            for sx in (0.07, -0.07):
                pts.extend(disc_points(sx, 0.0, round(z, 3), leg_radius(z)))
        if 0.52 <= z <= 0.85:
            pts.extend(disc_points(0.0, 0.0, round(z, 3), 0.13))
        if z >= 0.86:
            pts.extend(disc_points(0.0, 0.0, round(z, 3), 0.07))
        z = round(z + 0.01, 3)
    # feet: forward (-Y) plates at the floor, only below z=0.03
    for sx in (0.07, -0.07):
        for i in range(-3, 4):
            for j in range(-15, 6):
                pts.append((sx + i*0.01, j*0.01, 0.01))
    return pts

WH = {
    'Hips': ((0, 0.95, 0), (0, 1.02, 0)), 'Spine': ((0, 1.02, 0), (0, 1.15, 0)),
    'Spine1': ((0, 1.15, 0), (0, 1.28, 0)), 'Spine2': ((0, 1.28, 0), (0, 1.38, 0)),
    'Neck': ((0, 1.38, 0), (0, 1.48, 0)), 'Head': ((0, 1.48, 0), (0, 1.68, 0)),
}
for side, sgn in (('Left', 1), ('Right', -1)):
    WH[side+'Shoulder'] = ((sgn*0.05, 1.42, 0), (sgn*0.16, 1.42, 0))
    WH[side+'Arm'] = ((sgn*0.16, 1.42, 0), (sgn*0.30, 1.42, 0))
    WH[side+'ForeArm'] = ((sgn*0.30, 1.42, 0), (sgn*0.44, 1.42, 0))
    WH[side+'Hand'] = ((sgn*0.44, 1.42, 0), (sgn*0.52, 1.42, 0))
    WH[side+'HandThumb1'] = ((sgn*0.46, 1.42, -0.06), (sgn*0.49, 1.42, -0.06))
    WH[side+'UpLeg'] = ((sgn*0.09, 0.95, 0), (sgn*0.09, 0.55, 0))
    WH[side+'Leg'] = ((sgn*0.09, 0.55, 0), (sgn*0.09, 0.12, 0))
    WH[side+'Foot'] = ((sgn*0.09, 0.12, 0), (sgn*0.09, 0.04, -0.14))

class TestCapeRig(unittest.TestCase):
    def test_detect_joints(self):
        J = detect_joints(synthetic_cj_mesh())
        # legs: hips near the crotch, knees in the pinch band, ankles low
        self.assertAlmostEqual(J['hip_L'][0], 0.07, delta=0.02)
        self.assertAlmostEqual(J['hip_R'][0], -0.07, delta=0.02)
        self.assertTrue(0.44 < J['hip_z'] < 0.54, J['hip_z'])
        self.assertTrue(0.20 < J['knee_L'][2] < 0.32, J['knee_L'])
        self.assertTrue(0.03 < J['ankle_L'][2] < 0.11, J['ankle_L'])
        self.assertTrue(J['toe_L'][1] < -0.10, J['toe_L'])   # toe is forward (-Y)
        self.assertTrue(J['heel_L'][1] > J['toe_L'][1], J['heel_L'])
        self.assertTrue(0.55 < J['chest_z'] < 0.70, J['chest_z'])
        self.assertTrue(J['waist_z'] < J['chest_z'] and J['waist_z'] > J['hip_z'])

    def test_fit_guides(self):
        guides = fit_blenrig_guides(WH)
        # CJ's fit produces 87 guides. This WH adaptation produces 86: the
        # 87th is face_mstr_str, which has no WH 52-template counterpart
        # (WH face is MB-Lab morphs, not bones) and is listed as unmapped
        # in cape_rig_map.json. Torso 10 + per-side limbs/poles/fingers 38.
        self.assertEqual(len(guides), 10 + 2*(14 + 24), len(guides))
        for got, want in zip(guides['master_torso_str'][0], (0.0, 0.93, 0.0)):
            self.assertAlmostEqual(got, want)
        self.assertEqual(guides['master_torso_str'][1], (0.0, 1.28, 0.0))
        self.assertEqual(guides['shoulder_str_L'][0], (0.05, 1.42, 0.0))
        self.assertEqual(guides['shoulder_str_L'][1], (0.30, 1.42, 0.0))
        # elbow pole behind the elbow (WH +Z), knee pole in front (-Z)
        self.assertTrue(guides['elbow_pole_str_L'][0][2] > 0.20)
        self.assertTrue(guides['knee_pole_str_L'][0][2] < -0.20)
        for name, (h, t) in guides.items():
            self.assertTrue(all(math.isfinite(c) for c in h + t), name)
            self.assertGreater(vdist(h, t), 0.0, name)

    def test_warp(self):
        guides = fit_blenrig_guides(WH)
        # un-fitted rest: the same guides at 0.9x height (a raw BlenRig biped
        # scaled to the character, CJ fit step 0)
        rest = {n: ((h[0], h[1]*0.9, h[2]), (t[0], t[1]*0.9, t[2])) for n, (h, t) in guides.items()}
        bones = dict(WH)
        bones.update({n: rest[n] for n in guides})
        warped = warp_bones(bones, rest, guides)
        for n in guides:
            self.assertEqual(warped[n], guides[n], n)
        # a non-guide bone moves (it is warped by its nearest guide)
        self.assertNotEqual(warped['Spine'], WH['Spine'])
        for name, (h, t) in warped.items():
            self.assertTrue(all(math.isfinite(c) for c in h + t), name)

    def test_cage_weights(self):
        bones = {'pelvis': ((0, 0.95, 0), (0, 1.02, 0)),
                 'head': ((0, 1.48, 0), (0, 1.68, 0)),
                 'upperarm_L': ((0.16, 1.42, 0), (0.30, 1.42, 0)),
                 'thigh_L': ((0.09, 0.95, 0), (0.09, 0.55, 0))}
        locked = {'head'}
        verts = [(0.0, 1.60, 0.0),   # inside the head segment -> locked 1.0
                 (0.20, 1.42, 0.0),  # near the upper arm
                 (0.09, 0.75, 0.05)] # near the thigh
        w = cage_weights(bones, verts, locked)
        self.assertEqual(w[0], {'head': 1.0})
        for wi in w:
            self.assertLessEqual(len(wi), 4)
            self.assertAlmostEqual(sum(wi.values()), 1.0, places=6)
        self.assertEqual(max(w[1], key=w[1].get), 'upperarm_L')
        self.assertEqual(max(w[2], key=w[2].get), 'thigh_L')

if __name__ == '__main__':
    unittest.main(verbosity=2)
