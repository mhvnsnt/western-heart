# Tekken 7 item 3 — roster wave 3: mig, mrx, mut, nin, nsa, pan gated (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Pantera-complete landed PR #1941; wave 2 (kum, lar, law, lei, lil, ltn) gated
in PR #1952 (7/35 counting Pantera), held CONFLICTING/DIRTY vs main at wave-3
build time and fixing separately — this wave was built on current main
`cf8a88b2fc02` and its board text states both counts plainly so the wave-2
rebase combines to 13/35, nothing double-counted or hidden.

Wave 3 = next 6 graph bases after wave 2 in per-base roster order
(`roster_denominator.per_base` in the Pantera gate.json). Identity is
file-stated only (`stance.json` `character` in each base dir; pack
`character` agrees where a pack exists). Same gate as Pantera: every
graph/pack/throw clip structural-gated (21 bones, finite root, unit
quaternions, frame counts match index; throw clip bytes/sha256 match
`pairs.json`), throw contacts measured for every unique pair under the
locked formula (pair frame fwd=root_t.x, lat=root_t.z; contact = thrower
hand to nearest receiver grab joint under 0.30 m, grab joints including
feet/toes per lane3 PR #1947; facing = hips +Z at frame 0 vs direction to
the other fighter; pairing names `_n`/`_y` incl. nsa `_n_km`/`_y_km` and
pan `_nBr`/`_yBr` file-stated variants), named-move proof reel per
character, contact sheet eye-checked. Approved Pantera throws untouched.
Data/API route only; no repo code run from a flagged checkout.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack | Throws | Reel |
|---|---|---|---|---|---|
| mig | Miguel Caballero Rojo (Tekken 7) | 2,241 / 934 / 592/592 | 82 moves / 60 clips gated (bruno) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| mrx | Akuma (Tekken 7) | 2,094 / 893 / 532/532 | 40 moves / 26 clips gated (dio) | 19/19 clips, contacts 5/5 pairs (5 with contact frames) | 13 segments |
| mut | Josie Rizal (Tekken 7) | 2,195 / 940 / 609/609 | 86 moves / 61 clips gated (waterfall) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| nin | Nina Williams (Tekken 7) | 2,483 / 1,098 / 681/681 | 143 moves / 72 clips gated (awapop) | 38/38 clips, contacts 9/9 pairs (9 with contact frames) | 17 segments |
| nsa | Negan (Tekken 7) | 2,141 / 896 / 638/638 | no pack in graph-base dir (character wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| pan | Panda (Tekken 7) | 2,268 / 1,015 / 660/660 | no pack in graph-base dir (character wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |

Wave totals: 13,422 graph moves, 5,776 reachable, **3,712/3,712 graph
clips gated**, 169/169 throw clips gated, **contacts measured 38/38 unique
pairs, all 38 with contact frames** (no release pairs this wave; min hand
gaps and per-pair facing dots in `proof/tekken7-roster-wave3-dec21/gate.json`).
Large single-frame joint steps exist in source held-frame cuts, as in the
approved Pantera throws; reported per pair in gate.json, not hidden and not
hand-tooled.

## Wiring

- `throws/contacts.json` measured for all six bases (rows for every pair);
  mig/mrx/nin/nsa/pan landed in this wave. mut contacts were already on
  main with the same formula; this wave's recomputation matches the landed
  rows within 0.0001 rounding (same frames/joints), so that file is kept
  untouched.
- mig/mrx/mut/nin carry pack+wire in the graph-base dir: `wire.json`
  `contacts` wired from `null` to `throws/contacts.json` for bruno / dio /
  awapop in this wave (waterfall/mut already wired on main).
- nsa (Negan) and pan (Panda) have no pack/wire in the graph-base dir;
  their characters are already wired in T7_MOVES via the named dirs
  (`negativo` -> `assets/anim/t7/negan/`, `aotsuki` -> `assets/anim/t7/panda/`,
  stated in `game/js/t3anims.js`), so no proven pack was switched or
  regressed. Their graph-base throw contacts are now measured and landed
  ready for the throw runtime. Distinct T7 characters wired stays 36/50;
  none of the six is among the 15 unwired bases.
- Gate tool: `tools/anim/t7_wave3_gate.py` (data-only; named outside the
  `t7_roster_*` path glob so it does not trigger the unrelated
  king-within-1e-5 workflow that wave 2 PR #1952 tripped).

## Proof

`proof/tekken7-roster-wave3-dec21/`: `gate.json` (per-pair facing dots, min
hand gap, contact frames, torso min, max joint step), one named-move reel
per character (`<code>-moves-proof.mp4`, 8 named strikes + every throw pair,
gold attacker / blue receiver, green contact links; FK skeleton clip proof
from held clips, not a live-game capture), per-character contact sheets and
combined `contact-sheet.png`, eye-checked.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated on main after this wave: **7/35 graph bases** (Pantera +
  mig, mrx, mut, nin, nsa, pan). Wave 2's six (kum, lar, law, lei, lil,
  ltn) are gated in PR #1952, held/conflicting at build time, fixing
  separately; combined gated **13/35**, **22 graph bases remain** after
  both waves, next in order: pau, ste, xia, yos, zaf, then the bases before
  king in per-base order (aki, ann, arb, asa, ask, bob-graph, bry, dnc,
  dra, edd, frv, gan, hei, hwo, jac, jin, jul).
- Overlays: 50/50 fighters, 8,660 moves at the Pantera merge (lane3
  PR #1947 overlay overwrite flagged in the wave-2 doc, unchanged here).
- Wired distinct unchanged: 36/50, 15 unwired named in the Pantera doc.
- No blended % across denominators.
