# Tobi torn / floating pieces — hierarchy repair bake (2026-12-23)

Owner Dec 23 14:25 CST: Tobi rig broken, model torn, floating pieces,
skeleton/rig in the smooth fight; fix all models happening, clean like
Pantera/Purple Rain. Pantera / Purple Rain / Negativo untouched.

## What was wrong, measured on main models

Tobi (`roster/miruko/attires/attire1/model-rerig-textured.glb`, Hwoarang
bank verified: `bankIdFor` -> hwoarang, stance
`game/assets/anim/t7/hwoarang/stance.json` real T7 motion
kmhw_kamae_L, 22 bound actions) is a Blender constraint rig, not game
FK:

- `Spine` and `Spine2` hang off `hip-ctrl` BESIDE `Hips`, not under it.
  Clips animate `Hips.position` (root_t) + core rotations, so the whole
  torso/head/arms do not follow the pelvis: waist tear in every clip
  where hips translate (stance hips y 0.71-0.79 vs rest 0.81, KO
  0.11-0.88).
- Belt mesh: 884/884 verts 100% weighted to orphan `Spine2` — floats at
  bind height while the body moves.
- Suit mesh: 402 verts dominant `neutral_bone` (root, at origin);
  face 4 verts same. Tail: 414 verts dominant root `AC_tail_A`.
- Majority-non-following verts (weight mostly on bones that are not
  Hips descendants): Tobi 1,704/31,295 = 5.44% by animated-chain
  measure, 17,592/31,295 = 56.2% by Hips-descendant measure (torso
  chain). Pantera/Purple Rain/Negativo standard: 0% — every weighted
  bone descends from Hips (Hips->Spine->Spine1->Spine2->Neck).
- Why the gate missed it: dynamic gate sampled stance/walk/light crush
  ok (rigid floating pieces keep edge ratios ~1, same blind spot as the
  Dec 22 shard family).

## Roster audit, same family (83 gate fighters, local models)

Audit: per fighter model, spine-under-Hips + majority weight on
non-Hips-descendant bones. 62 local models measured 0.0% (incl.
Purple Rain, Negativo, Burger, Charger, Pond, all bf-* mixamorig).
Same-family hits:

| Fighter | Non-Hips majority | Cause |
|---|---:|---|
| Tobi | 56.2% | Spine/Spine2 beside Hips, belt/suit/tail orphans |
| Chatur | 93.6% | core overlay beside DEF-* deform rig at rig root |
| Ryusan | 46.3% | arms/legs on Rigify ORG chains beside Hips |

20 fighters had no local model file in the audit tree (pantera, dio,
cyborgx, bruno, rin, tou, kai, retsu, demonio, samura1, sakura,
kingtyrant, awapop, nightwolf, torch, yukihyo, docfrank,
baek-master-white, mariposa-monarch, dxmmii-patchwork, rave,
cainelias, bannon — remote/attire-resolved); not measured here, named
not waived. Pantera gate ok + owner-approved standard.

Ryusan: hierarchy bake built and measured 0% non-following, but the
dynamic gate regressed (shape head-above-hips 9%/6% in stance/walk,
was clean; visually clean before). NOT shipped — model untouched,
named for a per-model retarget-rest investigation. Shipping a gate
regression to fix a not-owner-visible defect would break the standard.

## Bake (per character, own skeleton, bind-exact)

`tools/anim/hierarchy_repair_bake.py`: reparent each core/accessory
bone that is not already a Hips descendant into the FK chain,
preserving bind-pose global transforms exactly (bind render unchanged,
IBMs unchanged; Chatur binary chunk byte-identical). Orphan weighted
roots parent under the core bone their name belongs to
(DEF-upper_arm.L -> LeftArm, DEF-toe -> ToeBase, DEF-breast -> Chest,
else Hips). No weight rebuild, no global rule over clean models.

- Tobi moved: Spine hip-ctrl->Hips, Spine2 hip-ctrl->Spine,
  AC_tail_A ->Hips, neutral_bone ->Hips, plus neutral joint remap by
  rest height (406 slots: suit -> Spine/Chest, face -> Head), repacked
  gltfpack -cc -kn -km, 1.9 MB (was 2.4 MB).
- Chatur moved: Shoulder/Arm/UpLeg roots -> Chest/Shoulder/Hips,
  neck ->Neck, neutral/DEF-Genitals/DEF-pelvis ->Hips, 40 DEF-*
  orphan roots -> Arm/Chest/ToeBase/Hips by name. 4.6 MB, same size.

## Gate + proof (main animation path, runtime reweight off)

- Non-following verts: Tobi 5.44% -> 0.00%, Chatur 67.7% -> 0.00%
  (animated-chain measure).
- Dynamic gate: Tobi ok (clean), Chatur crush 2.3/7.3% -> only
  R ankle twisted 56deg remains (pre-existing leg family, named);
  Pantera/Purple Rain/Negativo ok, untouched.
- Clay arena renders (game animation path, front+side, named):
  `proof/tobi-hierarchy-20261223/panel.png` +
  `western-heart-tobi-chatur-hierarchy-20261223.mp4` in your_files:
  Tobi before/after stance/light/heavy/KO (belt/suit/tail attached,
  waist closed), Chatur before/after, Pantera/Purple Rain standard.
  Eye-checked: no floating belt/suit/tail pieces, torso follows hips
  through KO kneel; hair/ears ride Head.

## Clean counts, honest

Clean on main stays 19/83 = 22.9% until the full 60 Hz roster gate
re-runs on the merged batch and the owner eye-checks in game. Tobi was
already gate-clean by crush sampling; this fixes the owner-visible
tear the sampler could not see, it does not move the percentage by
itself. Remaining named: Chatur R ankle 56deg; Tobi grab R ankle 72deg
(bank clip, pre-existing, both before and after); Ryusan hierarchy
investigation; 20 remote-model audit; owner in-game verdict.
