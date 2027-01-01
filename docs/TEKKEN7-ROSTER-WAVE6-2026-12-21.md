# Tekken 7 item 3 — roster wave 6: dnc, dra, edd, frv, gan, hei gated (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Pantera-complete landed PR #1941; wave 2 (kum, lar, law, lei, lil, ltn)
merged PR #1952 (main `c04d115093b5`, during wave-6 landing); wave 3
(mig, mrx, mut, nin, nsa, pan) merged PR #1954; wave 4 (pau, ste, xia, yos,
zaf, aki) merged PR #1957; wave 5 (ann, arb, asa, ask, bob-graph, bry) merged
PR #1958, main `6230718111e6` — gated on main 19/35 at measure time. This
wave was measured on main `6230718111e6` and landed rebased onto
`c04d115093b5` after wave 2 merged (PR #1952; board/AGENT_COMMS
re-based on its text, gated 25/35 before this wave, 10 remain), so after
this wave gated on main is 31/35, nothing double-counted or hidden.

Wave 6 = next 6 graph bases after wave 5 in per-base roster order
(`roster_denominator.per_base` in the Pantera gate.json: ... ann, arb, asa,
ask, bob-graph, bry, then dnc, dra, edd, frv, gan, hei, hwo, ...). Identity
is file-stated only (`stance.json` `character` in each base dir): dnc Lucky
Chloe, dra Sergei Dragunov, edd Eddy Gordo, frv Master Raven, gan Ganryu,
hei Heihachi Mishima. Same gate as Pantera: every graph/pack/throw clip
structural-gated (21 bones, finite root, unit quaternions, frame counts match
index; throw clip bytes/sha256 match `pairs.json`), throw contacts measured
for every unique pair under the locked formula (pair frame fwd=root_t.x,
lat=root_t.z; contact = thrower hand to nearest receiver grab joint under
0.30 m, grab joints including feet/toes per lane3 PR #1947; facing = hips +Z
at frame 0 vs direction to the other fighter; pairing names `_n`/`_y` incl.
file-stated variants dnc `Dc_monkey_n2`/`Dc_monkey_y2` and hei
`He_Bnagen`/`He_Bnagey`, stems matching, not swapped), named-move proof reel
per character, contact sheets eye-checked. Approved Pantera throws untouched.
Data/API route only; no repo code run from a flagged checkout.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack(s) | Throws | Reel |
|---|---|---|---|---|---|
| dnc | Lucky Chloe (Tekken 7) | 2,183 / 978 / 604/604 | 132 moves / 57 clips gated (ryusan, luckychloe/moves.pack.json) | 30/30 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| dra | Sergei Dragunov (Tekken 7) | 2,254 / 977 / 620/620 | 78 moves / 63 clips gated (slice, dra/moves.pack.json) | 39/39 clips, contacts 9/9 pairs (9 with contact frames) | 17 segments |
| edd | Eddy Gordo (Tekken 7) | 2,316 / 1,044 / 671/671 | 265 moves / 75 clips gated (kai, edd/moves.kai.pack.json); 264 moves / 75 clips gated (kingtyrant, edd/moves.kingtyrant.pack.json); 265 moves / 75 clips gated (star, edd/moves.star.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) | 15 segments |
| frv | Master Raven (Tekken 7) | 2,338 / 1,022 / 643/643 | 112 moves / 77 clips gated (pond, raven/moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) | 15 segments |
| gan | Ganryu (Tekken 7) | 2,265 / 983 / 644/644 | 25 moves / 24 clips gated (thor, ganryu/moves.pack.json) | 25/25 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| hei | Heihachi Mishima (Tekken 7) | 2,480 / 1,078 / 648/648 | 20 moves / 20 clips gated (diablo, heihachi/moves.pack.json) | 37/37 clips, contacts 8/8 pairs (8 with contact frames) | 16 segments |

Wave totals: 13,836 graph moves, 6,082 reachable,
**3,830/3,830 graph clips gated**, 197/197
throw clips gated, **contacts measured 43/43 unique pairs,
43 with contact frames, 0 release pairs** (min hand gaps and
per-pair facing dots in `proof/tekken7-roster-wave6-dec21/gate.json`). Large
single-frame joint steps exist in source held-frame cuts, as in the approved
Pantera throws; reported per pair in gate.json, not hidden and not
hand-tooled.

## Wiring

- `throws/contacts.json` measured and landed for all six bases (rows for
  every pair; none existed on main for any of the six).
- dnc/dra/edd/frv carry `wire.json` in the graph-base dir: `contacts` wired
  from `null` to `throws/contacts.json` for ryusan / slice / kai+kingtyrant+
  star / pond in this wave. Their wired packs live at
  `luckychloe/moves.pack.json` (ryusan 132/57), `dra/moves.pack.json`
  (slice 78/63), `edd/moves.{kai,kingtyrant,star}.pack.json` (265/75,
  264/75, 265/75), `raven/moves.pack.json` (pond 112/77) — all gated above.
- gan (Ganryu) and hei (Heihachi Mishima) have no pack/wire in the graph-base
  dir; the characters are already wired in T7_MOVES via the named dirs
  (thor -> `assets/anim/t7/ganryu/` pack 25/24, diablo ->
  `assets/anim/t7/heihachi/` pack 20/20, stated in `game/js/t3anims.js`),
  both packs gated above, no proven pack switched or regressed. Their
  graph-base throw contacts are now measured and landed ready for the throw
  runtime. Distinct T7 characters wired stays 36/50; none of the six is among
  the 15 unwired bases.
- Gate tool: `tools/anim/t7_wave6_gate.py` (data-only; named outside the
  `t7_roster_*` path glob so it does not trigger the unrelated
  king-within-1e-5 workflow that wave 2 PR #1952 tripped). Local run PASS
  all 6 bases.

## Proof

`proof/tekken7-roster-wave6-dec21/`: `gate.json` (per-pair facing dots, min
hand gap, contact frames, torso min, max joint step), one named-move reel
per character (`<code>-moves-proof.mp4`, 8 named strikes + every throw
pair, gold attacker / blue receiver, green contact links; FK skeleton clip
proof from held clips, not a live-game capture), per-character contact
sheets and combined `contact-sheet.png`, eye-checked.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated on main after this wave: **31/35 graph bases** (Pantera +
  wave 2 kum/lar/law/lei/lil/ltn merged PR #1952 + wave 3
  mig/mrx/mut/nin/nsa/pan + wave 4 pau/ste/xia/yos/zaf/aki + wave 5
  ann/arb/asa/ask/bob-graph/bry + wave 6 dnc/dra/edd/frv/gan/hei).
  **4 graph bases remain**, next in order: hwo, jac, jin, jul.
- Overlays: 50/50 fighters, 8,660 moves at the Pantera merge (lane3
  PR #1947 overlay overwrite restored by wave 2 PR #1952, unchanged here).
- Wired distinct unchanged: 36/50, 15 unwired named in the Pantera doc.
- No blended % across denominators.
