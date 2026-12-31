# Western Heart receiver pairing — wiring + fresh harness proof — 2026-12-30
— Muse Fringe

Follow-up to the merged receiver audit (#2260). This wires the corrected
ordering into the game code. It does NOT claim in-engine proof.

## What changed (3 code files)
- NEW `game/js/receiver-situation.js` — pure/headless T7 receiver
  ordering: guard > air > down > wall > counter > back/side > front,
  crouch twin first. Only the move record's real 12 slot names are
  ever returned (block/front/back/left/right/counter + crouch_ twins,
  plus the pre-existing `crouch` fallback).
- `game/js/fighter.js` (3 small hunks, anchors verified exact-once
  against main `acd076fb`): import the module; pass
  `wallSplat: _wasWallSplat` into `_pickReaction` (the flag existed
  but was never passed); replace the inline side/tries block in
  `_pickT7Reaction` with `t7ReceiverTries({ ...o, dx, dz, facing: f })`.
  Chain lookup, return shape, playback, and Pantera throw pairs are
  untouched. No hand-tooled animation anywhere in this lane.
- NEW `game/tests/receiver-situation.test.mjs` — standalone test.

## Behavior change, stated exactly
- Counter-hit from the side or back now selects the counter receiver
  slot. The old inline order tested side/back geometry before
  counter, so that slot was unreachable from those angles (the proven
  bug from the audit).
- Airborne / down / wall-splat receivers get NO T7 pick: the 12-slot
  record has no air/down/wall slot (UNMAPPED, never invented), so the
  existing air/knockdown/wallsplat state clip stays instead of a
  standing directional chain playing on an airborne/grounded/wall
  body. Where a T3 row exists, the exact T3 air/down pick already
  runs first.
- Block, front, back, left, right, crouch twins, and the front
  fallback are unchanged.

## Proof (fresh, labelled, not in-engine)
- `node game/tests/receiver-situation.test.mjs` ->
  `receiver-situation: 20/20 PASS`, including an exhaustive sweep
  asserting no invented slot name is ever returned.
- `node --check` parse-only on both JS files: OK. Game code was not
  executed.
- Fresh harness panel + video (hit / block / counter-left /
  counter-back / launch / wall / ground, plus throw and wakeup rows
  honestly marked "not this module" with their gaps named), rendered
  from the module's live output, labelled NOT IN-ENGINE. Old panels
  were not reused.

## Exact blocker for in-engine proof
The local repo checkout failed an execution-risk check again this
session, so no checkout code was run, rendered, or captured from.
This PR was assembled via the GitHub API from main's current
`fighter.js` text (anchors verified exact-once) plus the new module
and test authored outside the checkout. Plain owner yes to
process/run the checkout unblocks, in order: run repo tests, capture
the paired in-engine proof video (hit/block/counter-side/
launch-juggle/wall/throw+break/ground-wakeup; labels in docs only,
never burned into a show/game cut), eye-check, then merge.

## Board (unchanged by this lane, denominators stated)
- Fight list complete 0/21; owner eye/device 0/21.
- Roster clean 20/84.
- Weapons: 7 source clips landed, system 0/9.
- Move rows wired 1,012/1,794; UNMAPPED 782.
- Receiver pairing NOT complete until in-engine proof + owner eye.

## Ranked next
1. Owner yes -> run checkout: repo tests + paired in-engine proof
   video + eye-check + merge [skip netlify].
2. Pull/wire T7 throw pairs per fighter base beyond Pantera
   (currently 1 fighter).
3. Extract real T7 air/down/wall reaction data if it exists in
   source, so UNMAPPED becomes exact — never invent slots.
4. Rise-kick press wiring + tech-roll strike/throw invuln split.
5. Map the 782 UNMAPPED rows against held banks; recount.

— Muse Fringe
