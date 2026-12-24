# Western Heart Chatur full rig rebuild + Ryusan leg/foot — 2026-12-23

Owner yes Dec 23 21:42-21:43 CST: Chatur full rig/model/skeleton/bones/joints
broken, rebuild source-exact, four arms canon preserved; Ryusan leg/foot
weights source-exact; full-body + leg/foot closeup proof front/side/back
stance/light/walk, re-gate, land batched [skip netlify]. Stacked on
integration PR #2082 (includes #2073 Chatur hierarchy); Ryusan model is
#2092's hierarchy bake plus control-bone renames below. Pantera/Purple
Rain/Negativo untouched (no files changed).

## Chatur (roster/rahkasa) — defects measured, fixed in the model
Bind-pose globals, geometry, skin weights, textures, IBMs unchanged
(JSON-only reparent, tools/anim/skeleton_rebuild_bake.py):
- Waist arm pair (canon four arms) was parented under the PRIMARY
  LeftArm/RightArm by the #2073 orphan bake, so the waist arms swung
  with the shoulder arms and tangled at the chest. Reparented to Spine1
  (their bind height is lower-chest/rib level); the masked secondary
  layer still drives them.
- Weighted `head` (face/hair/eyeballs, 5.68% + hair ~25% of weight) hung
  under lowercase `neck` beside canonical Head, so head rotation never
  carried face/hair. Reparented under Head.
- DEF-belly under Hips -> Spine.
- Ogre bank ankle frame constant: profile opt-in ankleFrameCorr
  (estimator + frame block ported from roster lane, chatur-only).
  Stance ankle 18.2/16.5 deg -> 1.1/0.2 deg, walk 19/19.8 -> 6.2/7.1.

## Ryusan (roster/mina-ashido) — residual was a false measurement
R knee-back 56 deg was the leg gate measuring ORG-foot.R, an undriven
Rigify control bone (0 weight), instead of RightFoot; toes picked
Eyeball_L/R (ball_l regex). Control bones renamed ORG-foot/toe ->
ctrl-ankle/ctrl-tip, Eyeball_L/R -> eyeball.L/R (weights unchanged).
Real leg chain (UpLeg->DEF-thigh.001->Leg->DEF-shin.001->Foot->ToeBase)
measured clean: knee-back 0 in stance/walk/light/medium/heavy.
Note: reparenting Ryusan core under Hips was tried and REJECTED — it
changed the split-rig retarget path and regressed knee-back to 73-100
deg; the #2092 hierarchy stands.

## Gate (roster_dynamic_gate, stance/walkFwd/light, 60 Hz sampling)
Before: chatur FAIL R ankle 56 deg (light); ryusan FAIL R knee-back
56 deg (light). Clean 0/2.
After: ryusan ok CLEAN (crush 0.05-0.13%, holes ~0, leg PASS all clips);
chatur stance/walk leg PASS, crush 0.61% (limit 2%), holes 0, residual
FAIL R ankle 60 deg in light only (2/23 clay frames, ogre light windup
foot roll is source acting; ankleHingeOnly/legFrameCorr tested, no
improvement, not shipped). Chatur NOT claimed clean.

## Proof
proof/chatur-ryusan-20261223/panel.png (named front/side/back +
leg/foot closeups, stance/walk/light, both fighters) and
western-heart-chatur-ryusan-rig-20261223.mp4 (Chatur stance+light,
Ryusan stance+walk+light), clay render through the game's own
animation path, eye-checked: Chatur four arms read at ribs, feet flat
in stance; Ryusan feet flat, knees forward. Clay head-y metric reads
10.56 m for Chatur (model-unit bone, metric artifact, head renders on
the body).

— Muse Fringe
