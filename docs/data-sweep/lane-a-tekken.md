# Western Heart data sweep — Lane A: Tekken (all games)

Date: 2026-12-23 · Audited western-heart `main` @ `106b9c73` (267,834 files, git ls-tree)
Repos swept (gh CLI, no connector): `mhvnsnt/western-heart` (public),
`mhvnsnt/teardown-tekken7` (private, 6 docs), `mhvnsnt/game-reverse-engineering`
(private, tree truncated at 53,970 entries via API — counts below are WH-side +
named GRE paths, not a full GRE census), `mhvnsnt/tekken-8-saves` (private —
**saves only, noted, not used**: 77 files, Xbox global/customize/ghost/replay
backups + edited-v2/v3; zero decoded moveset/anim data),
`mhvnsnt/Tekken3Recompiled-private` (private, 1,850 files: PSX recomp source +
mods — Jun probe, outfit/skin packs, widescreen/all-characters packages;
no moveset tables; WH T3 data lives in western-heart itself).

## Denominators held / wired / gaps, per game

| Game | Held (decoded, in repos) | Wired in WH | Gap |
|---|---|---|---|
| **T8** | Frame data **43/43 chars, 6,676 moves** (`docs/t7t8-reference/frame-data-t8-full/`, wavu CC0); 8 clip-maps (`game/assets/anim/t8/clip-maps/`); GRE release `t8-community-pieces-v1` (26 assets: King/Jin/Bryan/Heihachi/Shaheen/Yoshimitsu/Asuka exports, name_keys 45,716, TKDataLoader); kaiutzi21 xlsx | Clip-maps joined for 8 fighters (pantera/phantom/skull/burger/kinpo/demonio/diablo/scimitar); owner locks: King→Pantera, Armor King→Yukihyō, Bob→Burger (+forms), Feng→Okashii Gyōza (`docs/t8-locks-registry-20261222.json`, merged PR #2005) | **Meshes/clips/arenas held 0** — no readable install (owner copy = Xbox Standard, encrypted; pass/DLC not owned). T8 layer = frame overlay + clip-maps until PC/community extraction lands. PR #2009 (Gyōza Feng pack, join 106/166) OPEN, mergeable, checks: instruction-gate/verify-deliverables/game-unit-tests FAILURE |
| **T7** | Graph source **51/51 codes** decoded (GRE `teardown/tekken7-steam/tkdata/mothead/{json,bin,mask,movelist,nua}`, owner Steam tkdata, sha256 registry in WH); baked anim dirs for all 51 codes (`game/assets/anim/t7/`, 2,918 files; king 290, others ~39–68/dir); overlay 45 fighters/6,909 moves (`game/assets/movesets/t7/INDEX.json`); frame data 47 chars + SOURCE (`frame-data-t7/`); teardown-tekken7 = DOCS-grade only (6 files, no binaries) | **36/51 codes assigned** in `tools/anim/t7_codes.json` covering 41 WH fighters; census fighter-level 42/45 play real T7 clips (Dec 21, move-level % unclaimed); Pantera throws 78/78, throw index 267/267 | **15/51 baked-but-unassigned** (`wh=[]`): ita Claudio, dvj Devil Jin, elz Eliza, nsc Fahkumram, fen Feng, mry Geese, crz Gigas, kzm Kazumi, kaz Kazuya, knm Kunimitsu, leo Leo, nsb Leroy, nsd Lidia, mar Marduk, mrz Noctis (33,071 graph moves, 20,750 anim refs). Pantera throw contacts 16/86 pairs |
| **T6 / TTT2** | T6 PSP: cipher solved, 76/76 gzip containers byte-exact, movesets for 18 chars ×3 versions (`teardown/tekken6/movesets/`, 55 files; 3,849 teardown files); TTT2: 56 teardown files, container/XML decode, roger_jr frame data only | T3-anim bank includes `*_ttt2` dirs (anna/bosconovitch/bryan/eddy/heihachi/hwoarang/jin…) | T6 movesets not assigned to WH fighters (reference/bank only); TTT2 frame data 1 char |
| **T5** | Frame data **32 chars** (`frame-data-t5/`, wavu); teardown 100 files (ISO inventory, Devil Within decode: motion bank/curves/index, audio, stages); customization parts catalog + GLBs (`customization/parts/tekken5/`, 298 tekken5 paths) | Parts catalog available to creation suite | No T5 moveset/anim bank wired to roster; TK5DATA0/1 proprietary blobs not decoded to moves |
| **T3** | Movesets **20 fighters** extracted (`teardown/tekken3/movesets/`, 43 files; e.g. king 652 rows/218 attacks, xiaoyu 594/243; Mokujin bank missing, size-0); teardown 19,499 files; anim bank `game/assets/anim/t3/` 1,989 files / 105 dirs; Tekken3Recompiled-private = recomp+mods (see above) | T3 anim bank is a live WH bank (t3anims) | Mokujin 0; move names not in banks (ARC text) |

## Roster gaps where data EXISTS — wiring state (no new code this lane: claim = these 2 files only)

Owner-locked / assigned but not yet wired in `t7_codes.json` (`wh=[]` on main):
1. **fen Feng → Okashii Gyōza** — owner lock, pack built in **PR #2009** (open; fix instruction-gate/verify/game-unit-tests, then merge green-only). Gyōza model/rig still owed (Tripo).
2. **dvj Devil Jin → Demonio devil form** — assigned in merged PR #1989 (`docs/BASE-ASSIGN-LANE-A-2026-12-22.md`); pack + devil model + trigger/cost owner decision owed. `wh=[]` deliberately until pack gates (bank-clobber risk).
3. **nsb Leroy → Master Sensei (blend)** — same PR #1989 assignment; stub currently 11 moves on Heihachi kit.
4. **knm/crz/mrz/elz → Rin/Retsu/Kai/Star** — duplicate-split proposal **PR #2006** open (no wiring yet, owner approval owed; Rin≠Jin per owner, Phantom keeps Yoshimitsu).
5. Remaining 9 unassigned with full baked data, no owner assignment yet:
   ita, nsc, mry, kzm, kaz, leo, nsd, mar, + (fen/dvj/nsb above) — best-fit table merged PR #1994 (`docs/BESTFIT-ASSIGN-2026-12-22.md`); 13 draft originals stay OUT of game per owner reversal (Mercialaga draft only).
   Note nsb/nsc/nsd rotsm.arc byte-identical in GRE — verify throw-mask provenance before claiming throw clips for leroy/fahkumram/lidia.

Exact next wiring diffs (ready, not applied here to avoid clobbering PR #2006/#2009 lanes):
`t7_codes.json`: fen→`["okashii-gyoza"]` lands with PR #2009; dvj/nsb stay `[]`
until packs gate; knm/crz/mrz/elz flip only on owner approval of PR #2006.

## Sources
wavu.wiki CC0 (T8/T5 frame), TekkenDocs/rbnorway (T7 frame), Kaiutzi21/Tekken8Movesets
CC BY-NC + TekkenMods 6006/7506 (T8 pieces, GRE release), TKMovesets2 GPL-3.0 decoder,
owner Steam T7 tkdata (GRE mothead), owner T3/T5/T6 disc extractions in WH teardown/.
Raw binaries stay in private GRE; public WH holds registries/hashes/derived packs only.

Proof sheet: `lane-a-tekken-proof.png` beside this file.

— Muse Cape (data-sweep lane A)
