# Tekken 7 item 3 — roster wave 7 (final): hwo, jac, jin, jul gated 35/35 + unwired-15 per-move join (Dec 21, 2026)

Owner order: Pantera throws APPROVED PERFECT, method locked, roll out
roster-wide in order, all characters movesets/throws/animations, contacts
gated, named-move proof reel per character, board to 100%, nothing hostage.
Wave 6 merged PR #1960, main `f397d8b69b1b`, gated 31/35. This wave gates the
final 4 graph bases in per-base order: hwo, jac, jin, jul. Identity file-stated
only (`stance.json` character): hwo Hwoarang, jac Jack-7, jin Jin Kazama,
jul Julia Chang. Same locked Pantera gate as waves 2-6 (structural clip gate,
throw contacts under 0.30 m grab incl. feet/toes, facing, pairing file-stated
`_n`/`_y` incl. variants jac `Jc_wpress_n`/`wpress_y`, `houri2_n`/`houri_y2`,
jul `Jl_Cnage00_n`/`nagexx1c_y`). Approved Pantera throws untouched.

## Per-base denominators (all gated, 0 errors)

| Base | Identity (file-stated) | Graph moves total / reachable / clips gated | Pack(s) | Throws | Reel |
|---|---|---|---|---|---|
| hwo | Hwoarang (Tekken 7) | 2,426 / 1,083 / 709/709 | 26 moves / 26 clips gated (tobi, hwoarang/moves.tobi.pack.json) | 37/37 clips, contacts 9/9 pairs (8 with contact frames) | 17 segments |
| jac | Jack-7 (Tekken 7) | 2,345 / 1,027 / 630/630 | 109 moves / 67 clips gated (samura1, jac/moves.pack.json) | 47/47 clips, contacts 13/13 pairs (13 with contact frames) | 21 segments |
| jin | Jin Kazama (Tekken 7) | 2,227 / 954 / 601/601 | 76 moves / 53 clips gated (demonio, jin/moves.demonio.pack.json); 73 moves / 52 clips gated (rin, jin/moves.rin.pack.json) | 34/34 clips, contacts 8/8 pairs (8 with contact frames) | 16 segments |
| jul | Julia Chang (Tekken 7) | 2,323 / 989 / 660/660 | 25 moves / 25 clips gated (nightwolf, julia/moves.pack.json) | 39/39 clips, contacts 9/9 pairs (9 with contact frames) | 17 segments |

Wave totals: 9,321 graph moves, 4,053 reachable,
**2,600/2,600 graph clips gated**, 157/157 throw
clips gated, **contacts measured 39/39 unique pairs,
38 with contact frames, 1 release pair** (hwo `nagexx15_n`, empty
rows = measured no hand contact, never faked; reel sheet shows receiver down,
thrower airborne, no green link). All waves together: graph clips gated
**22,863/22,863** (Pantera 772 + wave2 4,050 + wave3 3,712 + wave4 4,064 +
wave5 3,835 + wave6 3,830 + wave7 2,600), denominator 81,275 graph moves /
35,759 reachable. **Roster gated 35/35 graph bases, 0 remain.**

## Wiring (wave 7)

- `throws/contacts.json` landed hwo/jac/jin (none on main before). jul contacts
  already on main; recomputed rows match within 0.0001, kept untouched.
- jac/jin `wire.json` contacts wired `null` -> `throws/contacts.json`
  (samura1; demonio+rin). hwo/jul have no wire.json in the graph-base dir;
  already wired in T7_MOVES via named dirs (tobi -> `hwoarang/` pack 26/26,
  nightwolf -> `julia/` pack 25/25), packs gated, untouched.
- Gate tool `tools/anim/t7_wave7_gate.py`; local run PASS (see proof gate.json).
- Proof `proof/tekken7-roster-wave7-dec21/`: gate.json, 4 named-move reels
  (8 strikes + every throw pair), contact sheets eye-checked.

## The 15 unwired T7 characters — verified list, per-move join, honest anim state

