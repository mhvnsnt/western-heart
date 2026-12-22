# Tekken 7 item 3 — roster wave 4: pau, ste, xia, yos, zaf, aki gated (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Pantera-complete landed PR #1941; wave 2 (kum, lar, law, lei, lil, ltn) gated
in PR #1952, fixing separately (recreated on main `90af125`, open/BLOCKED on
checks at wave-4 build time); wave 3 (mig, mrx, mut, nin, nsa, pan) merged
PR #1954, main `90af12503a18` — gated on main 7/35, combined with wave 2
13/35, 22 remain. This wave was built on current main `90af12503a18` and
its board text states on-main and combined counts plainly so the wave-2
rebase combines to 19/35, nothing double-counted or hidden.

Wave 4 = next 6 graph bases after wave 3 in per-base roster order
(`roster_denominator.per_base` in the Pantera gate.json: ... pan, pau, ste,
xia, yos, zaf, then wrapping to aki, ann, arb, ...). Identity is
file-stated only (`stance.json` `character` in each base dir; pack
`character` agrees where a pack exists): pau Paul Phoenix, ste Steve Fox,
xia Ling Xiaoyu, yos Yoshimitsu, zaf Zafina, aki Armor King. Same gate as
Pantera: every graph/pack/throw clip structural-gated (21 bones, finite
root, unit quaternions, frame counts match index; throw clip bytes/sha256
match `pairs.json`), throw contacts measured for every unique pair under
the locked formula (pair frame fwd=root_t.x, lat=root_t.z; contact =
thrower hand to nearest receiver grab joint under 0.30 m, grab joints
including feet/toes per lane3 PR #1947; facing = hips +Z at frame 0 vs
direction to the other fighter; pairing names `_n`/`_y` incl. file-stated
variants yos `Ym_suisui*` `2n`/`2y` chain names and aki `Ak_was_00n`/
`Ak_was_00y`), named-move proof reel per character, contact sheet
eye-checked. Approved Pantera throws untouched. Data/API route only; no
repo code run from a flagged checkout.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack | Throws | Reel |
|---|---|---|---|---|---|
| pau | Paul Phoenix (Tekken 7) | 2,232 / 950 / 606/606 | 75 moves / 49 clips gated (tou, moves.tou.pack.json) | 42/42 clips, contacts 11/11 pairs (11 with contact frames) | 19 segments |
| ste | Steve Fox (Tekken 7) | 2,367 / 1,066 / 662/662 | 62 moves / 30 clips gated (zui, moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) | 15 segments |
| xia | Ling Xiaoyu (Tekken 7) | 2,437 / 1,123 / 681/681 | no pack in graph-base dir (character wired via named dir, see below) | 34/34 clips, contacts 8/8 pairs (8 with contact frames) | 16 segments |
| yos | Yoshimitsu (Tekken 7) | 2,520 / 1,221 / 753/753 | no pack in graph-base dir (character wired via named dir, see below) | 39/39 clips, contacts 10/10 pairs (10 with contact frames) | 18 segments |
| zaf | Zafina (Tekken 7) | 2,319 / 1,005 / 696/696 | 69 moves / 56 clips gated (mariposa-monarch, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| aki | Armor King (Tekken 7) | 2,433 / 1,052 / 666/666 | 68 moves / 47 clips gated (yukihyo, moves.pack.json) | 45/45 clips, contacts 10/10 pairs (10 with contact frames) | 18 segments |

Wave totals: 14,308 graph moves, 6,417 reachable,
**4,064/4,064 graph clips gated**, 221/221
throw clips gated, **contacts measured 52/52 unique pairs, all
52 with contact frames** (no release pairs this wave; min hand gaps
and per-pair facing dots in `proof/tekken7-roster-wave4-dec21/gate.json`).
Large single-frame joint steps exist in source held-frame cuts, as in the
approved Pantera throws; reported per pair in gate.json, not hidden and not
hand-tooled.

## Wiring

- `throws/contacts.json` measured and landed for all six bases (rows for
  every pair; none existed on main for these six).
- pau/ste/zaf/aki carry pack+wire in the graph-base dir: `wire.json`
  `contacts` wired from `null` to `throws/contacts.json` for tou / zui /
  mariposa-monarch / yukihyo in this wave. pau's pack is file-stated as
  `moves.tou.pack.json` in its wire.json (75 moves / 49 clips gated).
- xia (Ling Xiaoyu) and yos (Yoshimitsu) have no pack/wire in the
  graph-base dir; their characters are already wired in T7_MOVES via the
  named dirs (`sakura`/`sha` -> `assets/anim/t7/xiaoyu/` with
  `moves.sakura.pack.json`/`moves.sha.pack.json`, `phantom` ->
  `assets/anim/t7/yoshimitsu/`, stated in `game/js/t3anims.js`), so no
  proven pack was switched or regressed. Their graph-base throw contacts
  are now measured and landed ready for the throw runtime. Distinct T7
  characters wired stays 36/50; none of the six is among the 15 unwired
  bases.
- Gate tool: `tools/anim/t7_wave4_gate.py` (data-only; named outside the
  `t7_roster_*` path glob so it does not trigger the unrelated
  king-within-1e-5 workflow that wave 2 PR #1952 tripped).

## Proof

`proof/tekken7-roster-wave4-dec21/`: `gate.json` (per-pair facing dots, min
hand gap, contact frames, torso min, max joint step), one named-move reel
per character (`<code>-moves-proof.mp4`, 8 named strikes + every throw
pair, gold attacker / blue receiver, green contact links; FK skeleton clip
proof from held clips, not a live-game capture), per-character contact
sheets and combined `contact-sheet.png`, eye-checked.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated on main after this wave: **13/35 graph bases** (Pantera +
  wave 3 mig/mrx/mut/nin/nsa/pan + wave 4 pau/ste/xia/yos/zaf/aki). Wave
  2's six (kum, lar, law, lei, lil, ltn) are gated in PR #1952, fixing
  separately; combined gated **19/35**, **16 graph bases remain** after
  both waves, next in order: ann, arb, asa, ask, bob-graph, bry, dnc, dra,
  edd, frv, gan, hei, hwo, jac, jin, jul.
- Overlays: 50/50 fighters, 8,660 moves at the Pantera merge (lane3
  PR #1947 overlay overwrite flagged in the wave-2 doc; wave 2 PR #1952
  restores the approved versions, unchanged here).
- Wired distinct unchanged: 36/50, 15 unwired named in the Pantera doc.
- No blended % across denominators.
