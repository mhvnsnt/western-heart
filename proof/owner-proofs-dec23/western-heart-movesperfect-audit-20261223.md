PARTIAL — good-trio moves audit with named still-owed items below; Charger/Dio/Burger owner-judged broken, not clean.

# Moves-perfect audit — 2026-12-23

Owner 2026-12-22 23:41/23:42 CST: run repo code; Pantera / Purple Rain /
Negativo looking good, get all their moves/animations working perfectly;
Charger / Dio / Burger really broken all types of ways, NOT clean.
Pantera approved throws untouched (this lane changed no Pantera file).

Method: moveset JSON + own T7 pack (`moves.pack.json`, fetched the game's
own jsDelivr route) + wiring tables (`game/js/t3anims.js` T7_STANCES /
T7_MOVES, `game/js/fighter.js` bankIdFor) + facing table
(`game/assets/models/model-facing.json`) + Dec 22 dynamic gate logs +
in-arena 3D render through the game's own animation path
(`tools/anim/arena_proof.mjs` -> `clay_render.buildFighter`), eye-checked.
Base main `f0472897`. Counts are exact from files, not percentages moved:
clean % does not move on this lane.

## Exact counts

| Fighter | Base | Moves | Slots | Strings | Specials | Throws/grabs | T7 pack moves/clips | No anim_ref | UNMAPPED refs | Bank | T7 stance | Facing record |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| Pantera | King | 901 | 414 | 81 | 116 | 143 | 178/101 | 0 | 30 | king | king | +Z |
| Purple Rain | Lee | 429 | 236 | 142 | 28 | 19 | 24/24 | 0 | 0 | t7_lee | lee | missing (default) |
| Negativo | Negan | 191 | 131 | 4 | 6 | 7 | 26/26 | 0 | 0 | t7_negan | negan | missing (default) |
| Charger | Blanka (SF) | 203 | 0 | 0 | 7 | 7 | none | 0 | 0 | bryan (T3 fallback) | none | -Z |
| Dio | Akuma | 159 | 122 | 0 | 0 | 5 | 40/26 | 19 -> 0 fixed | 0 | akuma | mrx | +Z |
| Burger | Bob | 481 | 233 | 107 | 33 | 10 | 115/90 | 33 -> 0 fixed | 25 | t7_bob | bob + bob-graph rest | -Z |

Pack rows all resolve inside their own moveset (pack-only = 0 for all
five packs). Moves without a pack clip play bank/T3 row clips or generic
actions by design of the current resolver; that is the remaining
"all moves perfect" gap for every fighter including the good trio
(Pantera 723/901, Purple Rain 405/429, Negativo 165/191 rows have no
own-T7 pack clip yet).

## Good trio — what is perfect, what is not yet

- Pantera: gate ok, stance/light in-arena eye-checked clean, facing +Z,
  throws approved and untouched. Gaps: 30 UNMAPPED anim_refs, 104 t8 refs
  with no t8 pack wired in T7_MOVES, pack covers 178/901 rows.
- Purple Rain: 0 missing/UNMAPPED refs, strings 142 (most of the six).
  Gaps: no facing record (defaults, unverified), pack 24/429 rows,
  156 t8 refs unwired as clips.
- Negativo: 0 missing/UNMAPPED refs, own Negan bank+stance. Gaps: no
  facing record, strings only 4, pack 26/191 rows. (PR #1997 negativo
  arm-test fix still open, CI game-unit-tests failure.)

## Broken trio — root causes, exact

- Charger: no T7_MOVES entry, no T7 stance, no pack; plays Bryan T3
  bank. 109/203 rows are sf6/sfv refs resolved only via anim_t3 Bryan
  row stand-ins; slots 0 / strings 0 in file (runtime auto-slots, but
  no string table). Facing -Z; in-arena eye-check 2026-12-23: front
  view shows his back, arms out sideways (handcuff/T), perpendicular
  frame defect. Gate: crush/stretch 4.7-6.0%, handcuff arms 20 frames.
  Fix in flight: PR #2010 axis re-rig (mesh Ry+90 into -Z skeleton).
- Dio: wired (akuma bank, mrx stance/pack) but gate crush/stretch
  6.7-8.3% (worst of the six), strings 0, specials 0, 19 rows had no
  anim_ref (all 19 are in his pack; filled this lane from pack motbin
  names, `t7:akuma:<motbin_move>`). Rig refit owed (PR #2010 spec-only
  list does not include Dio; he needs his own refit wave).
- Burger: wired (t7_bob, bob stance, bob-graph pack 115/90) but facing
  -Z perpendicular defect, gate crush/stretch 3.4-4.4%, missing light
  clip in gate, 25 UNMAPPED refs, 33 rows had no anim_ref (all in pack;
  filled this lane `t7:bob:<motbin_move>`). Fix in flight: PR #2010
  axis re-rig. Burger forms (SPEED DEMON / THE MOUTH / DEMON) are
  separate moveset files, not audited here.

## Fixes landed in this PR

1. Dio 19 + Burger 33 missing `anim_ref` filled from their own pack
   motbin move names (source-exact, no invented clips).
2. PR #1991 (MUGEN3D registry) + PR #1992 (kumite-bridge +
   knockdown-select) union re-based on main f0472897: fighter.js /
   game.js unchanged on main since the union base, AGENT_COMMS/board
   appends re-applied onto current files, 0 deletions. Supersedes
   #1991/#1992 (both dirty vs main).
3. This audit. No Pantera/Purple Rain/Negativo file changed.

## Still owed (named, not claimed)

- Charger/Dio/Burger rig refit + dynamic 60Hz re-gate + owner eye
  verdict before any clean claim (PR #2010 covers Charger/Burger axis;
  Dio refit not in it).
- Own-T7 pack expansion for all six (row counts above), t8 clip wiring
  for Pantera/Purple Rain/Burger, Purple Rain/Negativo facing records
  measured from renders, Dio/Burger strings, Charger string table +
  real Blanka-source clips instead of Bryan stand-ins.
- In-game Kumite/knockdown 3D proof video (owner yes 23:41 CST):
  arena proof frames rendered this lane; full in-game round capture
  still owed a Chromium harness run.
- Netlify batch: Dec 23, before 20:00 CST, batch needs 5+ CI-green
  eligible PRs; auto-land 01:20 CST counted 0 CI-green, so no batch
  merge fired. This PR carries [skip netlify].
