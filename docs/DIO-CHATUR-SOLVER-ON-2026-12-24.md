PARTIAL: solver-on penetration 0 above 3cm deadband; Chatur ankle residual and Dio robe slab remain, neither claimed clean; in-engine owner verdict owed.

# Western Heart — Dio Akuma source + Chatur solver-on video — 2026-12-24

Owner lane: Dio deeper Akuma stance/animations/rig source exact proof,
clean default molecule alternate off; Chatur solver-on video universal
self-collision penetration 0 ankle residual, Ryusan approved untouched.
Land batched [skip netlify], proof in your_files, honest Tekken 8 held.
Signed: Muse Fringe. Stacked on PR #2129 (universal collision) and
PR #2132 (molecule attire option, default OFF clean).

## Chatur solver-on (game's own animation path, measured)

Rendered through clay_render buildFighter (same bind/retarget path as a
fight) with the PR #2129 adapter attached, solver OFF vs ON side by side,
front + side, stance/light/heavy. Video + panel in proof/ and your_files
(`western-heart-chatur-solver-on-20261224.mp4`,
`western-heart-ryusan-solver-untouched-20261224.mp4`,
`western-heart-dio-chatur-20261224-panel.png`).

Penetration = worst capsule overlap above a 3 cm contact deadband
(contact at/below 3 cm is pose, not clip; floor has no deadband):

| Fighter/clip | Frames | Before | After | Moved |
|---|---:|---:|---:|---:|
| Chatur stance (6 chains, 20 capsules, four arms) | 15 | 0 | 0 | 0 |
| Chatur light | 11 | 0.158 m | 0 | 11 |
| Chatur heavy | 13-15 | 0.127 m | 0 | 13 |
| Ryusan stance APPROVED PERFECT (4 chains, 16 capsules) | 24 | 0 | 0 | 0 |
| Ryusan light | 9 | 0.107 m | 0 | 3 |

## What the solver-on proof caught in v2 (fixed here, v3)

1. Height from hips->head x2.9 overestimated Chatur 2.17 m / Ryusan
   1.87 m, so every capsule was fat: v2 left Chatur penetration
   0.076-0.17 m after solve AND pushed Ryusan's approved stance apart
   every frame. V3: height from skinned bounds capped 1.82 m, fitted
   tighter radii (chest 0.068H, upperChest 0.062H, arm 0.027/0.022H,
   thigh/shin 0.047/0.034H), baked spec v3 updated.
2. Leg-vs-leg and leg-vs-pelvis/abdomen are animation (hip socket,
   crossed legs), never pushed; same-side arm pairs (Chatur four arms
   canon, stacked) are contact, not clip. Arms solve vs torso/other
   limbs/opponent; legs vs upper torso/arms/floor/opponent.
3. Summed multi-contact pushes (capped per pass), 32 iterations,
   proximal trim per chain (waist arms 0.55, legs 0.45).
   Tests 15/15 including the Ryusan stance-lock contact filter.

Residual, named not waived: Chatur light/heavy ankle/foot spike stretch
is in the source clip pose (R ankle 56-60 deg Dec 23 gate); solver never
rotates the foot bone, so it remains. Chatur NOT claimed clean.
Clean roster stays 19/83 on main until re-gate; no percentage moves here.
83-rig in-engine attach audit + gate penetration column still owed.

## Dio: Akuma source exact (wiring verified on main)

- Base Akuma, bank `akuma` (fighter.js dio->akuma), stance Akuma's own
  Tekken 7 kamae `assets/anim/t7/mrx/stance.json`: clip 120
  `mxyt_co_kamae(DVD)`, 643 frames, mrxrotsm.arc sha256
  e76138e6c1767247af2c56aff0e84271fdcc75073ef72a3f5ae9e4f56b22fa5d.
- Bank clips are Akuma's own T7 state moves (light Mx_lp00 clip 292,
  medium Mx_lk00 clip 333, heavy Mx_rk00 clip 337), 20 bound actions.
- T7 moves pack: 40 moves wired / 26 clips, exact damage + first-active
  verified per row (wire.json), throws pairs/chains/contacts wired.
  Graph coverage: 2,094 motbin moves, 893 reachable.
- Clean default: molecule look OFF for every model (PR #2132); ON is the
  alternate attire option only. Bind proof solid triangles, texture
  gate 1,861,558/1,861,558 tris textured.

## Dio rig deeper: measured, candidate built, NOT claimed clean

Game-path stance/light/heavy renders (panel) still show the robe slab /
arms buried in hair on main model, Dec 23 baked model, and this lane's
region-true reweight candidate alike. Measured weight defects in the
baked model: robe y0.35-0.75 dominant UpLeg/Leg (leg-following cone),
torso y1.05-1.35 dominant Hips (no chest twist), hair dominant Spine2
(not Head). Candidate reweight (Hips-led robe, torso gradient, Head-led
hair; pose gate stance/punch >2.6x stretch 1.23% -> 1.04%, kick/twist
1.66% -> 1.52%) improves numbers but the eye still sees robe slab, so
the 17.9 MB packed candidate GLB is NOT landed as default without owner
eye verdict. Dio clean claim remains bind/molecule-OFF only; stance
clean is owed (robe garment split / Attire 2 Classic Akuma comparison /
retarget proportion pass), named here instead of claimed.

## Honest held (Tekken 8)

0 meshes / 0 clips / 0 arenas / 0 audio / 0 collision code held.
Tekken 8 Xbox Standard + passes owned, install encrypted/unreadable.
Nothing claimed pulled, decoded, extracted or baked from Tekken 8.
Method is the Tekken-class capsule/PBD stack on WH rigs + Tekken 7
decoded bank already in game, legitimate owned/community routes only.

## Ranked next steps

1. Owner eye verdict: Chatur solver-on video + Dio robe candidate.
2. Dio robe garment split (skirt panels per leg) or Attire 2 stance
   comparison, then re-render stance/light/heavy to clean.
3. Chatur ankle source foot-roll fix; 83-rig attach audit; penetration
   column in roster gate; re-gate before any clean % moves.

— Muse Fringe
