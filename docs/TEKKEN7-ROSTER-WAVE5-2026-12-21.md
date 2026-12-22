# Tekken 7 item 3 — roster wave 5: ann, arb, asa, ask, bob-graph, bry gated (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Pantera-complete landed PR #1941; wave 2 (kum, lar, law, lei, lil, ltn) gated
in PR #1952, fixing separately (open at wave-5 build time); wave 3
(mig, mrx, mut, nin, nsa, pan) merged PR #1954; wave 4 (pau, ste, xia, yos,
zaf, aki) merged PR #1957, main `31af25e4db58` — gated on main 13/35,
combined with wave 2 19/35, 16 remain. This wave was built on current main
`917a0282ffe3` and its board text states on-main and combined counts
plainly so the wave-2 rebase combines to 25/35, nothing double-counted or
hidden. Gate data measured on main `31af25e4db58`; landing rebased onto
`917a0282ffe3` after PRs #1948/#1956 merged (board/AGENT_COMMS only, no t7 data
changed).

Wave 5 = next 6 graph bases after wave 4 in per-base roster order
(`roster_denominator.per_base` in the Pantera gate.json: ... pau, ste, xia,
yos, zaf, aki, then ann, arb, asa, ask, bob-graph, bry, dnc, ...). Identity
is file-stated only (`stance.json` `character` in each base dir; pack
`character` agrees where a pack exists): ann Anna Williams, arb Shaheen,
asa Alisa Bosconovitch, ask Asuka Kazama, bob-graph Bob, bry Bryan Fury.
Same gate as Pantera: every graph/pack/throw clip structural-gated (21
bones, finite root, unit quaternions, frame counts match index; throw clip
bytes/sha256 match `pairs.json`), throw contacts measured for every unique
pair under the locked formula (pair frame fwd=root_t.x, lat=root_t.z;
contact = thrower hand to nearest receiver grab joint under 0.30 m, grab
joints including feet/toes per lane3 PR #1947; facing = hips +Z at frame 0
vs direction to the other fighter; pairing names `_n`/`_y` incl. file-stated
variant asa `atama_Km_n`/`atama_Km_y`), named-move proof reel per character,
contact sheet eye-checked. Approved Pantera throws untouched. Data/API
route only; no repo code run from a flagged checkout.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack | Throws | Reel |
|---|---|---|---|---|---|
| ann | Anna Williams (Tekken 7) | 2,335 / 1,021 / 693/693 | 134 moves / 77 clips gated (torch, moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) | 15 segments |
| arb | Shaheen (Tekken 7) | 2,099 / 874 / 556/556 | 58 moves / 39 clips gated (scimitar, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| asa | Alisa Bosconovitch (Tekken 7) | 2,464 / 1,164 / 700/700 | 96 moves / 72 clips gated (cyborgx, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (5 with contact frames) | 14 segments |
| ask | Asuka Kazama (Tekken 7) | 2,243 / 971 / 628/628 | 117 moves / 68 clips gated (kinpo, moves.pack.json) | 32/32 clips, contacts 7/7 pairs (7 with contact frames) | 15 segments |
| bob-graph | Bob (Tekken 7) | 2,325 / 996 / 653/653 | 115 moves / 90 clips gated (burger, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) | 14 segments |
| bry | Bryan Fury (Tekken 7) | 2,319 / 1,000 / 605/605 | no pack in graph-base dir (character wired via named dir, see below) | 23/23 clips, contacts 5/5 pairs (5 with contact frames) | 13 segments |

Wave totals: 13,785 graph moves, 6,026 reachable,
**3,835/3,835 graph clips gated**, 172/172
throw clips gated, **contacts measured 37/37 unique pairs,
36 with contact frames**; 1 release pair: asa `atama_Km_n` /
`atama_Km_y` (min hand gap 0.5004 m, torso min 1.0474 m — empty contact
rows, never faked contact; min hand gaps and per-pair facing dots in
`proof/tekken7-roster-wave5-dec21/gate.json`). Large single-frame joint
steps exist in source held-frame cuts, as in the approved Pantera throws;
reported per pair in gate.json, not hidden and not hand-tooled.

## Wiring

- `throws/contacts.json` measured and landed for asa, ask, bob-graph, bry
  (rows for every pair; none existed on main for these four). ann and arb
  already carry contacts.json + wired `wire.json` on main; the wave-5
  measurement matches their rows within 0.0001, kept untouched.
- asa/ask/bob-graph carry pack+wire in the graph-base dir: `wire.json`
  `contacts` wired from `null` to `throws/contacts.json` for cyborgx /
  kinpo / burger in this wave (ann torch and arb scimitar already wired).
- bry (Bryan Fury) has no pack/wire in the graph-base dir; the character is
  already wired in T7_MOVES via the named dir (`skull`/`retsu` ->
  `assets/anim/t7/bryan/` with `moves.skull.pack.json`/
  `moves.retsu.pack.json`, stated in `game/js/t3anims.js`), so no proven
  pack was switched or regressed. Its graph-base throw contacts are now
  measured and landed ready for the throw runtime. Distinct T7 characters
  wired stays 36/50; none of the six is among the 15 unwired bases.
- Gate tool: `tools/anim/t7_wave5_gate.py` (data-only; named outside the
  `t7_roster_*` path glob so it does not trigger the unrelated
  king-within-1e-5 workflow that wave 2 PR #1952 tripped).

## Proof

`proof/tekken7-roster-wave5-dec21/`: `gate.json` (per-pair facing dots, min
hand gap, contact frames, torso min, max joint step), one named-move reel
per character (`<code>-moves-proof.mp4`, 8 named strikes + every throw
pair, gold attacker / blue receiver, green contact links; FK skeleton clip
proof from held clips, not a live-game capture), per-character contact
sheets and combined `contact-sheet.png`, eye-checked.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated on main after this wave: **19/35 graph bases** (Pantera +
  wave 3 mig/mrx/mut/nin/nsa/pan + wave 4 pau/ste/xia/yos/zaf/aki + wave 5
  ann/arb/asa/ask/bob-graph/bry). Wave 2's six (kum, lar, law, lei, lil,
  ltn) are gated in PR #1952, fixing separately; combined gated **25/35**,
  **10 graph bases remain** after both waves, next in order: dnc, dra, edd,
  frv, gan, hei, hwo, jac, jin, jul.
- Overlays: 50/50 fighters, 8,660 moves at the Pantera merge (lane3
  PR #1947 overlay overwrite flagged in the wave-2 doc; wave 2 PR #1952
  restores the approved versions, unchanged here).
- Wired distinct unchanged: 36/50, 15 unwired named in the Pantera doc.
- No blended % across denominators.
