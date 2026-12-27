# Diablo clean-80 combined — R6 self-collision + stance fix (2026-12-26)

Owner V verdict 2026-12-26: Dorowani/Charger/Diablo ~80% complete, still
broken; Diablo closest to clean, far arm phasing through body; industry
automation, clean like source, no shortcuts. Diablo lane only. Approved
Slice/Dio/Deathfang-eye untouched. Staged only — NOT pushed; parent batches
into PR #2187 (branch `rig-fix-six-20261226`, head `d2b65e0`).

## Combined best (conflict resolved, measured)
Base = PR #2187 R6 Diablo plain master (989,472 verts / 53 joints / 3 clips).
The staged stance-fix and R6 conflicted: stance guard raised hands to
1.141/0.959 m but pulled them to the centreline (lead hand z −0.018), inside
the torso capsule (r 0.168 + arm 0.055 = 0.223 m); R6 kept the far arm out
(RightFore clearance +0.026 m, rear hand fwd +0.168 m / 0.963 m) but the lead
guard stayed low (0.993 m) and head pitched −11°.

Combined fix, automated (FK least-squares constant world-delta rotations,
mid-frame optimised, applied all 90 frames; clip motion preserved):
- Head: exact stance-lane delta 9.6° → pitch −11° → **−1.8°**, yaw 87.5°
  from +Z (opponent +X, screen-right from +Z proof camera).
- Guard targets capsule-safe: lead hand (0.46, 1.141, −0.27), lead elbow
  (0.30, 0.99, −0.30), rear hand (0.18, 0.963, 0.23), rear elbow
  (−0.01, 0.93, 0.31). Deltas LeftArm 17.9° / LeftForeArm 14.4° /
  RightArm 3.1° / RightForeArm 1.0°. Result mid-frame hands
  **1.137 / 0.962 m**, lead fwd 0.444 m, rear fwd 0.163 m, stagger 0.906 m.
- Hair: stance-lane interior weight diffusion (boundary ring ≤2 fixed,
  micro-bleed cleanup; 114,446 verts) on the R6 base — position/joint arrays
  verified identical between lanes before transplant.
- Full R6 CCD re-solve measured and NOT re-run: its shoulder-to-hand capsule
  push undoes the guard raise (lead hand 1.137 → 1.037 m). Guard targets are
  already capsule-safe; worst-frame clearance verified instead.
- Geometry/topology/UV/texture/material/skeleton untouched.

## Automated defect audit (before → after)
Full audit script + JSON in `docs/proof/diablo-clean80/gate.json`
(weights/topology/seams/strain/capsule+mesh collision/facing/grounding,
all 3 clips, full edges):
| metric | R6 base | combined |
|---|---|---|
| capsule RightFore–torso worst | +0.026 m | **+0.032 m** |
| capsule LeftFore–torso worst | +0.154 m | **+0.170 m** |
| capsule LeftUpper–torso worst | +0.029 m | **+0.035 m** |
| capsule RightUpper–torso worst (f86) | −0.042 m | −0.039 m (named below) |
| mesh RightFore→torso min (f45/f86) | 0.078/0.079 m | **0.085/0.083 m** |
| mesh RightHand→torso min (f45) | 0.122 m | **0.127 m** |
| mesh RightUpper→torso min / p1 | 0.5 mm / 2.8 mm | 0.3–0.6 mm / 2.5 mm (contact, no penetration) |
| stance strain p95 / frac>1.5 | 1.447 / 0.0456 | **1.445 / 0.0454** |
| stance hair frac>1.5 | 0.0448 | **0.0433** |
| idle strain p95 / frac>1.5 | 1.346 / 0.0372 | **1.345 / 0.0370** |
| head pitch / hands | −11° / 0.993,0.963 m | **−1.8° / 1.137,0.962 m** |
| grounding stance ymin (all frames, sampled) | −0.4..0.0 mm | −0.4..0.0 mm |
| arm↔leg weight bleed >15% | 0 verts | 0 verts |
| channel max frame step (stance) | 3.06° | 2.96°, quat norms clean |

RightUpper capsule −0.039 m is the proximal shoulder segment inside the
torso radius (shoulder joint is anatomical inside that capsule; forcing it
out wings the elbow). Mesh-level check shows contact only (min 0.3–0.6 mm,
2.8% of upper-arm verts <5 mm from torso verts, f86 proof arm visually
outside body). Named, not hidden.

Measured and REJECTED (would regress): coincident-seam weight harmonisation
(8,343 groups L1>0.1 — these are hair strand contacts/layered shells, not UV
seams; averaging tears: stance strain p95 1.443→1.546), tiny-weight prune
<0.01 (529k slots are source smoothing; p95→1.460), aggressive hair
reweighting (stance lane: boundary strain 5.5%→40%).

Source topology limits (unchanged, clean-source preserved): 1,884,535 tris,
10,575 degenerate (0.56%), 92,955 boundary edges, 0 non-manifold, 0 isolated
verts, normals/UV clean. Hair = 225,538 verts / 2,728 strand shells;
inter-shell gaps remain — cannot close without topology change. Hair ymin
−0.4 mm sampled in stance (source length reaching ground in crouch).

## Ship + proof
Ship GLB prune + quantize + EXT_meshopt_compression QUANTIZE,
27,178,972 B, sha256 `9899af02…`, decode-verified (989,472 verts / 53
joints / 3 clips). Proof Blender 4.2.3 Cycles 800×1000, 32 samples, full
source geometry from the decode-verified ship copy, no decimation/
point-splat/flat-fill, ground disc proof-only:
`docs/proof/diablo-clean80/diablo-clean80-{front,three-quarter,f86}.png`
(front = +Z camera, opponent screen-right; 3/4 azimuth 38° toward +X).
Registry `game/data/diablo-clean80-20261226.json`, gate
`game/tests/diablo-clean80.test.mjs`.

## Honest limits / owed
Blender software proof, not in-engine; owner eye verdict + in-engine capture
owed. Dynamic-clean count unchanged (no claim). Guard/head correction is
measured correction over the real T7 Heihachi clip, fingers keep bind curl.
Hair shell gaps + degenerate source tris remain. Runtime stance wiring and
Attire2 still parent/owner. Dorowani/Charger lanes separate.

— Muse Cape
