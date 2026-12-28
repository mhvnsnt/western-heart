# Dorowani clean-80 — Gon stance + R6 self-collision combined, automated defect sweep (2026-12-26)

Owner V verdict 2026-12-26: Dorowani/Charger/Diablo ~80% complete, still
broken in places; industry-standard automation to find/fix, clean like
source, no shortcuts/hand-tooling, preserve approved parts (Slice
perfect, Dio approved, Deathfang eye baked/locked — untouched, not in
this lane). Dorowani lane only. Not pushed by this lane; integration
lane pushes one batch onto PR #2187 (`rig-fix-six-20261226`).

## Base and combination (nothing lost)

Base = PR #2187 head `d2b65e0` Dorowani ship GLB (40,682,128 B, sha256
`219be64f…`): R5 welded-graph reweight + R6 capsule-CCD self-collision
on the boxing clip. The staged Gon stance lane was built on R5 and
conflicted with the R6 GLB; instead of choosing one, this lane
rebuilt the stance on the R6 base and kept both:

- **Gon stance added**: real decoded Tekken 3 `t3_neutral` (owner's
  disc teardown, `divmot19_gon.bin` slot 0x3, `hand_keyed=false`;
  repo bank sha256 `fbef1656…`, skeleton `3f0db6a…`) retargeted by
  world-orientation aim transport (driven joints aim primary child
  segment along source posed direction, Hips delta transport, Spine
  counter-rotated to bind world, feet levelled to bind azimuth,
  fingers/head/hands keep bind local — no source finger data).
  Clip `Stance_T3_Gon_t3_neutral`, 30f @30fps, alongside boxing +
  limb test (kept, not replaced; runtime stance selection is a
  parent/owner call).
- **R6 self-collision retained exactly**: animated boxing channels
  untouched except the zero-quaternion repair and constant-bind
  channel prune below. Worst capsule clearance (own capsule
  definition, below) LeftForeArm–torso +0.1006 m, LeftArm–torso
  +0.0750 m over all 72 frames.
- **Capsule CCD also run on the stance**: already clear everywhere
  (worst LeftArm–torso +0.0740 m), 0 rotations needed — the Gon
  crouch guard does not phase through the shell.
- **Exact grounding**: per-frame skinned-vertex ymin = 0.000 on all
  30 stance frames (shift range −0.083…−0.054 m).

## Automated defect sweep — found and fixed

Full audit of the R6 base (1,623,482 verts / 1,951,039 tris, bind
skinned height 1.800 m, ymin 0, facing +Z, left +X, joint mirror
error ≤9.4e-8 m, no NaN pos/normal/UV, no duplicate tris, seam
normal angles p99 = 0° sampled):

1. **382 zero-quaternion keys in 51 boxing channels** (fingers,
   `.001` helpers, pelvis, breast, HeadTop, Index1/Thumb1) —
   invalid glTF; strict skinning math produces NaN joint matrices
   (measured: boxing ymin/strain NaN before repair). Repaired to
   bind local rotation (their constant intended pose), hemisphere
   continuity enforced. Zero-quat keys after: **0 in all clips**.
2. **198 constant-bind channels pruned** from boxing (219 → 21
   channels: only genuinely animated joints + Hips translation).
   No visual change; ship GLB smaller despite the added stance
   clip (40,640,732 B vs 40,682,128 B).
3. **Arm↔leg skin-weight bleed**: 232 verts still carried both
   arm-group and leg-group share >15% after R6 (Hips-dominant,
   y 0.64–0.69 m hip/arm boundary). Smaller group zeroed,
   renormalized → **0**. Left/right bleed 7,700 verts measured
   all |x| ≤0.05 m centerline Hips-dominant = legitimate, untouched.
4. **280 unused verts dropped** (incl. 3 isolated welded verts),
   **1 zero-area tri dropped**, **2 tris flipped** to agree with
   vertex normals (face/vertex normal disagreement 3 → 0).
   Verts 1,623,482 → 1,623,202; tris 1,951,039 → 1,951,038.
   Geometry/UV/textures/skeleton/bind otherwise untouched.

Measured and **rejected**: welded-graph Laplacian weight smoothing
(alpha 0.25/0.5/0.75) improved stance strain p95
1.305→1.280/1.254/1.238 but worsened p99 2.207→2.333/2.828/3.229
and boxing p95 1.631→1.810/1.823/1.857. Not shipped — automation
decides, not vibes.

## Gate (decoded ship GLB, `docs/proof/dorowani-clean80/gate.json`)

Ship: prune + quantize + EXT_meshopt_compression, decode-verified
(1,623,202 verts, 5,853,114 indices, 3 anims, 73 joints), sha256
`a9848b63b6019f3e7b316ebff1e080cff4c7a51ddd2cf560d1cd317e59da35fa`.
Plain master 142,584,468 B sha256 `fd9c42bb…`.

Stance mid frame 15/30: hips (0, 0.493, −0.140), head y 1.043,
hands L (0.319, 0.529, 0.045) / R (−0.272, 0.522, 0.080), hands
forward of hips +0.185/+0.220 m, foot stagger −0.021 m (square Gon
crouch), knee stagger −0.052 m, ymin 0.000 all frames, max rotation
step 3.27°/key, edge strain (200k sampled tris, bind-skinned
baseline) p50 1.000 / p95 1.304 / p99 2.197, frac>1.5 0.0265.
Capsule clearance worst over clip: LeftArm +0.074, LeftForeArm
+0.144, RightArm +0.079, RightForeArm +0.140, hands–head
+0.327/+0.316, thigh–thigh +0.120 m. Capsules: torso Spine→Spine2
r=0.20, arm r=0.05, head r=0.14, thigh r=0.11 m (R6 radii; torso
segment choice differs from R6 lane, so absolute values differ
slightly from the R6 doc — before/after here are self-consistent).

Proof: `docs/proof/dorowani-clean80/` front / three-quarter / side,
Blender 4.2.3 Cycles 640×800, full plain GLB source (no
decimation/stride/point-splat/flat-fill), stance frame 16, ground
disc proof-only. Reading: square crouch guard, knees bent, claws
forward at belly height, head up snout toward opponent, both feet
grounded, shell clear of arms.

Registry `game/data/dorowani-clean80-20261226.json`, gate
`game/tests/dorowani-clean80.test.mjs`, pipeline
`tools/dorowani-clean80/`.

## Honest limits / owed

- Blender software proof only; in-engine capture + owner eye
  verdict owed. Dynamic-clean count unchanged by this lane.
- Gon stance is a square-on crouch guard with low hands
  (y 0.52–0.53) — the real source motion, named as-is, not a
  side-on Tekken guard. Fingers keep bind curl.
- Welded boundary edges 9,190, nonmanifold edges 3, directed-edge
  duplicates 624 remain (open shell plates / coincident shells;
  normals agree 100%, signed volume positive). Hole-filling would
  alter source geometry — not done without owner call.
- Strain p99 2.20 (stance) / 3.46 (boxing) worst-1% edges at
  extreme folds remains; smoothing measured worse (above).
- Runtime stance wiring + attire2+ not done.

— Muse Cape
