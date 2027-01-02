# Western Heart — legacy Tekken throw pairs + legacy exact join — 2027-01-02 [skip netlify]

Signed **Muse Fringe**. Lane A, base main `4745b66e`. No purchase, no
piracy/dump/credentials/AES, no owner homework. Held repo first.

## Plain result
Bulk exact legacy material already held is now wired in runtime, not listed:
1. **Throw/receiver pairs: 2 -> 28 fighters.** Pantera + Ryusan were the only
   wired throw-pair fighters. Every held T7 bank whose `wire.json` names its
   fighter (24 banks, 26 fighters) is now wired in all three runtime maps
   (`game/js/t7-throw-clips.js` T7_THROW_DIRS, `game/js/t3anims.js`
   T7_THROW_BASES, `game/js/fighter.js` T7_THROW_FIGHTERS) and each fighter's
   moveset slots fire `<input>~t7.throw` rows built from that bank's held
   `throws/pairs.json` (attempt clip, attacker motion + opponent receiver
   pair, T7 damage, escape buttons; previous slot row kept under its key).
   New: **182 throw inputs, 166 slotted, 886 situations, 849 pair clips.**
   16 inputs carry empty situations in pairs.json (no receiver pair exported:
   d+1+3/d+2+4 crouch attempts etc.) — named in the gate test, never slotted
   or faked. Before: 30 inputs / 134 situations (king 25/106 + dnc 5/28).
   After: **212 inputs / 1,020 situations** across 28 fighters.
2. **Legacy exact join: 2,515 generic rows -> exact legacy.** A missing/broken
   row whose own fighter holds an exact legacy clip for the same input
   (stance prefix included, throw/non-throw must agree, canon `wh:` never
   overwritten) now plays that exact legacy row in runtime, labelled
   `LEGACY-EXACT-JOIN` (`game/js/t8-universal-transfer.js` +
   `game/js/movesets.js`). Not a T8 clip claim: T8 bytes stay 0/7.
   Registry totals (30,994 rows): exact 21,916 -> **24,431**, generic
   8,878 -> **6,363**, missing 200, broken 0. Distinct-base 12-pick
   denominator (1,794) is unchanged in this doc until re-audited on proof.

## Public lawful route checked (no buy)
Kiloutre TekkenMovesetExtractor / TKMovesets2 extract movesets from Tekken 7,
Tag 2, Revolution, 6, 5 and 3DS from a running owned copy (memory-based,
GPL-3.0); Tag 2 needs Cemu base address, T5/T6 extraction is animation-study
grade, not playable-complete. That route needs a readable owned PC/emulator
copy running — it is NOT used here and no owner copy is requested. This lane
wires the exact banks already held in-repo. Remaining 27 held pairs banks
without a wire.json fighter mapping (bry/hei/xia/yos/lee-graph/gan/hwo/jul/
kaz/lar/kum/mar/kzm/crz/dvj/elz/ita/knm/mry/mrz/nsa/nsb/nsc/nsd/pan + kin)
are next, mapping to be proven from held files, never guessed.

## Counts (denominators stated)
| Fighter | Bank | Inputs | Slotted | Situations | Pair clips |
|---|---|---:|---:|---:|---:|
| yukihyo | aki | 11 | 9 | 44 | 45 |
| torch | ann | 6 | 6 | 32 | 33 |
| scimitar | arb | 5 | 5 | 28 | 28 |
| cyborgx | asa | 5 | 5 | 28 | 28 |
| kinpo | ask | 6 | 6 | 32 | 32 |
| burger | bob-graph | 5 | 5 | 28 | 28 |
| slice | dra | 11 | 8 | 37 | 39 |
| kai | edd | 8 | 6 | 36 | 33 |
| kingtyrant | edd | 8 | 6 | 36 | 33 |
| star | edd | 8 | 6 | 36 | 33 |
| okashii-gyoza | fen | 9 | 8 | 44 | 33 |
| pond | frv | 9 | 8 | 40 | 33 |
| samura1 | jac | 13 | 11 | 49 | 47 |
| demonio | jin | 7 | 7 | 36 | 34 |
| rin | jin | 7 | 7 | 36 | 34 |
| buffalo-bill | law | 7 | 7 | 40 | 36 |
| rave | lei | 5 | 5 | 28 | 28 |
| silvertongue | lil | 5 | 5 | 28 | 28 |
| michiko | ltn | 5 | 5 | 28 | 28 |
| bruno | mig | 5 | 5 | 28 | 28 |
| dio | mrx | 4 | 4 | 24 | 19 |
| waterfall | mut | 5 | 5 | 28 | 28 |
| awapop | nin | 8 | 8 | 40 | 38 |
| tou | pau | 9 | 8 | 40 | 42 |
| zui | ste | 6 | 6 | 32 | 33 |
| mariposa-monarch | zaf | 5 | 5 | 28 | 28 |

Board numbers move only on the in-engine proof + owner eye: roster clean
20/84, fully done 0/84, fight complete 0/21, arenas clean 0/51, T8 bytes
0/7 — all unmoved by this PR until proof is eye-checked.

## Proof
- Gate: `test/legacy-tekken-throw-pairs.test.mjs` (every wired fighter, every
  pairs input/situation, resolver front/left/right/back, legacy-join guards).
- Actual game: `test/e2e/legacy-tekken-proof.e2e.mjs` via menu-touch CI
  marker (Ryusan 1+3 left crash repro, Rin 1+3 front/left, Tou 1+3 front,
  Rin jab legacy-join), clean frames, names in meta.json only. Marker comes
  out after frames are eye-checked; coordinator merges, this lane does not.

— Muse Fringe
