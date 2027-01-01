# Brutus = Fahkumram: nsc bank held on main, 51 exact joins wired (2026-12-27)

Board before: 84 fighters, perfected 0/84. 12 owner-approved picks 961 wired / 833 UNMAPPED of 1794 rows (PR #2239). Brutus recorded 0/137, "no Fahkumram clip bank/stance held".

## Correction

That Brutus note was wrong. The Fahkumram Tekken 7 bank is held on main as code **nsc** since the Dec 23 alt-banks batch: `game/assets/anim/t7/nsc/` alt-bank 106 moves / 77 clips (shards 0/1/3/4/5), `stance.json` Fahkumram kamae 58f loop, graph 2089 moves, throws held. Host was `t7-nsc` standalone-template (no WH base named then). Identity proof held in repo: `game/assets/movesets/t7/UNWIRED15-GRAPH-REGISTRY.json` `characters.fahkumram.t7_code = "nsc"` (nscmot.bin), and `stance.json` character = "Fahkumram (Tekken 7)". Owner approved Brutus = Fahkumram 2026-12-27, so nsc host moves to bf-brutus primary (same pattern as mar->Aaron, nsd->Maime, kaz->Edwin).

## Rule (exact joins only, no generic, no invented)

Same as exact-join-48 (PR #2239): frame row joins a held alt-bank clip only when (1) input sequence is exact after removing parenthesised prior hits, trailing `, B` / `, D`, trailing parenthetical condition note, trailing hold `*`; AND (2) frame-row terminal damage equals held motbin damage (throw sentinel 16384 excluded).

## Result

| fighter | base | code | rows | joined now | wired | UNMAPPED | stance |
|---|---|---|---|---|---|---|---|
| bf-brutus | Fahkumram | nsc | 137 | +51 | 51 | 86 | wired-own 58f |

12 picks total: **1012 wired / 782 UNMAPPED** of 1794 (was 961/833). Perfected still **0/84** — every-input in-engine proof + owner eye still owed per fighter.

Remaining UNMAPPED in the 12: Edwin 63, Titan 18 (+322 inputs), Brutus 86, Hollow 16 (+175 inputs), Aaron 129, Maime 90, Tyneshia 102, Kobra 98, Cipher 81, Stick-Up 0, Viper 45, Triple XXX 54 = 782.

5 Brutus rows are input-exact against the alt-bank but fail the damage proof and stay UNMAPPED (no guessing): `3+4` frame 27 vs motbin 20, `d/f+3` 19 vs 15, `d+3+4 (Absorbs punch h/m)` 20 vs 15, `d/b+4` 191 vs 19, `u/b+3` 18 vs 20.

## Joins (51)

| frame input | joined input | clip | motbin move | terminal dmg |
|---|---|---|---|---|
| `1` | `1` | motbin_153 shard0 | Nc_lp00F | 7 |
| `1, 1` | `1,1` | motbin_154 shard3 | Nc_lphizi | 16 |
| `1, 2` | `1,2` | motbin_155 shard3 | Nc_lprp00 | 8 |
| `1, 2, 1` | `1,2,1` | motbin_156 shard4 | Nc_rplp00 | 15 |
| `1, 2, 1, 4` | `1,2,1,4` | motbin_157 shard4 | Nc_lprplprk | 23 |
| `1, 2, 4` | `1,2,4` | motbin_160 shard3 | Nc_rprk | 16 |
| `1, 4` | `1,4` | motbin_158 shard3 | Nc_lprk00 | 17 |
| `2` | `2` | motbin_159 shard1 | Nc_rp00 | 8 |
| `2, 4` | `2,4` | motbin_160 shard3 | Nc_rprk | 16 |
| `3` | `3` | motbin_162 shard1 | Nc_lk00 | 11 |
| `3, 1` | `3,1` | motbin_167 shard3 | Nc_lklp | 12 |
| `3, 1, 2` | `3,1,2` | motbin_168 shard4 | Nc_lklprp | 20 |
| `3, 1, 4` | `3,1,4` | motbin_170 shard4 | Nc_lklprk | 14 |
| `3, 1, 4, 4` | `3,1,4,4` | motbin_171 shard4 | Nc_lklprkrk | 23 |
| `3, 1, d+4` | `3,1,d+4` | motbin_169 shard4 | Nc_lklp2rk | 15 |
| `3, 4` | `3,4` | motbin_163 shard3 | Nc_lkrk | 18 |
| `4` | `4` | motbin_172 shard1 | Nc_rk00 | 14 |
| `f+2` | `f+2` | motbin_193 shard0 | Nc_rp00F | 13 |
| `f+2, 1` | `f+2,1` | motbin_194 shard3 | Nc_6rplp | 20 |
| `f+3` | `f+3` | motbin_201 shard1 | Nc_6lk | 18 |
| `f+1+2` | `f+1+2` | motbin_198 shard1 | Nc_6lrp | 21 |
| `f+3+4` | `f+3+4` | motbin_212 shard0 | Nc_WK00F | 30 |
| `d/f+1` | `d/f+1` | motbin_254 shard0 | Co_t_slpF | 10 |
| `d/f+1, 2` | `d/f+1,2` | motbin_255 shard3 | Nc_3lprp | 17 |
| `d/f+1, 4` | `d/f+1,4` | motbin_257 shard3 | Nc_3lprk | 23 |
| `d/f+2` | `d/f+2` | motbin_258 shard0 | Co_t_srpF | 10 |
| `d/f+2, 1` | `d/f+2,1` | motbin_259 shard3 | Nc_3rplp | 22 |
| `d/f+2, 3` | `d/f+2,3` | motbin_260 shard3 | Nc_3rplk | 11 |
| `d/f+4` | `d/f+4` | motbin_263 shard1 | Co_t_srkF | 15 |
| `d/f+4, 3` | `d/f+4,3` | motbin_264 shard3 | Nc_3rklk | 20 |
| `d+1` | `d+1` | motbin_239 shard1 | Nc_2lp | 18 |
| `d+2` | `d+2` | motbin_242 shard1 | Nc_2rp | 13 |
| `d+3` | `d+3` | motbin_244 shard1 | Nc_t_slk00 | 11 |
| `d+3, 4` | `d+3,4` | motbin_245 shard3 | Nc_2lkrk | 16 |
| `d+4` | `d+4` | motbin_247 shard1 | Co_t_srk00 | 15 |
| `d/b+1` | `d/b+1` | rotsm_288 shard1 | Co_t_slp00 | 5 |
| `d/b+2` | `d/b+2` | motbin_240 shard1 | Nc_t_srp00 | 16 |
| `d/b+2, 2` | `d/b+2,2` | motbin_241 shard3 | Nc_1rprp | 16 |
| `d/b+3+4` | `d/b+3+4` | motbin_249 shard1 | Nc_t_sWK00 | 25 |
| `b+1` | `b+1` | motbin_214 shard1 | Nc_lp00B | 20 |
| `b+2` | `b+2` | motbin_216 shard1 | Nc_rp00B | 15 |
| `b+2, 1` | `b+2,1` | motbin_217 shard3 | Nc_4rpclp | 20 |
| `b+2, 1*` | `b+2,1` | motbin_217 shard3 | Nc_4rpclp | 20 |
| `b+2, 3` | `b+2,3` | motbin_219 shard3 | Nc_4rplk | 23 |
| `b+3` | `b+3` | motbin_220 shard1 | Nc_lk00B | 27 |
| `b+4` | `b+4` | motbin_225 shard1 | Nc_rk00B | 14 |
| `b+4, 3` | `b+4,3` | motbin_226 shard3 | Nc_rk00B2 | 14 |
| `b+4, 3, 2` | `b+4,3,2` | motbin_227 shard4 | Nc_4rklkrp | 21 |
| `b+1+4` | `b+1+4` | motbin_224 shard1 | Nc_GuardH | 50 |
| `u/b+1` | `u/b+1` | motbin_134 shard1 | Nc_jplp00B | 20 |
| `u/f+2` | `u/f+2` | motbin_135 shard1 | Nc_jprp00F | 20 |

## Blockers unchanged

- Onyx=Eliza 35/52 in open PR #2210 (conflicting, instruction-gate + game-unit-tests failing), not main; not stacked on or duplicated here.
- Left-open seven (Cody=Jacky, Echo=Azucena, Hall=Bayman, Jager=Vanessa, Stan=Victor, Static=Reina, Wreck=Clive): proposal only, 0/7 locked, proposal clips 0.
- Tekken 8: frame data 43 characters held, clip bytes 0/43. Complete converted pack 0/18.
- Tyneshia/Kobra MVLT rows: no exact MVLT->motbin join held (join records carry name/anim/ref only, no input/damage).
- Brutus remaining 86: rage/state/WS/FC/SS/BT/throw rows need graph-state walk or throw-pair join against held nsc graph/throws, not alt-bank guessing. Own-slot locomotion bank owed (bound king bank is match key only).

Registry: `game/data/brutus-fahkumram-nsc-20261227.json`. Gate: `game/tests/brutus-fahkumram-nsc.test.mjs` (re-proves input + damage for all 51 against the held nsc alt-bank).

— Muse Cape
