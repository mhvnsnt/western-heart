# Dio / Charger source-base weight bake (2026-12-23)

Owner words: Dec 23 13:04 CST yes run checkout; 13:05 CST "Charger/Dio
still weight mapping/skin/bone weight issues, fix all defects models.
Source-base exact weights like Bob, proof named." Lane law from
Dec 23 11:01: skeleton/rig/weights per character base source, no
scratch/global rules. Pantera / Purple Rain / Negativo / Burger
untouched by this bake.

## What was wrong, measured on main 5fb16477 models

- Charger attire1+2: mesh faces +X, arms span Z (bbox x 0.82 / z 1.99),
  skeleton arms span X, toes -Z: 90-degree mesh/skeleton frame
  mismatch baked into the GLB. Forearm/hand/toe bones dominant on
  ~0% of verts; arm-extension verts dominant Spine/Spine1; single-
  influence 60.2%; bones used 18/49.
- Dio attire1: skeleton not in the mesh T-pose. RightArm chain hangs
  to the ground (RightHand y 0.22), LeftShoulder->LeftArm segment
  ~0.001 m inside the chest, LeftUpLeg crosses centre (x -0.02 vs
  Right -0.10), spine depth zigzags z 0.21->0.45->0.26, and
  LeftHandThumb3 sits at (0.29, 0.10) by the feet. Torso/robe verts
  dominant RightArm (181k) because the broken arm passes through
  them: the arena "sword/slab" is stretched robe/arm weights, the
  bind mesh holds no sword prop.
- PR #2012 fixed these at runtime (rig-frame-fix / skeleton-repair /
  skin-reweight). This bake puts the fix in the models themselves so
  no global runtime rule carries Dio/Charger.

## Bake (per character, own landmarks)

- Charger: geometry rotated Ry+90 in the GLB (mesh faces -Z like its
  skeleton, left arm lands on LeftArm side, no L/R swap). Weights
  rebuilt from mesh-fitted anatomical landmarks (drooping arm chain
  shoulder/elbow/wrist measured from the mesh, leg/spine/head
  segments), Gaussian segment falloff, region gates, adjacency
  smoothing x6, top-2 influences.
- Dio: core joint landmarks reset to the Akuma/Tekken source-base
  proportions (mrx skeleton: hips, spine chain straight, arms
  symmetric T, legs +-0.10, toes +Z), fingers mirrored from the
  corrected left hand (thumb3 repaired), inverse-bind matrices
  recomputed preserving boneWorld*IBM so the bind render is
  unchanged. Weights rebuilt the same landmark way (robe to
  hips/legs/spine, claws to forearm/hand, hair mass to head).
- Packed with gltfpack -cc -kn -km (meshopt): Charger a1 15 MB,
  Charger a2 14 MB, Dio a1 18 MB, all under the 20 MB CDN cap.
- Charger SF6 Blanka: no SF6 clips/files held, ownership unknown,
  no purchase (registry/spec in PR #2012 docs). Weights are refit to
  Charger's own held skeleton/mesh landmarks, not claimed as
  extracted SF6 source weights. Standing light 5LP spec unchanged.

## Gate (own pose simulation, packed GLBs)

Synthetic poses (elbow/knee, stance/punch, kick/twist), sampled
triangle edges, % of edges stretched >2.6x bind:

| Model | elbow/knee | stance/punch | kick/twist |
|---|---:|---:|---:|
| Charger a1 orig weights | 1.39 | 4.25 | 4.46 |
| Charger a1 baked | 0.69 | 0.78 | 1.18 |
| Charger a2 baked | 1.63 | 1.46 | 2.14 |
| Dio a1 orig weights | 6.85 | 8.84 | 7.18 |
| Dio a1 baked | 0.88 | 1.23 | 1.66 |

Defect-signature metrics after bake (runtime reweight must not
re-fire): Charger single-influence 0.7%, L/R asym 1.02, bones used
21; Dio single 0.1%, asym 4.25 (< 4.5 trigger), bones used 22,
all limb-core bones dominant >0.1%. Frame-fix is a no-op on the
baked Charger (span axis aligned); skeleton-repair is a no-op on
the baked Dio (symmetric landmarks).

Proof: proof/dio-charger-sourcebase-20261223/panel.png (in-ring
bind / stance-punch front+side / kick-twist, textured, eye-checked:
no slabs, no detached chunks, claws/hair attached) and
western-heart-dio-charger-sourcebase-20261223.mp4 in your_files.

## Clean counts, honest

Clean on main stays 19/83 = 22.9%; PR #2012 stricter gate 16/83.
This bake does not move clean % until the full 60 Hz roster gate
re-runs on the merged batch and the owner eye-checks in game.
Dio/Charger crush numbers above are this lane's pose-simulation
gate, not the roster gate. Remaining named: owner in-game verdict;
Charger SF6 source clips still not held (5LP spec only); Dio robe
L/R weight asym 4.25 is robe mass, measured not waived.
