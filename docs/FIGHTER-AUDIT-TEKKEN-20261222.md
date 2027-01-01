# Western Heart showcase/audit lane A — Tekken-source audit

Basis: `mhvnsnt/western-heart` main `bdd7f04` (task context), local snapshot in
`~/workspace/western-heart/showcase-audit/` (roster-parsed 84 fighters, moveset
index, T7 INDEX, UNWIRED15 registry, dynamic-gate txt, AGENT_COMMS/BOARD), plus
API text reads only (`/opt/hatch/bin/github call-read-tool`): WH
`tools/anim/t7_codes.json`, `game/assets/movesets/t7/INDEX.json`,
`game/assets/anim/t7/INDEX.json`, `lee-graph/graph.coverage.json`, wave docs
`docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md` + `TEKKEN7-ROSTER-WAVE2..7` +
`TEKKEN7-UNWIRED15-BAKE-2026-12-22.md`; `mhvnsnt/teardown-tekken7`
TRANSFER-MAP.md; `mhvnsnt/game-reverse-engineering`
`teardown/tekken7-steam/tkdata/mothead/FILL2-FIGHTER-CENSUS-2026-11-06.md`.
No repo code run, no checkout, PR #1982 untouched. Tekken names below are
technical source identifiers only, never shipped roster names.

## Denominators — read this first (three different ones, do not blend)

| Denominator | Count | Source |
|---|---|---|
| T7 graph codes in `t7_codes.json` | **51 codes** | API read, main bdd7f04 |
| …wired to ≥1 WH fighter (`wh` non-empty) | **36/51 codes → 41 WH fighters** | same file, counted here |
| …baked but unassigned (`wh=[]`) | **15/51 codes** | same file + UNWIRED15 registry |
| T7 frame-data overlay fighters | **50/50 fighters, 8,660 moves claimed** | Pantera doc / AGENT_COMMS |
| Graph bases baked+gated | **50/50 claimed** (35 roster waves + 15 unwired bake; lee-graph is the 51st code dir) | AGENT_COMMS Dec 22 |
| WH roster | 84 selectable; **83** in dynamic/moveset denominators (madelyn = test rig, excluded) | roster-parsed + board |

**Denominator inconsistency flagged:** board/comms shorthand "wired distinct
36/50" blends the 36 wired *codes* with the 50 *overlay* denominator.
36 wired + 15 unwired = **51 codes**, because Kuma (`kum`) and Panda (`pan`)
are separate graph codes but share the single `kuma` overlay slug (there is no
`panda` overlay slug in INDEX `t7_fighters`). Correct statements: wired
**36/51 codes**, overlays **50/50 slugs**, baked bases **51 code dirs**
(35 waves incl. both bears + lee-graph + 15 unwired) vs the "50/50" headline
which counts distinct overlay characters. Also "42 WH fighters play T7_MOVES"
(Pantera doc, 37 dirs) vs **41** WH ids in `t7_codes.json wh[]` counted here —
the 42nd is not named in either file; candidate double-mappings exist
(star has an Eddy pack in wave 6 *and* is listed under xia; gyou appears under
both paul and hwoarang in INDEX `wh_files`) but **no assignment is invented
here** — owner/lane must name the 42nd or correct to 41.

**Overlay count inconsistency flagged:** INDEX `t7_fighters[].move_count` sums
to **8,215** (verified API + local), not 8,660. The six restored overlays
(anna 354, armor-king 202, julia 236, lei 524, marduk 210, kuma 225 = 1,751,
Pantera doc) vs their INDEX counts (216/164/168/375/170/197) differ by 461,
and 8,215 + 461 = 8,676 ≠ 8,660 — a **16-move unexplained gap** on top of the
stale INDEX. INDEX `after.overlay_moves: 8215` and its per-slug counts for
those six are stale; overlay files themselves were not re-counted here.

## Wired bases: 36 codes → 41 WH fighters

Graph = total graph moves / reachable / unique clips gated (wave docs;
kin = Pantera doc; lee = graph.coverage.json reachable_clips list length).
Overlay = INDEX move_count unless corrected above.