List verified exact against the Pantera doc: claudio, devil-jin, eliza,
fahkumram, feng, geese, gigas, kazumi, kazuya, kunimitsu, leo, leroy, lidia,
marduk, noctis. **No graph base or clip dir for any of the 15 is held under
`game/assets/anim/t7/` on main** (directory listing verified; the 35 graph
bases are the wired characters), and no WH fighter is mapped to 14 of them in
`game/assets/movesets/t7/INDEX.json` `wh_files` (feng -> birodo and marduk ->
jotei are no-file characters with pattern/owner decision owed; devil-jin
appears only via demonio variants whose wired base is Jin). Wiring them into
T7_MOVES today would require inventing a WH fighter/bank assignment or
substituting another character's clips — both banned, neither done.

What is wired now: `game/assets/movesets/t7/UNWIRED15-JOIN.json`, the per-move
join registry for all 15 (identity file-stated from overlay character + held
t7chicken `fullname` where held; every row carries its exact
`anim_lookup_key`). Overlay moves joined to held t7chicken frame-data rows by
exact normalized notation (ambiguous hits listed, never picked;
fahkumram/kunimitsu/leroy/lidia have no t7chicken file held, frame_data null;
devil-jin overlay file landed lane F PR #1963, 141 moves, joined like the rest). INDEX.json
entries for the 15 now point at this registry; overlay counts unchanged
(50/50 fighters, 8,215 INDEX moves after lane F PR #1963; 15-character INDEX total 1,973, join rows 2,013 because marduk file holds 210 vs INDEX 170).

| Slug | Identity (file-stated) | Overlay moves (INDEX) | Join rows | Frame-data file held | Joined exact | Unique | Unique named |
|---|---|---|---|---|---|---|---|
| claudio | Claudio | 98 | 98 | docs/t7t8-reference/frame-data-t7/claudio.json | 49 | 49 | 31 |
| devil-jin | Devil Jin | 141 | 141 | docs/t7t8-reference/frame-data-t7/deviljin.json | 86 | 82 | 53 |
| eliza | Eliza | 87 | 87 | docs/t7t8-reference/frame-data-t7/eliza.json | 24 | 24 | 15 |
| fahkumram | fahkumram | 137 | 137 | none held | 0 | 0 | 0 |
| feng | Feng Wei | 166 | 166 | docs/t7t8-reference/frame-data-t7/feng.json | 100 | 100 | 58 |
| geese | Geese Howard | 106 | 106 | docs/t7t8-reference/frame-data-t7/geese.json | 51 | 51 | 41 |
| gigas | Gigas | 103 | 103 | docs/t7t8-reference/frame-data-t7/gigas.json | 61 | 60 | 44 |
| kazumi | Kazumi Mishima | 101 | 101 | docs/t7t8-reference/frame-data-t7/kazumi.json | 60 | 60 | 43 |
| kazuya | Kazuya Mishima | 125 | 125 | docs/t7t8-reference/frame-data-t7/kazuya.json | 69 | 67 | 45 |
| kunimitsu | kunimitsu | 185 | 185 | none held | 0 | 0 | 0 |
| leo | Leo | 167 | 167 | docs/t7t8-reference/frame-data-t7/leo.json | 102 | 100 | 59 |
| leroy | leroy | 124 | 124 | none held | 0 | 0 | 0 |
| lidia | lidia | 157 | 157 | none held | 0 | 0 | 0 |
| marduk | Craig Marduk | 170 | 210 | docs/t7t8-reference/frame-data-t7/marduk.json | 210 | 204 | 124 |
| noctis | Noctis | 106 | 106 | docs/t7t8-reference/frame-data-t7/noctis.json | 56 | 54 | 35 |

Join totals: 2,013 rows, 868 joined exact-notation, 851 unique, 548 unique
named. Anim status per row: `UNMAPPED_NO_GRAPH_BASE_HELD`. Exact unblock per
character: extract that character's own T7 graph/clips (TKMovesets2
live-memory route named in the anim INDEX) and owner assigns the WH
fighter/bank; then the registry's anim_lookup_keys wire per move with the
locked Pantera gate. Distinct T7 characters wired in T7_MOVES stays 36/50
until that extraction + assignment; no number rounded up.

## Item 3 % (proof denominators, nothing rounded up)

- Roster gated: **35/35 graph bases**, graph clips 22,863/22,863.
- Overlays 50/50 fighters, 8,215 INDEX moves (lane F PR #1963; marduk file 210 vs INDEX 170 stated). Wired distinct 36/50, 15 unwired
  with per-move join registry landed (above).
- No blended % across denominators.
