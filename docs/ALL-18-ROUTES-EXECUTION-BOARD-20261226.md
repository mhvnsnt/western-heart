# Western Heart — all-18-routes execution board (2026-12-26, lane D)
PARTIAL: board/registry/test/panel complete; 10 of 18 routes blocked on readable owned PC installs, dynamic clean 19/83, perfected 0/83 — shortfalls stated first, per route below.

— Muse Cape

Single board consolidating the 18-route denominator from PR #2189 with the
Tekken 8 companion route (PR #2188), rig-fix-six (PR #2187) and lane C
(PR #2186), verified against live main `050c880b` (merge of PR #2183;
#2184/#2185 already in main history). This lane adds only the execution
mapping — next automatic stage, blocker, owner-tap class per route. It does
not duplicate the content lanes; source detail stays in those PRs.

## Honest denominators (unchanged by this board)

- Dynamic clean **19/83**, perfected **0/83**, selectable 84/84, structural 83/83.
- Routes: **18** = 7 held-partial + 1 downloadable + 10 tool-only-owned-PC.
- Complete legal converted pack in hand: **0/18** (+ Tekken 8 companion 0).
- Open PR state at verification: #2186 all checks pass (dynamic skipping);
  #2187 verify-deliverables FAIL; #2188 instruction-gate FAIL;
  #2189 canon-names FAIL (source names inside `game/data` — this board keeps
  full source names in docs only and route codes in `game/**`).
  None of #2187–#2189 is merged, so no count moves.

## Owner-tap law

Owner tap **only** for PC installs and verdicts. Pipeline stages 1–8
(extract/decode → canonical → bone-role map → retarget → exact join →
WH identity reskin → bundle → headless every-input proof) are automatic;
stage 9 is the owner verdict. Missing bytes stay UNMAPPED explicit;
generic fallback and hand-tooled substitutes are banned.

## The 18 routes

| Route | Pri | Status | Next automatic stage | Blocker | Owner tap |
|---|---|---|---|---|---|
| Tekken 7 / TTT2 / Tekken 3 | P0 | held-partial | 5-exact-join: batch exact-name join of remaining rows from held graph/clip banks | exact joins for remaining rows unproven; T8-quality replacements absent (companion route) | verdict |
| Dead or Alive 6 / 5 | P0 | held-partial | 5-exact-join: build number-to-move map from held clips, then wire fight moves | number-to-move map missing; fight-move wiring 0/12816 | verdict |
| Urban Reign | P0 | held-partial | 5-exact-join: name-proof batch for 461 blocked-unproven inputs (529 already wired) | 461 inputs blocked-unproven; 87 name-only need capture proof | verdict |
| AKI No Mercy / VPW2 | P0 | held-partial | 4-retarget: batch identity/retarget completion with held converter (5762 clips wired) | identity/retarget completion unfinished | verdict |
| Def Jam: Fight for NY | P0 | held-partial | 1-extract-decode: decode .orl/.ord motion on held bytes with held converter | playable clips 0 until .orl/.ord decoder lands | verdict |
| Fire Pro Wrestling World / KOC2 | P1 | held-partial | 7-bundle: wire full CPU logic/personality + priority attacks from held data | full CPU/sim wiring unfinished | verdict |
| Samurai Shodown V/VI (Kusaregedo) | P0 | held-partial | 4-retarget: retarget held timing/hitboxes (819 sprites, 361 actions) onto Burger 3D body | 3D clip bytes 0 and no 3D source exists in any entry; body retarget is the only route | verdict |
| KayKit / Quaternius / CMU CC0 + Mixamo | P1 | downloadable | 1-extract-decode: download + pack catalogued CC0/Mixamo motion as ship-safe generic fill | not yet downloaded/packed; never label as a named retail moveset | verdict |
| Street Fighter 6 | P0 | tool-only-owned-pc | 1-extract-decode: one extractor run (REE.PAK/RETool + RE Mesh Editor + MMDK dictionary) over readable install | clip/mesh/rig bytes 0; readable owned PC install absent | pc-install+verdict |
| King of Fighters XV | P0 | tool-only-owned-pc | 1-extract-decode: one FModel/umodel (UE4) extractor run over readable install | mesh/rig/clip bytes 0; readable owned PC install absent | pc-install+verdict |
| Virtua Fighter 5 R.E.V.O. | P0 | tool-only-owned-pc | 1-extract-decode: Dragon Engine .par extractor run + decode proof over readable install | mesh/rig/clip bytes 0 and .par decode unproven; readable owned PC install absent | pc-install+verdict |
| Naruto Ultimate Ninja Storm | P0 | tool-only-owned-pc | 1-extract-decode: one FModel/umodel (UE4) extractor run over readable install | mesh/rig/clip bytes 0; readable owned PC install absent | pc-install+verdict |
| WWE 2K26 (+2K25/24 back-catalog) | P0 | tool-only-owned-pc | 1-extract-decode: CakeTools/CakeView + model formatter extractor run over readable install | full models/rigs/moves/entrances/arenas/announcer not held; readable owned PC install absent (Xbox copy encrypted) | pc-install+verdict |
| Dragon Ball Sparking! ZERO | P0 | tool-only-owned-pc | 1-extract-decode: umodel UE5.1 + FModel extractor run for Map006, 9/9 categories | Map006 bytes 0/9 (interim CC-BY reskin wired); readable owned PC install absent | pc-install+verdict |
| SoulCalibur VI | P1 | tool-only-owned-pc | 1-extract-decode: one FModel/umodel UE4.17 extractor run over readable install | 0 bytes held; readable owned PC install absent | pc-install+verdict |
| Mortal Kombat 1 / Injustice 2 | P1 | tool-only-owned-pc | 1-extract-decode: umodel ACL / Gildor extractor run over readable install | mesh/rig/clip/facial/arena bytes 0; readable owned PC install absent | pc-install+verdict |
| Yakuza / Like a Dragon + Judgment | P1 | tool-only-owned-pc | 1-extract-decode: Dragon Engine .par + GMT/GMD extractor run over readable install | chara/motion/stage bytes 0 (teardown docs only); readable owned PC install absent | pc-install+verdict |
| Nioh / Nioh 2 | P1 | tool-only-owned-pc | 1-extract-decode: Project-G1M g1m/g1a extractor run over readable install | 0 held / 0 wired; readable owned PC install absent | pc-install+verdict |

Companion (not counted in the 18): **Tekken 8** — tool-only-owned-PC,
frame 43/43 held, asset bytes 0, next stage 1-extract-decode once a
readable owned PC install exists; owner tap pc-install+verdict (PR #2188).

## Execution order

1. **Now, no install (8 routes):** the 7 held-partial batches + CC0/Mixamo
   pull, in priority order, each ending in headless proof → owner verdict.
2. **One PC-install day (10 routes + Tekken 8):** each install unlocks one
   whole-roster extractor run, then stages 2–8 run automatically.
3. Rig-fix-six (#2187) and lane C residuals (#2186) feed the same verdict
   queue; dynamic clean only moves on in-engine proof + owner verdict.

## Proof

- Registry: `game/data/all-18-routes-20261226.json`
- Gate: `game/tests/all-18-routes-20261226.test.mjs`
- Panel: `docs/proof/all-18-routes-20261226/panel.png` — labelled diagram
  generated from the registry, **not gameplay**.

— Muse Cape
