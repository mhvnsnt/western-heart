# Tekken 7 item 3 — roster wave 2: kum, lar, law, lei, lil, ltn gated (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Pantera-complete landed PR #1941 (main `3a910740`); roster gated was 1/35
graph bases (81,275 graph moves / 35,759 reachable / 22,863 unique clips;
overlays 50/50 fighters, 8,660 moves; distinct T7 characters wired in
T7_MOVES 36/50, 15 unwired named in
`docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`).

Wave 2 = next 6 graph bases after king/Pantera in per-base roster order.
Identity is file-stated only (`stance.json` `character` in each base dir;
pack `character` agrees where a pack exists). Same gate as Pantera: every
graph/pack/throw clip structural-gated (21 bones, finite root, unit
quaternions, frame counts match index; throw clip bytes/sha256 match
`pairs.json`), throw contacts measured for every unique pair under the
locked formula (pair frame fwd=root_t.x, lat=root_t.z; contact = thrower
hand to nearest receiver grab joint under 0.30 m, grab joints including
feet/toes per lane3 PR #1947's measured foot-grip extension; facing = hips +Z at
frame 0 vs direction to the other fighter), named-move proof reel per
character, contact sheet eye-checked. Approved Pantera throws untouched.
Data/API route only; no repo code run from a flagged checkout.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack | Throws | Reel |
|---|---|---|---|---|---|
| kum | Kuma (Tekken 7) | 2,260 / 1,009 / 654/654 | no pack in graph-base dir (character pack wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| lar | Lars Alexandersson (Tekken 7) | 2,227 / 984 / 637/637 | no pack in graph-base dir (character pack wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| law | Marshall Law (Tekken 7) | 2,388 / 1,076 / 656/656 | 99 moves / 72 clips gated (buffalo-bill) | 36/36 clips, contacts 8/8 pairs (8 with contact frames) | 16 segments |
| lei | Lei Wulong (Tekken 7) | 2,624 / 1,259 / 879/879 | 80 moves / 55 clips gated (rave) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| lil | Lili (Tekken 7) | 2,226 / 985 / 647/647 | 73 moves / 57 clips gated (silvertongue) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| ltn | Katarina Alves (Tekken 7) | 2,091 / 896 / 577/577 | 95 moves / 54 clips gated (michiko) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |

Wave totals: 13,816 graph moves, 6,209 reachable, **4,050/4,050 graph
clips gated**, 176/176 throw clips gated, **contacts measured 38/38 unique
pairs, all 38 with contact frames** (no release pairs this wave; min hand
gaps and per-pair facing dots in `proof/tekken7-roster-wave2-dec21/gate.json`).
Large single-frame joint steps exist in source held-frame cuts, as in the
approved Pantera throws; reported per pair in gate.json, not hidden and not
hand-tooled.

## Wiring

- `throws/contacts.json` measured for all six bases (rows for every pair);
  lar/law/lil/ltn landed in this wave. kum and lei contacts were already
  landed by lane3 (PR #1947) with the same extended-grab formula; this
  wave's recomputation matches the landed rows within 0.0001 rounding, so
  those files are kept untouched.
- law/lei/lil/ltn carry pack+wire in the graph-base dir: `wire.json`
  `contacts` wired from `null` to `throws/contacts.json` for
  buffalo-bill / rave (lane3 PR #1947) / silvertongue / michiko.
- kum (Kuma) and lar (Lars Alexandersson) have no pack/wire in the
  graph-base dir; their characters are already wired in T7_MOVES via the
  named dirs (`gashadokuro` -> `assets/anim/t7/kuma/`, `chordz` ->
  `assets/anim/t7/lars/`, stated in `game/js/t3anims.js`), so no proven pack
  was switched or regressed. Their graph-base throw contacts are now
  measured and landed ready for the throw runtime. Distinct T7 characters
  wired stays 36/50; none of the six is among the 15 unwired bases.
- Gate tool: `tools/anim/t7_roster_wave2_gate.py` (data-only).

## Proof

`proof/tekken7-roster-wave2-dec21/`: `gate.json` (per-pair facing dots, min
hand gap, contact frames, torso min, max joint step), one named-move reel
per character (`<code>-moves-proof.mp4`, 8 named strikes + every throw pair,
gold attacker / blue receiver, green contact links; FK skeleton clip proof
from held clips, not a live-game capture), per-character contact sheets and
combined `contact-sheet.png`, eye-checked.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated complete: **7/35 graph bases** (Pantera + kum, lar, law,
  lei, lil, ltn); **28 graph bases remain**, next in order: mig, mrx, mut,
  nin, nsa, pan, pau, ste, xia, yos, zaf, then the bases before king in
  per-base order (aki, ann, arb, asa, ask, bob-graph, bry, dnc, dra, edd,
  frv, gan, hei, hwo, jac, jin, jul).
- Overlays: 50/50 fighters, 8,660 moves. Lane3 PR #1947 (based on older
  main) had overwritten the six Pantera-filled overlay files
  (anna/armor-king/julia/lei/marduk/kuma) with smaller rbnorway versions
  and rewrote king contacts to 85 pairs (extended-grab rows, empty
  release pair dropped); this PR restores the approved Pantera overlay
  versions (354/202/236/524/210/225 = 1,751 moves, INDEX entries and
  totals updated to match) and the 86th measured king pair
  `rotsm_843|rotsm_844` (86/86, lane3 extended-grab rows kept).
- Wired distinct unchanged: 36/50, 15 unwired named in the Pantera doc.
- No blended % across denominators.
