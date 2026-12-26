# Rig Fix Six — Round 2 (owner verdict 2026-12-26)

Owner verdict on round 1: Slice more broken/stretched legs+arms; Dio fixed,
get animations/attacks on him; Diablo head/torso good, arms+legs squashed
skin/bone weights; Dorowani head/torso better, arms+legs glitches; Charger
skin/weight mapping really broken but closer; Deathfang closer, legs good,
torso/head/arms fixes.

Method (industry, no shortcuts): measured diagnosis per fighter, landmark
pivot refit, side-gated segment/axial reweight + mesh-graph diffusion
smoothing, IBM recompute (exact inverse), segment-direction anim retarget,
topology/indices/UV/materials/textures preserved, Blender 4.2.3 +
glTF-Transform/meshoptimizer. Proof: docs/proof/rig-fix-six-r2/ individual
PNGs (Blender Cycles software render, not in-engine; dynamic-clean stays
19/83 until in-engine proof + owner eye verdict).

## Slice
Left arm swept back in bind (elbow-bin z -0.127 vs right ~0), R1 weights
exp1.8-sharpened with bicep->ForeArm bleed, unanimated fingers carried claw.
Fixed per-bin arm straighten (z -0.127->-0.032), exp0.8 soften, axial limb
weights, claw rigid to Hand, finger-curl propagation (26 joints).
Gate: strain p95 1.266->1.203 / f40 1.383->1.278, p99.9 37.6->16.3,
IBM err <=6.7e-8, zero-weight 0, side bleed 0, indices/UV hash-identical.
Limit: fused-leg sheet remains f40/f60 (3,595 seam tris, topology-preserved;
needs seam split/morph owner decision); left bicep thick; skull bind yaw ~45deg.

## Deathfang
Extreme pose deltas authored (Head 88deg, L ForeArm 176deg), retarget
variants measured worse, pose kept; stretch was weights (chain on
Palm/Thumb, Neck mass 4,269). Chain rigid ForeArm/Hand, upper-body
adjacency smoothing x10, legs below y0.8 untouched (owner: legs good),
IBM err 0.9->6.1e-8. Gate: Battle p95 1.829->1.667 p99 4.97->3.79,
Skill_03 p95 1.976->1.689, zero-mass none, bleed 0. Limit gt1.5 still 6.3%.

## Diablo
A-pose bind + absolute T-template Idle = double-rotation squash; elbow
pivot 7cm above centerline; arm 33% thumb-dominant; hakama 95% Hips;
feet 63% Toe; Hips travel ~1m. Head/torso preserved (348,528 verts
untouched), arm pivots refit to measured centerline, side-gated reweight
(Shoulder zero, fingers wrist-gated, hakama Hips->leg max 0.85), segment
retarget, Hips pinned, R2_limb_test clip. Gate: IBM 9.46e-8, arm dominant
Arm39/ForeArm28/Hand33% thumb gone, pants Hips95->71%+Leg28%, feet Foot66%.
Limit: bank clips need same segment retarget; root travel discarded.

## Dorowani
R1 premultiply destroyed boxing guard; clip faces -Z vs mesh +Z; undriven
joints carried limb mass; hand 42% ForeArm. Head/torso preserved
(1,204,390 verts), reweight + undriven folded to core, retarget from
original clean-wave clip + yaw-180, R2_limb_test. Gate: IBM 5.55e-8,
arm ForeArm49/Arm24/Hand23%, core zero-mass 0. Limit: rear-leg hip/shell
crumple in boxing extremes; claw digits follow Hand.

## Charger
381 shells; R1 weights torso mush (Hips dominant 188k torso verts, Neck 0,
no smoothing); leg pivots 9-11cm behind centreline; thumb pivots off
geometry. Axial-window anatomical field + 70-iter mesh-graph diffusion
(2.96M->3.70M edges), rigid hair/star/briefs, pivot centreline fixes,
IBM recompute, Idle retarget. Gate: IBM 5.9e-08, zero-mass 0/49, edge
weight-grad p99 0.192->0.109, hash-identical indices/UV/materials/images.
Facing -Z. Limit: cloth/hair streaking at extremes; bank not baked.

## Dio — animations + attacks
Held Dio=Akuma set: t7/mrx stance 643f kamae, t3/akuma 20 slots,
t7/mrx moves.pack 40 moves/26 attacks. R1 skeleton was posed stance vs
symmetric bind mesh (Hips mass 376k) — refit first: Ry180 facing +Z
centred, L/R anatomical, 66 pivots measured centrelines, field+diffusion
reweight (Hips 376k->49.6k), CMU clip removed. 46 clips baked/retargeted
with game t3anims.js math, extras.wh_source provenance. Gate: IBM 5.7e-08,
bind-recon 1.32e-07, bleed 0, 6 distal finger zero-mass disclosed.
UNMAPPED explicit: b+2, d/f+1+2, b+1, 1+2+3+4, (4),3, (d/f+1),1/2, WR4,
WR1+2; 119/159 rows beyond pack; signatures Crime Scene + Hunger/Raging
Demon pending-gpu-retarget. No generic fallback. Facing/L-R change lands
with this model.

GLBs larger than R1 (dequantized float positions, meshopt). In-engine
recapture + owner verdict owed for all six.

— Muse Cape
