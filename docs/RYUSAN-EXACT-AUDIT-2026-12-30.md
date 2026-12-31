# Western Heart — Ryusan exact audit — 2026-12-30
— Muse Fringe

Owner: Ryusan no defects, clean candidate 21. Model owner-approved
perfect earlier, untouched; gate knee false-measure fixed PR #2258
merged. Old closest-done panel NOT reused.

## Moveset / bank
- Base: Lucky Chloe (Tekken 7); tekken_base/t7_base luckychloe;
  FIGHTER_BANK ryusan='luckychloe'; T7_STANCES + T7_MOVES ryusan
  luckychloe (game/js/fighter.js, game/js/t3anims.js).
- Moveset rows: 301 (strike 176, string 104, special 11, throw 10);
  slots 296, strings 103, stances 6, canon_moves 6.
- Exact T7 pack wired: 132/301 rows, 57/57 pack clips used
  (strike 117, string 15; kept 27 + graph-added 105).
- No exact pack clip: 169/301 (string 89, strike 59, special 11,
  throw 10) — these fall back to bank generic light/medium/heavy/grab
  presentation, not an exact per-move clip. Pack skipped list: 22
  (no_match / multi-hit one-clip rule / plausibility gate).
- anim_ref rows 211/301, of which in pack 46/211; t7_wire rows
  90/301, in pack 86/90.
- Source motbin table: 2,183 moves; resolved 656, UNMAPPED
  0x8000 1,527/2,183 (clip bytes not in tkdata).
- Canon specials: 6 wh: placeholders, authored clips 0/6.

## Deliverer (Ryusan attacking, receiver paired)
- Hit-reaction index: Ryusan rows 132/132 pack moves, every one of
  12/12 slots filled (front/crouch/counter/crouch_counter/left/
  crouch_left/right/crouch_right/back/crouch_back/block/
  crouch_block) = 1,584/1,584 slot entries, 98 distinct receiver
  clips/chains. Block and counter and side/back included.
- Throws: 10 rows, exact T7 throw pairs 0/10 — T7_THROW_FIGHTERS
  is Pantera-only; Ryusan throws use generic/T3 fallback, no exact
  paired throw-receive. This is the biggest deliverer gap.
- Launch/wall/ground as attacker: no separate Ryusan-specific
  launch/wall/ground receiver slots in the T7 table; engine states
  (juggle/wallsplat/ground) + generic clips carry those, and the
  Dec 30 receiver audit gaps (air/down/wall route in
  _pickT7Reaction, counter-vs-side order) apply to her 132 too.

## Receiver (Ryusan defending)
- Own bank generic clips held/wired: 19 t3_ clips (neutral/stance,
  walk fwd/back, dash, backdash, sidestep a/b, crouch, crouch_hold,
  jump up/fwd/back, light, medium, heavy, grab, block, hit,
  hit_launch, ko).
- Exact per-attacker-move receiver: when attacker plays a T7 pack
  move with a hit-reaction row, Ryusan plays that move's exact
  chain retargeted (12 situations above); T3-row attackers use the
  decoded T3 reaction pick. Otherwise generic hit/block/hit_launch/
  ko from her bank.
- Wall: no wall reaction slot in decoded records (engine wallsplat
  state only). Ground/tech/wakeup: engine states, rise-kick press
  selection unwired (Dec 28/30 audits). Throw-receive exact: 0
  (see throws above).

## Done / remains
Done: model clean candidate 21 (registry re-gate owed to move
20/84), stance+locomotion bank, 132 exact attack clips, 132x12
paired receiver slots, block/counter/side/back reactions.
Remains, ranked: 1) exact T7 throw pairs 0/10 pull/wire;
2) 169 rows without exact clip (strings first, 89);
3) canon specials 0/6 authored; 4) air/down/wall receiver route +
counter order fix wiring + in-engine paired proof;
5) registry re-gate to confirm 21, owner eye.

## Board
Clean 20/84 (Ryusan candidate 21), fight complete 0/21 owner-eye
0/21, move rows wired 1,012/1,794 UNMAPPED 782, Tekken banks
50/50, weapons system 0/9, arenas 0/51, T8 bytes 0/7.
— Muse Fringe
