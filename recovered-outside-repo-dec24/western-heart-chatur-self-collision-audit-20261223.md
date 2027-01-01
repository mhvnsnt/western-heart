# Western Heart — Chatur arms + universal limb self-collision — 2026-12-23

Owner 22:26 CST: Chatur arms through herself; self-collision all models,
universal roster, Tekken way, no clip self / floor / each other. Use actual
files/code, Tekken 8 solve, legitimate owned/community decoded, honest held
counts. Signed: Muse Fringe.

## Why her arms go through her (root cause, from the actual code)

1. The landed collision work (lane `proof-systems-collision`, commit
   `91c0f98`, NOT on origin/main `02e6847` as of this audit) built a
   15-capsule full-body set in `game/js/springbones.js:bodyColliders()`
   and attached it to hair/cloth spring chains only. Its own doc
   (`docs/PROOF-SYSTEMS-COLLISION-2026-12-23.md`) names the honest limit:
   "animated FK limbs (arms/legs in clips) are not capsule-resolved
   against the torso." Chatur's arms are FK limbs — nothing ever pushed
   them out of her chest/abdomen. That is the clip the owner sees.
2. `bodyColliders()` builds exactly one Left + one Right arm. Chatur is
   four-armed (`game/js/assets.js`: "four-armed Oversoul spirit",
   `roster/rahkasa/attires/attire1/model-rigged-textured.glb`, 52-joint
   rig, True Ogre bank moves). Her lower arm pair has no capsules at
   all: not solved, and not a surface for hair/cloth/other arms.
3. The roster gate (`gate-roster-dec23.json`, Chatur entry) measures
   crush/hole/handcuff/ankle — no penetration metric — so arms-through-
   torso passed the gate. Gate must add worst capsule penetration per
   clip (helper already exists: `capsulePenetration()`).

Eye-check of existing clay frames (`clay-chatur/stance|heavy/f010.png`,
front/side/back): lower hands/forearms inside the torso silhouette,
upper forearms crossing into the chest — matches the code cause.

## Honest held counts (Tekken 8)

Tekken 8 held: **0 meshes, 0 clips, 0 arenas, 0 audio, 0 collision code**
(Xbox Standard + Season 1/2 Ultimate owned, install encrypted/unreadable;
registry `game/assets/anim/t8/T8-PULL-REGISTRY.json`). Held exact is CC0
frame data 43 chars / 6,676 moves + clip-maps. So there is no Tekken 8
collision code in hand to copy — claiming otherwise would be fake. The
Tekken-class method itself is the industry stack already documented in
`game/js/collision.js`: PhAT-style analytic capsules per bone + PBD
projection + IK de-penetration. This lane implements the missing FK-limb
layer of that stack on the game's own capsules/radii. Tekken 7 decoded
bank/clips already in game are the animation source; no new pull claimed.

## What was built this lane (ready to land, tests green)

In `~/workspace/western-heart-chatur-collision-dec23/`:

- `limb-collision.js` — three-free core. Capsule-capsule penetration
  (segment-segment closest points), limb-chain discovery that finds
  BOTH arm pairs (LeftArm2 / LowerLeftArm / mixamorig / UE `upperarm_l`
  naming), extra-arm capsule descriptors, and the solver: distal joint
  first (wrist, then elbow; ankle, then knee), push out along contact
  normal, segment length preserved exactly, proximal segment trimmed
  (shoulder socket is not a false contact), floor plane, opponent
  capsules, own-chain exclusion. Clean poses are untouched byte-for-byte
  (approved clips keep their shape; only penetrating frames move).
- `limb-collision-three.js` — adapter: per-fighter attach (chains +
  15-capsule set + extra-arm capsules), per-frame solve for the live
  pair with opponent capsules, bone write-back by world-space delta
  rotation (preserves twist/roll, unlike lookAt aim). Wire in
  `integration.js` frame loop BEFORE `springbones.update` so hair/cloth
  collide against corrected arms; attach on fighter spawn beside
  `springbones.autoDiscover`. Fighters with no discoverable chains are
  counted (`stats.noChains`), never claimed covered.
- `limb-collision.test.mjs` — **9/9 pass** (`node --test`): four-arm
  discovery, extra-arm capsules, forearm-through-chest out, lower-arm-
  through-abdomen out, all four arms at once vs torso + each other,
  floor lift, opponent torso, clean-pose untouched, penetration sanity.
  Worst penetration after solve < 1.5 cm in every case (gate threshold
  matches the existing hair gate's < 2 cm), lengths preserved to 1e-6.

Roster audit state: 84/84 selectable, clean denominator 83 (Madeline =
test rig), clean 19/83 on main. Universal coverage claim requires the
attach audit run over every roster rig (chain count + capsule count per
fighter) — the adapter reports it; that run + Chatur closeup/video proof
+ batched landing `[skip netlify]` are the remaining steps below.

## BLOCKED STEP — needs owner's plain yes

A runtime execution-risk check flagged the existing western-heart clone
in this workspace and barred running/testing/rendering/git inside it
without the owner's explicit go-ahead. So this lane could not: run the
game, render Chatur closeups/video proof, run the roster-wide attach
audit on real rigs, or land the patch to mhvnsnt/western-heart. The
solver above was built and tested standalone (own code, no repo code
executed) and is ready to drop into `game/js/` unchanged.

Owner question, plain: **go ahead and run/test/render/land inside the
existing western-heart clone on this machine?** On yes, next steps in
order: (1) land core+adapter+tests beside springbones, wire integration,
(2) roster attach audit 84 fighters with counts, (3) Chatur stance/light/
heavy closeups + video before/after with penetration numbers per frame,
(4) add penetration to roster gate, (5) batched commit `[skip netlify]`,
verify origin, sign Muse Fringe.

## Ranked next steps

1. Owner yes above → land + Chatur proof (finish-first: her arms fixed
   on screen is the deliverable).
2. Roster attach audit + penetration gate column; fix rigs with 0 chains
   by name-alias additions measured from their actual bone names.
3. Merge the still-unmerged `91c0f98` proof/systems + 15-capsule lane
   (or re-land its springbones/integration hunks) so main actually has
   the hair/cloth collision this builds on.
4. Grapple/throw pair poses: opponent capsules already in the solver;
   verify Pantera throws stay APPROVED-perfect with solver on (clean
   poses untouched by construction, prove it on video).
