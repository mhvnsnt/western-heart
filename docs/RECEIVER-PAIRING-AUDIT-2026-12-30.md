# Western Heart lane B — receiver/paired animations audit — 2026-12-30
— Muse Fringe

Owner order: every attack/grapple receiver animation exact and paired,
Tekken handled whole, no hand-tooled substitutes, proof, board moves.

## What actually exists in game code (read on main, 2026-12-30)
- T3 exact receiver pick: `game/js/t3-reaction-select.js` implements
  HitSelectReaction over decoded tables (633 reaction records x 21
  words, 58 close reactions, 6 air kinds): guard / air / down /
  counter / front-side1-back-side3 quadrants, crouch twins, close-range
  substitution, push value + angle per record. `fighter.js`
  `_pickReaction` feeds quadrant, close distance, air kind;
  `_ensureReactionAction` lazy-loads the owning bank pack (defender
  bank first, attacker second) and plays `react:<slot>` with the
  file's continuation chain; KO plays collapse slot 0xD66.
- T7 exact receiver pick: `_pickT7Reaction` uses the move's own 12
  reaction slots (block/front/back/left/right/counter + crouch twins)
  with chain playback. Fallback order crouch twin -> standing ->
  front is record-defined.
- Throws paired: T3 `t3-throw.js` (select/resolve/break/escape pairs,
  quadrant, shared frame) and T7 King pairs in `t7-throw-clips.js`
  (attempt -> throw motion on attacker, receiver on opponent same
  frame, escape pair both sides, front/back/left/right situations,
  pair-frame root motion measured from clips). Approved Pantera
  throws untouched — this lane changed none of it.
  BUT `T7_THROW_FIGHTERS = {pantera}` only: 1 fighter plays T7 throw
  pairs; every other fighter's throw pairing is T3-bank or generic.
- Block: guard reaction slot + guard stun from frame advantage +
  pushback with wall transfer (`tekken-fight-feel.js pushbackFor`).
- Wall: wallsplat state, 3-hit wall limit, splat stun 0.55 s,
  armed-by-hit then stick at arena limit; distinct from wall break.
- Ground/tech/wakeup: FUFT/FDFA/FUHT/FUFA ground states from fall
  direction, wakeupForStick back/side roll + stand, roll strike
  invuln, screw/tornado landing stun floor. Rise kicks exist in
  WAKEUP_OPTIONS but press-selection (`wakeupForPress`) is not wired
  in fighter.js (only stick) — gap carried from Dec 28 audit.
- Generic fallback remains: a move with no t3row row AND no T7 move
  clip drops the receiver to generic `hit`/`launch`/`ko` clips
  (fighter.js state playback). That is the exact-vs-generic line.

## Counts (denominators stated, none inflated)
- Move rows wired 1,012 / 1,794; UNMAPPED 782 (prior board state,
  unchanged by this lane — no new rows mapped).
- Tekken banks wired 50/50; 1,378 moves / 889 clips held.
- T8 frame data held 43/43 characters, 6,676 moves; T8 content
  bytes 0/7 — honest, no piracy/buy.
- Fight list complete 0/21, proof visible 7 / partial 3 / none 11,
  owner eye/device 0/21. This lane does not move that number:
  no new in-engine proof was captured (see blocker).
- Roster clean 20/84; weapons source clips 7 landed, system 0/9.

## Gaps found this lane (code-read, exact locations)
1. `_pickT7Reaction` situation order: guarded -> side -> back ->
   counter. A counter-hit from the side or back never selects the
   counter receiver slot. Tekken CH reaction wins over direction.
2. `_pickT7Reaction` has no airborne/down/wall route: T7 moves
   hitting a juggled, grounded, or wall-splat receiver fall through
   to generic clips instead of the move's air/down chain.
3. `downOther` (lying other way) always false — WH has no such
   state; T3 down_other field unreachable.
4. Air kinds 1/5 UNMAPPED in the T3 pick (kind 5 launch-branch only).
5. Rise-kick wakeup press selection unwired; tech roll invuln is
   strike+throw combined (Tekken: throwable) — Dec 28 patch still
   prepared, not applied.
6. T7 throw pairs Pantera-only (1 fighter); other fighters need
   their own base pairs pulled/wired, not King's borrowed.

## Prepared fix (this PR, not yet wired into fighter.js)
`docs/receiver-pairing-dec30/receiver-situation.js`: pure,
headless situation ordering guard > air > down > wall > counter >
back > side > front with record-defined fallback tries (air ->
launch chain, down/wall -> knockdown chain, never standing front
on an airborne/grounded body). Standalone test 8/8 PASS
(`receiver-situation.test.mjs`, run outside the repo checkout).
Wiring it into `_pickT7Reaction` + in-engine proof video
(hit/block/launch-juggle/wall/throw+break/ground-wakeup pairs,
labels in docs only, never burned) requires running the game
checkout.

## Blocker, plain
The repo checkout failed an execution-risk check this session, so
no game code was run, tested in-repo, rendered, or merged from it —
same gate as the Dec 28 lane. Plain owner yes to process/run the
checkout unblocks: wire the ordering fix, run repo tests, capture
the paired proof video eye-checked, merge gate-green [skip netlify].
Until then receiver pairing is NOT claimed complete and no board
percentage moves up; the counts above are the honest state.

## Ranked next
1. Owner yes -> wire receiver-situation into _pickT7Reaction,
   tests, paired proof video, merge.
2. Pull/wire T7 throw pairs per fighter base beyond Pantera.
3. Apply Dec 28 tracking/sound/tech patches (still prepared).
4. Rise-kick press wiring + strike/throw invuln split.
5. Map 782 UNMAPPED rows against held banks; recount exact/generic.

— Muse Fringe
