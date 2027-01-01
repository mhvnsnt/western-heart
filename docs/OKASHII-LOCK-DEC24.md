# Okashii Gyoza baked-in lock (owner Dec 24, 2026)

PARTIAL: lock registry/gate landed in the Okashii stack; finger channels in Feng clips (0/19), mesh-level self-collision proof, and in-engine capture remain open (named in docs/LANE1-MEGAMI-OKASHII-DEC26.md).

Owner: what is baked into the model so it does not regress; fingers/hands
moving, rigged source skeleton, proof closeups + video.

Registry: `roster/okashii-gyoza/LOCK.json`. Gate: `tools/gate_okashii_lock.py`
(79 checks, ALL PASS at lock). Run the gate before/after ANY model, clip or
wiring change; a FAIL is a regression, do not ship.

## Exact baked-in list (audited at PR #2130 head 5cd38ae7, stack #2092>#2110>#2130, NOT yet on main)

- **Model**: `roster/okashii-gyoza/attires/attire1/model-rigged.glb`,
  24,807,100 B, sha256 `1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec`,
  git blob `eae62f9014ee0fa397f414d703407ecbcc410627`. 1 mesh / 1 primitive,
  158,666 verts, 285,002 tris, 142,513 unique positions, height 1.72 m,
  attrs POSITION/NORMAL/TEXCOORD_0/JOINTS_0/WEIGHTS_0, no extensions.
- **Source Tripo**: `roster/okashii-gyoza/source/okashii-gyoza-tripo.glb`,
  22,234,412 B, sha256 `cc0e8304d8a3e3e91e3a3f7af9b6982dfde3614f4ab7b468712520ea3f219d20`,
  blob `d4387617d557b616afd90e8b3d3cc4a2c63658af`, 975,104 verts,
  node/material `tripo_*_a52df9ff-1ca9-456a-a17c-4e8b040dcda5`. Same identity
  (bald bearded third-eye monk, sash, blue dragon/cloud pants, wraps).
- **Textures/PBR**: 3 maps, all 4096x4096 — Color (baseColor, JPEG 3,959,682 B,
  sha256 `27197589cd2074ccf93007da6a6a940471286e19a92a8e16cabf88885d42033e`),
  ORM (metallicRoughness, JPEG 2,035,576 B,
  sha256 `d21eb252cbb16ed42ded9942bacbffd7b97d6d3bed3ffa794557501baa4698c5`),
  NormalGL (normal, PNG 6,495,582 B,
  sha256 `dbd468279b658225f536ff02c90c6e56d94f288241d255286a73f94072b520f4`).
  Mapping verified resolved through the textures array. UV exactly 0..1,
  0 verts outside, NO KHR_texture_transform. Never repack without re-verifying.
- **Topology/holes**: welded by position **boundary edges 0, non-manifold 0**
  (closed manifold, single component). 31,966 index-boundary edges are UV-seam
  duplicate verts (31,962 coincident, weight-synced, posed crack max 0.0 mm).
  Degenerate tris 0; 6 zero-area fill slivers + 13 isolated verts, invisible,
  kept so the surface stays closed.
- **Skeleton**: **53 joints** exact order in LOCK.json (Hips..Head, arms, legs,
  toes, shoulders/chest/spine chain). **30 finger joints**: Thumb/Index/Middle/
  Ring/Pinky x 3 phalanges per hand, parented to LeftHand/RightHand.
- **Weights**: sum 1.0 everywhere, 0 zero-weight verts, mean 2.26 influences
  >1%. Waist region dominant Hips 56.9% / Spine 28.5% / Spine1 6.7% (legs
  only 7.9% at the hip crease — the old leg-weighted belly crush is gone).
  Left arm region ForeArm 41.4% / Arm 27.9% / Hand 14.1%, no leg/head leakage.
  Every finger joint carries real mass 0.011-0.204% (73-1,724 influenced verts).
- **Waist/arm gate** (PR #2110 `proof/okashii-waist-arm-fix-dec23/gate.json`):
  crack max 0.0 mm all sampled poses; arm p95 stretch 1.46-1.57, waist p95
  1.35-1.87 (heavy spin 2.34 sash/back residual, area 0.92-1.00, no crush).
- **Feng Wei moves**: base Feng Wei, t7_code fen. Moveset 161 moves + 149 T8
  frame-only; T7 graph 2,293 moves / 629 baked clips
  (`game/assets/anim/t7/fen/moves.pack.json` blob `89631432331a552dd5fa9a532eac8277ada8d382`).
  Stance bank `game/assets/anim/t3/t7_fen/` 19 clips (neutral, walk f/b, dash,
  sidestep a/b, crouch/hold, block, light, medium, heavy, hit, launch, ko,
  jumps, backdash), each sha256 in LOCK.json. Feng bank yaw -90 in t3anims.js.
- **Collision**: capsule hit/hurt + pushbox (game standard, not mesh
  self-collision). 14 hurt capsules over live posed bones (hitbox.js
  HURT_SEGMENTS, r 0.13-0.34); every segment bone exists in this rig, no
  fallback. Hitbox = elbow->fist / knee->foot swept segment + travel,
  strike r 0.22 / grab 0.95. Pushbox ground 1.45, airborne 0.55.
- **Select / clean default**: selectable, roster entry base Feng Wei,
  **tintStrength 0** (true Tripo colours), single default attire
  "ATTIRE 1 · THIRD-EYE MONK (TRIPO)", no alternate attire. **Molecule
  alternate OFF / does not exist** — it was the old point-splat proof
  renderer, never a model or in-game mode; shipped render is solid mesh.
  Canon sizing Feng Wei 172 cm.

## Fingers/hands proof (this lane)

Panel `proof/okashii-lock-dec24/fingers-panel.png` sha256 `09217cf4fbaf6b80069c21824538297fc52c17206bfe78ef3d087195f731736a`:
left hand open / 45 / 90 deg-per-phalanx curl, right hand open / curl,
Feng neutral/light/heavy/medium right-hand closeups (wraps, individual
fingers, solid texture, no holes, no text). Video
`proof/okashii-lock-dec24/fingers.mp4` sha256 `84c36f21f0b55b0968636980f3bfe90957f2282e4c89f3ac2bf10a9d6010ce28`: curl cycle closeup,
then Feng light/heavy/neutral hand-tracking.

Measured curl (diagnostic drive of the baked finger joints): 30 deg/phalanx
moves 6,003 verts >1 mm (mean 12.4 mm), 60 deg 6,299 (22.0 mm), 90 deg
6,519 (27.9 mm) — fingers are rigged, weighted and deform cleanly.
Hand travel in Feng clips (hand-weighted centroid path): light R 1.20 m /
L 2.19 m, medium R 3.21 m, heavy R 3.08 m, neutral stance sway R 0.15 m.

**Honest gap**: Feng t7_fen clips carry 21 bones and ZERO finger channels,
so in game the fingers ride the hands in bind open pose until a
finger-channel bank is wired. The rig is ready; the animation data is the
missing piece. Hands themselves move fully. This is named in LOCK.json so
nobody claims finger animation that is not in the bank.

## Do not regress

Gate `tools/gate_okashii_lock.py` (79 checks: model hash/bytes, verts/tris,
attrs, UV, weights, 53 joints exact, 30 fingers + mass, welded manifold,
PBR hashes + mapping, no texture transform, select/tint/attire/model-url/
Feng wiring, collision bones, 19 clip hashes). Never point-splat proof
renders. Merge order #2092 -> #2110 -> #2130 -> this lock PR.

— Muse Fringe