| Code | T7 source base | WH fighter(s) wired | Graph moves/reachable/clips | Overlay moves | Pack wired | Throws/contacts |
|---|---|---|---|---|---|---|
| kin | King | pantera | 2,787 / 1,196 / 772 | 158 | 178 moves / 101 clips gated (pantera) | 267/267 throw clips, contacts 86/86 pairs (82 contact + 4 release) |
| aki | Armor King | yukihyo | 2,433 / 1,052 / 666 | 202 (INDEX says 164) | 68 moves / 47 clips gated (yukihyo, moves.pack.json) | 45/45 clips, contacts 10/10 pairs (10 with contact frames) |
| jin | Jin Kazama | demonio, rin | 2,227 / 954 / 601 | 146 | 76 moves / 53 clips gated (demonio, jin/moves.demonio.pack.json); 73 moves / 52 clips gated (rin, jin/moves.rin.pack.json) | 34/34 clips, contacts 8/8 pairs (8 with contact frames) |
| ste | Steve Fox | zui | 2,367 / 1,066 / 662 | 239 | 62 moves / 30 clips gated (zui, moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) |
| bry | Bryan Fury | retsu, skull | 2,319 / 1,000 / 605 | 173 | no pack in graph-base dir (character wired via named dir, see below) | 23/23 clips, contacts 5/5 pairs (5 with contact frames) |
| pau | Paul Phoenix | tou, gyou | 2,232 / 950 / 606 | 125 | 75 moves / 49 clips gated (tou, moves.tou.pack.json) | 42/42 clips, contacts 11/11 pairs (11 with contact frames) |
| hei | Heihachi Mishima | diablo | 2,480 / 1,078 / 648 | 124 | 20 moves / 20 clips gated (diablo, heihachi/moves.pack.json) | 37/37 clips, contacts 8/8 pairs (8 with contact frames) |
| edd | Eddy Gordo | kai, kingtyrant | 2,316 / 1,044 / 671 | 224 | 265 moves / 75 clips gated (kai, edd/moves.kai.pack.json); 264 moves / 75 clips gated (kingtyrant, edd/moves.kingtyrant.pack.json); 265 moves / 75 clips gated (star, edd/moves.star.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) |
| yos | Yoshimitsu | phantom | 2,520 / 1,221 / 753 | 378 | no pack in graph-base dir (character wired via named dir, see below) | 39/39 clips, contacts 10/10 pairs (10 with contact frames) |
| jac | Jack-7 | samura1 | 2,345 / 1,027 / 630 | 182 | 109 moves / 67 clips gated (samura1, jac/moves.pack.json) | 47/47 clips, contacts 13/13 pairs (13 with contact frames) |
| xia | Ling Xiaoyu | sakura, star | 2,437 / 1,123 / 681 | 220 | no pack in graph-base dir (character wired via named dir, see below) | 34/34 clips, contacts 8/8 pairs (8 with contact frames) |
| ask | Asuka Kazama | kinpo | 2,243 / 971 / 628 | 139 | 117 moves / 68 clips gated (kinpo, moves.pack.json) | 32/32 clips, contacts 7/7 pairs (7 with contact frames) |
| mut | Josie Rizal | waterfall | 2,195 / 940 / 609 | 135 | 86 moves / 61 clips gated (waterfall) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| bob | Bob | burger | 2,325 / 996 / 653 | 174 | 115 moves / 90 clips gated (burger, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| nin | Nina Williams | awapop | 2,483 / 1,098 / 681 | 189 | 143 moves / 72 clips gated (awapop) | 38/38 clips, contacts 9/9 pairs (9 with contact frames) |
| arb | Shaheen | scimitar | 2,099 / 874 / 556 | 100 | 58 moves / 39 clips gated (scimitar, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| lee | Lee Chaolan | purplerain | 2,303 / 1,039 / 652 | 202 | no pack row in wave docs (own-bank bind purplerain->t7_lee Dec 22, dynamic CLEAN) | not in wave throw tables — unverified here |
| jul | Julia Chang | nightwolf | 2,323 / 989 / 660 | 236 (INDEX says 168) | 25 moves / 25 clips gated (nightwolf, julia/moves.pack.json) | 39/39 clips, contacts 9/9 pairs (9 with contact frames) |
| mrx | Akuma | dio | 2,094 / 893 / 532 | 120 | 40 moves / 26 clips gated (dio) | 19/19 clips, contacts 5/5 pairs (5 with contact frames) |
| asa | Alisa Bosconovitch | cyborgx | 2,464 / 1,164 / 700 | 192 | 96 moves / 72 clips gated (cyborgx, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (5 with contact frames) |
| ltn | Katarina Alves | michiko | 2,091 / 896 / 577 | 109 | 95 moves / 54 clips gated (michiko) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| ann | Anna Williams | torch | 2,335 / 1,021 / 693 | 354 (INDEX says 216) | 134 moves / 77 clips gated (torch, moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) |
| mig | Miguel Caballero Rojo | bruno | 2,241 / 934 / 592 | 157 | 82 moves / 60 clips gated (bruno) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| nsa | Negan | negativo | 2,141 / 896 / 638 | 119 | no pack in graph-base dir (character wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| gan | Ganryu | thor | 2,265 / 983 / 644 | 139 | 25 moves / 24 clips gated (thor, ganryu/moves.pack.json) | 25/25 clips, contacts 6/6 pairs (6 with contact frames) |
| dra | Sergei Dragunov | slice | 2,254 / 977 / 620 | 141 | 78 moves / 63 clips gated (slice, dra/moves.pack.json) | 39/39 clips, contacts 9/9 pairs (9 with contact frames) |
| zaf | Zafina | mariposa-monarch | 2,319 / 1,005 / 696 | 188 | 69 moves / 56 clips gated (mariposa-monarch, moves.pack.json) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| lei | Lei Wulong | rave | 2,624 / 1,259 / 879 | 524 (INDEX says 375) | 80 moves / 55 clips gated (rave) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| law | Marshall Law | buffalo-bill | 2,388 / 1,076 / 656 | 225 | 99 moves / 72 clips gated (buffalo-bill) | 36/36 clips, contacts 8/8 pairs (8 with contact frames) |
| lar | Lars Alexandersson | chordz | 2,227 / 984 / 637 | 127 | no pack in graph-base dir (character pack wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| kum | Kuma | gashadokuro | 2,260 / 1,009 / 654 | 225 (INDEX says 197) | no pack in graph-base dir (character pack wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| pan | Panda | aotsuki | 2,268 / 1,015 / 660 | — | no pack in graph-base dir (character wired via named dir, see below) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| lil | Lili | silvertongue | 2,226 / 985 / 647 | 144 | 73 moves / 57 clips gated (silvertongue) | 28/28 clips, contacts 6/6 pairs (6 with contact frames) |
| frv | Master Raven | pond | 2,338 / 1,022 / 643 | 191 | 112 moves / 77 clips gated (pond, raven/moves.pack.json) | 33/33 clips, contacts 7/7 pairs (7 with contact frames) |
| dnc | Lucky Chloe | ryusan | 2,183 / 978 / 604 | 141 | 132 moves / 57 clips gated (ryusan, luckychloe/moves.pack.json) | 30/30 clips, contacts 6/6 pairs (6 with contact frames) |
| hwo | Hwoarang | tobi | 2,426 / 1,083 / 709 | 221 | 26 moves / 26 clips gated (tobi, hwoarang/moves.tobi.pack.json) | 37/37 clips, contacts 9/9 pairs (8 with contact frames) |

Totals check: 35 wave bases = 81,275 graph moves / 35,759 reachable / 22,863
clips gated (Pantera doc denominator; wave tables above sum to the gated
clips per wave: 772 + 4,050 + 3,712 + 4,064 + 3,830… see wave docs — wave 5
3,835 + wave6 3,830 + wave7 2,600 = 22,863). Lee-graph sits **outside** that 35-base denominator:
2,303 moves / 1,039 reachable / 652 reachable clips
in coverage file, no wave gate row, no throw-contact row found — purplerain
was bound to own bank `t7_lee` Dec 22 and is dynamic-CLEAN, but Lee has no
Pantera-gate wave proof in the docs read. **Missing: lee wave gate.**

Pack-depth honesty: graph clips held ≠ moves wired per fighter. Several wired
fighters play only a small pack subset (diablo 20/20, thor 25/24, nightwolf
25/25, tobi 26/26, gyou — no pack row at all in wave 4, only tou's pack;
gyou's T7_MOVES depth is unverified in docs read). Bases whose pack lives in a
named dir (kum, lar, nsa, pan, xia, yos, bry) have no pack counts in wave
tables — wiring claimed via named dirs, counts not re-verified here.

## Baked but unassigned: 15 codes, 0 WH fighters

Decoded source held in private GRE mothead (owner Steam T7 tkdata), sha256
registry in WH; baked Dec 22, 60 Hz gate PASS 15/15, clips 9,272/9,274
reachable (2 quarantined: kzm `rotsm_534`, knm `motbin_429`, FK 1.4e-05),
throw pairs 106 (105 contact + 1 release), 33,071 graph moves, 20,750
distinct anim refs. `t7_moves_wired: false` for all 15. **Missing for every
row: owner WH assignment + T7_MOVES wiring** (join registry
`UNWIRED15-JOIN.json`, 2,013 rows, exact-notation join 868/851 unique/548
unique named; fahkumram/kunimitsu/leroy/lidia have **no held frame-data file**,
join 0/0/0 — wiring those four needs frame data sourced first, graph alone
does not name moves).

| Code | T7 source base | WH fighter(s) | Graph moves/reachable/baked clips | Overlay moves | Pack | Throws |
|---|---|---|---|---|---|---|
| ita | claudio | — none (wh=[]) | 2,109 / — / 564/564 | 98 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| dvj | devil-jin | — none (wh=[]) | 2,222 / — / 638/638 | 141 | none — T7_MOVES not wired | 9 pairs (9 contact) |
| elz | eliza | — none (wh=[]) | 2,076 / — / 543/543 | 87 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| nsc | fahkumram | — none (wh=[]) | 2,089 / — / 623/623 | 137 | none — T7_MOVES not wired | 7 pairs (7 contact) |
| fen | feng | — none (wh=[]) | 2,293 / — / 629/629 | 166 | none — T7_MOVES not wired | 7 pairs (7 contact) |
| mry | geese | — none (wh=[]) | 2,081 / — / 527/527 | 106 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| crz | gigas | — none (wh=[]) | 2,109 / — / 565/565 | 103 | none — T7_MOVES not wired | 7 pairs (7 contact) |
| kzm | kazumi | — none (wh=[]) | 2,226 / — / 584/585 | 101 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| kaz | kazuya | — none (wh=[]) | 2,333 / — / 626/626 | 125 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| knm | kunimitsu | — none (wh=[]) | 2,309 / — / 730/731 | 185 | none — T7_MOVES not wired | 8 pairs (7 contact) |
| leo | leo | — none (wh=[]) | 2,258 / — / 634/634 | 167 | none — T7_MOVES not wired | 5 pairs (5 contact) |
| nsb | leroy | — none (wh=[]) | 2,230 / — / 694/694 | 124 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| nsd | lidia | — none (wh=[]) | 2,272 / — / 671/671 | 157 | none — T7_MOVES not wired | 6 pairs (6 contact) |
| mar | marduk | — none (wh=[]) | 2,365 / — / 671/671 | 210 (INDEX says 170) | none — T7_MOVES not wired | 15 pairs (15 contact) |
| mrz | noctis | — none (wh=[]) | 2,099 / — / 573/573 | 106 | none — T7_MOVES not wired | 6 pairs (6 contact) |

Pattern claims only (not assignments): feng→birodo and marduk→jotei appear as
no-file pattern claims in INDEX `no_file_characters` + GRE converter
fighter_field; both need owner pattern decision (pure vs additive) and a
birodo.json/jotei.json build. Devil Jin is **not** wired via demonio — demonio
plays Jin (`jin`) graph; dvj is standalone. nsb/nsc/nsd rotsm.arc are
byte-identical in GRE — throw-mask provenance for leroy/fahkumram/lidia must
be verified, not assumed (registry note).

## WH fighters with Tekken-series bases but NO T7 graph code

From roster-parsed bases vs `t7_codes.json` (83-fighter denominator; madelyn
excluded as test rig). These cannot be wired from T7 graph truth — no code
exists in the 51; any motion they play is donor/T3/other-source, not own-base
T7:

| WH id | Roster base | State |
|---|---|---|
| byou | Wang Jinrei | no T7 code (not in T7 roster); also bucket 404 blocker on board |
| docfrank | Bosconovitch | no T7 code |
| baek-master-white | Kevin (roster) / Baek (moveset file) | base CONFLICTED per INDEX wh_files note; Baek not a T7 fighter, no overlay; owner input owed |
| dxmmii-patchwork | Mokujin | no T7 code |
| dorowani | Gon | no T7 code (PURE pattern, T3-era) |
| chatur | True Ogre | no T7 code (PURE pattern) |
| megami | Jun Kazama | no T7 code; dynamic gate missing walkFwd |
| menajerii | Roger Jr. | no T7 code; dynamic gate missing light |
| zen | Dural (VF, not Tekken) | bank unmapped, no substitution (board) |
| star | Christie | **wired by proxy**: listed under xia (Xiaoyu) in t7_codes + Eddy pack wave 6; Christie has no T7 moveset — not own-base |
| pond | Raven | wired via frv Master Raven (successor base, file-stated) |

Remaining roster (bf-* wrestling line, bannon, charger, kronos, deathfang,
ryuji-rock, koreshi, vainabel, cainelias, etc.) has non-Tekken bases in
roster-parsed and is out of this lane's scope; INDEX wh_files does map some
bf-* files to tekken_base library slugs (king/xiaoyu/jin/heihachi/yoshimitsu/
bryan, 11-move files) — library donor mapping, not T7 graph wiring, not
counted as wired above.

## Roster-base vs wired-code mismatches (showcase risk)

Roster `moveset` field frequently disagrees with the wired T7 code (legacy
donor movesets): e.g. kai/zui/kinpo/waterfall/awapop/scimitar/purplerain/
michiko/torch all carry `moveset: demonio` in roster-parsed while their T7
graph wiring is edd/ste/ask/mut/nin/arb/lee/ltn/ann respectively; tou carries
`heihachi` but wires pau; kingtyrant/nightwolf/star/mariposa-monarch carry
`xiaoyu` but wire edd/jul/xia/zaf; burger/bruno/negativo/thor/slice carry
`bryan` but wire bob/mig/nsa/gan/dra. Showcase copy must cite the **code**
column above, not roster moveset names, or it will misattribute bases.
41/83 fighters (49.4%) are T7-graph-wired; 42/83 claimed in Pantera doc
(unreconciled, see above).

## Dynamic-gate cross-check (missing clips on wired fighters)

Latest board/comms: dynamic clean **19/83**, missing clips **12/83**, crush 39,
L ankle 34, R ankle 29. Missing-clip fighters who **are** T7-wired (graph held
but stance/walk/light clips missing in dynamic gate — bake/bind own bank is
the named route): kinpo (ask), waterfall (mut), scimitar (arb), cyborgx (asa),
michiko (ltn), bruno (mig), slice (dra) — stance+walk+light; burger (bob) —
light only (stance/walk bound Dec 22). Missing and **not** T7-wired: zen,
vainabel (stance+walk+light), megami (walkFwd), menajerii (light). So 8/12
missing-clip cases are wiring/bind gaps on held graph bases, not missing
source. (Local dynamic-gate txt snapshot is the older 84-fighter run; counts
above are board/comms latest, not re-measured here.)

## Source-truth notes (teardown + GRE)

- GRE census (2026-11-06) accounts 56 held motbin codes incl. variants
  (bs7 Kazumi boss, ja4, yhe, ykz, zak test slot) — none of the variant codes
  is in WH `t7_codes.json` (51); they are held source, unwired, unassigned.
- Census is **stale/conflicting** in two places vs later file-stated identity:
  it lists `aki` as Akuma (wave 4 stance.json + t7_codes say aki = Armor King,
  mrx = Akuma) and nsb/nsc/nsd as Negan variant slots with
  fahkumram/leroy/lidia "NOT HELD" (Dec 22 registry identity-files state
  nsb=leroy, nsc=fahkumram, nsd=lidia, baked+gated). Later file-stated
  identity wins; census should be errata'd, not cited for those codes.
- teardown-tekken7 TRANSFER-MAP: systems/formats/mechanics transfer; Tekken
  characters/names/models/voices never ship; base names are internal
  provenance labels only. Showcase must keep that line.
- WH `game/assets/anim/t7/INDEX.json` is stale (Oct 24 headline "ZERO T7 clip
  banks", per_fighter clips_available=false) with only a Dec 14 status note
  on top — do not cite it for current state; t7_codes + wave docs + registry
  are the current truth.

## Missing list (ranked)

1. **Owner assignment for 15 baked bases** (incl. feng/birodo, marduk/jotei
   pattern decisions) → then T7_MOVES wiring per UNWIRED15-JOIN; frame data
   still missing for fahkumram/kunimitsu/leroy/lidia joins.
2. **Lee wave gate** (graph held + purplerain clean, but no Pantera-gate
   throw/contact/pack row) and gyou pack depth; named-dir pack counts
   (kum/lar/nsa/pan/xia/yos/bry) unpublished in wave tables.
3. **Bind own banks** for 8 wired-but-missing-clip fighters (kinpo, waterfall,
   scimitar, cyborgx, michiko, bruno, slice, burger-light).
4. **Denominator fixes in docs**: 36/51 codes (not 36/50), 41 vs 42 WH
   fighters named, INDEX overlay counts refreshed (8,215 vs 8,660, 16-move
   gap explained), anim INDEX + GRE census errata (aki, nsb/nsc/nsd).
5. No-T7-code Tekken bases (byou, docfrank, baek-master-white, dxmmii,
   dorowani, chatur, megami, menajerii) need an explicit non-T7 source
   decision per fighter — nothing to wire from T7 graph truth.

— Muse Cape (showcase lane A)
