# Megami full rig fix (2026-12-23) — Muse Fringe

Owner yes Dec 23: process/run the Megami checkout anyway despite
execution risk; fix full rig/model/skeleton/bones/joints, leg/foot
weights source-exact, closeup proof, land batched [skip netlify].
Newest Megami (afro, tattoos, new face, taller 1.855 m) is the
default select model (PR #2068 wiring, included here); Jun bank on
the Parvati rig was broken (Dec 22 gate: ankles 101°/83°, knee
backward 65°).

## Root causes measured

1. **Jun TTT2 bank frame/twist.** The bank clips were baked in the
   Tekken fight frame with per-joint twist garbage: source FK ankle
   hinge angles 76–139° mean per clip (T7 banks: 5–17°), knees
   bending backward against the declared +Z facing, hips frame
   twisted so `bankFacing` turned the whole bank 180° at load.
   Segment positions/lengths were the usable source data.
2. **Parvati hierarchy.** Shin/forearm bend+twist deform bones
   (shin.twist.twk 1090, shin.bend.twk 797, forearm.bend.twk 806,
   forearm.twist.twk 494 weight units L side) were siblings of the
   shin/forearm core bones (Blender constraint rig), so in game FK
   calf/forearm weights did not follow knee/elbow bend.
   `neutral_bone` (1392 weight units, 0.15%) hung off the armature
   root, not the head. Core leg bones themselves carry 0 weight;
   tarsal/foot.twk/toe bones carry the foot, as authored.
3. **Leg gate bone pick.** `tools/anim/leg_gate.mjs` matched
   `foot.rev.L`/`toe.rev.L` helpers as the right foot/toe
   (`Foot_?R`/`Toe_?R` patterns) before `RightFoot`/`RightToeBase`.
   Exact canonical names now win; measurement only.
4. **walkFwd missing.** Jun bank had no walk-forward slot
   (12 actions bound).

## Fixes

- **Jun bank hinge-true re-bake** (`tools/anim/jun_bank_hinge_rebake.py`,
  all 12 bank clips + 114 move rows): per-clip canonical yaw chosen
  by knee-forward score; hinge-true leg/arm/torso frames constructed
  from the bank's own FK joint positions (segment directions and
  lengths preserved); backward knee bends reflected forward at the
  same bend angle; foot projected into the leg plane with ankle
  angle clamped 65–125°. Source clip, frames and segment lengths
  unchanged; every clip carries its `rebake_note` with yaw/score.
- **walkFwd slot** filled from the TTT2 shared clip `ygco_fwalk01`
  (move `Jn_sWALKFLp`, held in the asuka bank), same transform.
  13 actions now bound.
- **Model hierarchy repair** (`tools/anim/megami_hierarchy_repair.py`):
  shin.bend/twist L/R under LeftLeg/RightLeg, forearm.bend/twist L/R
  under LeftForeArm/RightForeArm, neutral_bone under Head.
  Bind globals preserved exactly (max diff 2.2e-16, JSON-only edit,
  binary chunk untouched). Served model sha256
  `225e645be020a96f2bdf2f11bca61eed5b5726f172f73fdb2ef6e120b32388ef`
  (35,727,616 B). Weights themselves untouched (source Parvati).
- Default/select unchanged from #2068: `megami`/`megami-attire1`
  serve final-combine-v2 (afro v4, 14 tattoos, V25 face, 1.855 m);
  select card proof in `proof/megami-rig-fix-20261223/`.

## Gate (game's own path, clay_render buildFighter)

Leg gate 30 Hz, stance/light/heavy/medium/walkBack/backdash/
crouchHold: **0 bad frames every clip** (worst ankle 12°, shin
twist ≤2°, knee-back 0, toes forward). Before: stance 49/49 bad
(ankle 101°/84°, knee-back 64°), light 36/36, heavy 33/33,
walkFwd missing.

Dynamic gate + proof panel/video: see
`proof/megami-rig-fix-20261223/` and your_files
`western-heart-megami-rig-fix-20261223-panel.png` /
`western-heart-megami-rig-fix-20261223.mp4` (eye-checked).

## Honest remaining

- Texture gate FAIL pre-existing: mesh_3 "Torso-6" (368,352 tris)
  and mesh_12 "AngelAfroDomeMat" (1,236 tris) untextured flat
  colour — named, not fixed in this lane.
- Jun stance loop root travel and hunched kamae are as baked in the
  source clip; owner in-game eye verdict owed before clean % moves.
  Board item 7 unchanged on main (clean 19/83 = 22.9%) until the
  batch merges, re-gates, and the owner verdicts.
- Bucket upload of the served 35 MB file for the remote base owed
  (from #2068).

— Muse Fringe
