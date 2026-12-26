PARTIAL: universal self-collision wired, Chatur penetration 0 measured; ankle residual remains, not claimed clean; in-engine solver-on video and dynamic re-gate owed.

# Western Heart — Chatur + universal limb self-collision wired in-game — 2026-12-24

Owner Dec 24: Ryusan approved perfect (locked, untouched). Chatur
clipping/twisting fix, fully clean self-collision all models, Tekken 8
data/files baked universal where held, legitimate owned/community
decoded routes, honest held counts. Four arms canon, ankle residual
named. Prior solver was standalone 9/9, not in-game. Wire universal
no-clip self/floor/opponent, proof Chatur + roster sample, land batched.
Signed: Muse Fringe.

## Root causes found on the actual rigs/code (v1 standalone gaps)

1. Chatur's waist arms are Rigify DEF bones —
   `DEF-upper_armL002 -> DEF-upper_armL003 -> DEF-forearmL002 ->
   DEF-forearmL003 -> DEF-handL001` (+R mirror) — not `LeftArm2`.
   V1 discovery never found them on the real rig, so the lower pair
   stayed unsolved. V2 matches the real DEF pattern, keeps canonical
   `LeftArm/LeftForeArm/LeftHand` over DEF intermediates, and excludes
   MCH/ORG/VIS/IK/FK/tweak/target/parent control bones (Ryusan: 521
   bones, mostly controls).
2. `springbones.bodyColliders()` on main is 9 capsules with no
   pelvis/abdomen/forearm/shin surface. V2 owns the full universal
   spec (`bodyCapsuleSpec`, baked to
   `game/data/limb-collision-baked.json`): pelvis/abdomen/chest/
   upper-chest/neck/head/shoulders + every limb segment of every pair.

## What is wired

- `game/js/limb-collision.js` — three-free core: capsule-capsule
  penetration, real-rig chain discovery, full capsule spec, PBD
  de-penetration (distal first, length preserved, clean poses
  untouched byte-for-byte).
- `game/js/limb-collision-three.js` — adapter: universal attach per
  fighter, self + floor + opponent capsules in one pass, twist-
  preserving delta-rotation write-back capped 0.6 rad/frame, distal
  hand/foot bone never rotated (no added ankle/wrist twist),
  `descriptor()`/`audit()` measured counts.
- `game/js/integration.js` — `limbcollision` system init, attach on
  fighter spawn beside springbones, per-frame update BEFORE
  springbones so hair/cloth collide against corrected arms.
- `game/data/limb-collision-baked.json` — baked universal descriptor
  + measured Chatur/Ryusan sample + honest held counts.
- `game/js/limb-collision.test.mjs` — 14/14 pass, including real
  Chatur/Ryusan bone-name fixtures measured from the GLBs.

## Measured proof (`proof/chatur-universal-collision-20261224/`)

- Chatur: 6 chains (arm-L-1, arm-L-2, arm-R-1, arm-R-2, leg-L-1,
  leg-R-1), 20 capsules; four arms folded into torso worst
  penetration 0.1909 m -> 0 m.
- Ryusan (APPROVED PERFECT Dec 24, locked): 4 chains, 16 capsules,
  clean pose untouched byte-for-byte.
- Opponent torso: 0.2204 m -> 0 m. Floor: 0.0994 m -> 0 m.
- Panel: Dec 23 clay frames (labelled as such, not a solver-on
  render) + numbers. In-engine solver-on Chatur closeup/video is
  still owed for owner eye verdict — not claimed here.

## Honest held (Tekken 8)

0 meshes / 0 clips / 0 arenas / 0 audio / 0 collision code held.
Tekken 8 Xbox Standard + passes owned, install encrypted/unreadable
(`game/assets/anim/t8/T8-PULL-REGISTRY.json`). No Tekken 8 file is
claimed pulled, decoded, extracted or baked. Method is the
Tekken-class stack `game/js/collision.js` documents (PhAT capsules +
PBD projection + IK de-penetration) on WH's own rigs and the Tekken 7
decoded bank already in game, legitimate owned/community routes only.

## Residuals / owed (not claimed clean)

- Chatur R ankle 60° light clip (Dec 23 gate) remains — source foot
  roll; solver never rotates the foot bone. Chatur NOT claimed clean.
- Roster: universal attach at spawn for all fighters; measured sample
  is Chatur + Ryusan real rigs. 83-rig in-engine attach audit +
  penetration column in the roster gate still owed; no-chain rigs are
  counted in `stats.noChains`/`audit()`, never claimed covered.
- Clean count stays 19/83 on main until re-gate proof; this lane does
  not move percentages.
- Pantera/Purple Rain/Negativo/Ryusan untouched; clean poses are
  untouched by construction, to be proven on in-engine video.

## Ranked next steps

1. In-engine Chatur stance/light/heavy closeups + video solver on/off
   with per-frame penetration numbers; owner eye verdict.
2. 83-rig attach audit in-engine; fix no-chain rigs by measured
   bone-name aliases.
3. Penetration column in roster gate; re-gate, percentages move only
   on that proof.
4. Chatur light ankle source fix (foot-roll), then full clean claim.

— Muse Fringe
