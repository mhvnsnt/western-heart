# Rin hand/finger weight fix v14 — 2026-12-23

Owner: skin/bone weights on hands/fingers stretch and distort them.

## Measured root causes (v12/v13, from the mesh)
1. Finger joints/bands were invented at x=-0.024..+0.024, segment |z| to
   0.511. Actual Tripo hand: x=-0.104..-0.014 (arm centreline x~-0.057,
   not 0), fingertips |z|=0.472. Measured bands (x-histogram dips at
   -0.086/-0.067/-0.049; thumb separated by gap at x=-0.037): index
   -0.043, middle -0.058, ring -0.076, pinky -0.095, thumb -0.025.
   Knuckles |z|~0.44; thumb tip 0.430, pinky tip 0.460, middle/ring 0.472.
2. Gaussian bands (sigma 0.0075) evaluated ~5e-6 at the real hand, then
   dense renormalisation inflated them to ~100%: whole finger mass on
   thumb1 (4714/4833; index1 6/7; middle/ring/pinky 0).
3. Arm blend faded radially from invented axis x=0, so outer fingers kept
   old v11 weights while inner hand got v12: weight seam across hand.
4. Hand pivot at x=0, outside palm centre x=-0.058: wrist rotation
   orbited the hand instead of rotating it.

## Fix
- Hand/finger pivots moved to measured palm/finger centres (node
  translations + IBMs; 73 joints, names unchanged).
- Partition-of-unity weights: forearm/forearmTwist -> hand across wrist
  |z|=0.398-0.422; hand -> fingers 0.436-0.448 (thumb 0.410-0.418);
  finger bands = normalised softmax over measured centres (sigma 0.006);
  per-finger segment partitions at measured joints. Full strength across
  hand width; blend to v13 only at proximal edge 0.385-0.398.
- `finger_curl` clip added (curl/hold/release 1.6s) on measured pivots.
  `kunimitsu_stance` channels untouched.
- Includes v13 armpit weights (built on v13 GLB; v13 PR may land
  separately — this GLB already contains it). Outside hand region
  weights byte-identical to v13. Tripo topology/texture preserved.

## Audit (hand-region edge strain, 200k sampled faces)
| pose | v13 p50/p95 | v14 p50/p95 | edges>50% v13->v14 |
|---|---|---|---|
| stance f0 | 0.068 / 3.31 | 0.001 / 0.447 | 62,584 -> 8,337 |
| stance f32 | 0.068 / 3.31 | 0.001 / 0.442 | 62,389 -> 8,132 |
| stance f64 | 0.068 / 3.30 | 0.001 / 0.448 | 62,606 -> 8,359 |
| finger curl 40deg | 0.075 / 3.33 | 0.030 / 0.545 | 63,120 -> 11,912 |

Finger mass now distributed across all 15 finger joints per hand
(was thumb1 only). Residual p95 from degenerate micro-edges + extreme
wrist bend; corrective morphs not yet.

Proof: docs/proof/rin-hand-before-after.png,
rin-kunimitsu-v14-animated.gif (software render, not in-engine).
GLB: roster/rin/source/rin-kunimitsu-rigged-v14.glb.part00..14
(cat parts > rin-kunimitsu-rigged-v14.glb), manifest alongside.
Build: docs/build_hand_fix.py. Gate: game/tests/rin-hand-v14.test.mjs.

Honest owed: in-engine capture + owner eye verdict; other Kunimitsu
clips need finger channels authored on the measured pivots.

— Muse Cape
