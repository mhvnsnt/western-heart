# Western Heart lane C — Ryusan exact done audit — 2026-12-31

— Muse Fringe

Owner question (Dec 31): are all moveset and animations done for Ryusan?

## Plain answer: NO — not all done

Ryusan is playable on a real Lucky Chloe (Tekken 7) base and a large exact
core is wired and partly proven in-engine, but **more than half her logical
moveset rows still have no exact per-move clip**. Exact-covered today:
**140/301 logical rows (46.5%)** = 132 exact T7 pack rows + 8 exact throw
rows. **161/301 rows (53.5%) have no exact clip** and fall back to generic
bank presentation (explained below). Her 6 canon specials are **0/6**
authored. One exact throw situation crashes in-engine (left-side 1+3),
one is not yet proven exact in-engine (right-side 1+3 resolved to the
front pair in capture), her texture fix is merged but not yet re-proven
textured in-engine, and she is still clean *candidate* 21, not counted
in the proven clean 20/84.

Verified fresh Dec 31 from `mhvnsnt/western-heart` main
`b785d4b7e8a54b42efa81f2e3f373f6078755f1d` (2026-12-31T09:40:26Z,
"Ryusan white-glow fix: stale textureless bucket copy") via `gh api`
contents/tree only — no full clone, no push/merge, no old panel re-shown.
Files recounted directly: `game/assets/movesets/ryusan.json`,
`game/assets/anim/t7/luckychloe/moves.pack.json`,
`game/assets/anim/t7/dnc/throws/pairs.json`,
`game/assets/anim/t7/hit-reactions/index.json`,
`game/js/receiver-situation.js`, `game/js/fighter.js`,
`game/js/t3anims.js`, `game/js/t7-throw-clips.js`,
`game/js/asset-config.js`, `game/js/assets.js`,
`game/data/jiggle-chain-inventory-20261230.json`,
`game/data/roster-regate-actual-20261228.json`, plus the Dec 30/31 docs
named in Sources. PRs #2258, #2262, #2263, #2264, #2267, #2268 all
confirmed merged on main.

## Exact done vs not-done, with denominators

| Area | Done (exact / proven) | Not done | Denominator / note |
|---|---|---|---|
| Base | Lucky Chloe T7 base wired: `tekken_base`/`t7_base` = luckychloe, `T7_STANCES` + `T7_MOVES` ryusan→luckychloe, `T7_THROW_BASES` ryusan→dnc, `T7_THROW_FIGHTERS` = {pantera, ryusan} | — | `ryusan.json`, `t3anims.js`, `fighter.js:744` |
| Moveset rows | 301 logical rows in file (strike 176, string 104, special 11, throw 10); 296 input slots | File now holds **306 move entries** because 5 `~t7.throw` implementation rows were added and the 5 old throw rows kept unslotted; do not quote 306 as the moveset size | `moves` 306, `slots` 296, strings list 103, stances 6, canon_moves 6 |
| Exact attack clips | **132/301 rows (43.9%)** in the exact T7 pack, **57/57 pack clips used**, 0 pack keys missing from the moveset (strike 117/176, string 15/104, special 0/11, throw 0/10 in pack) | **169/301 rows have no pack clip** (string 89, strike 59, special 11, throw 10); pack skipped list 22 (13 no_match, 5 plausibility gate, 4 multi-hit one-clip rule) | Nuance: only **131/296 slot targets** are pack rows — 1 pack row (`d/f+2~t7.dnc`) is not a slot target, so file-row coverage (132) and slot coverage (131) differ by one; reachability of that row in play is not claimed here |
| Exact-covered total (pack + throws) | **140/301 (46.5%)** | **161/301 (53.5%) no exact clip**: string 89, strike 59, special 11, throw 2 (running throw + canon hcb+1) | This replaces the Dec 30 "169 no exact" headline now that 8 throw rows are exact |
| Strings | 15/104 string-class rows exact in pack (14.4%) | **89/104 string rows not exact** — the single biggest gap. Strings list holds 103 definitions vs 104 string-class rows (`SCT,b+3+4` and `d/f+1,3` are string rows not in the list; `WR f,f,F (Mid Screen)` is listed but not a string row) | String rows are multi-hit sequences; a one-clip pack entry can only show the first hit, which is why 4 were skipped by rule |
| Specials / canon | 0 exact | **Special class 0/11 exact** (8 T7 specials carry `anim_ref` but no pack clip; 3 are canon). **Canon specials 0/6 authored**: Acid Rain Dance `SCT,b+3+4`, Corrosion Claw `d/b+3+4`, Don't Tell Me To Calm Down `b+2+3`, Jotei's Receipt `hcb+1`, Meltdown `d+1+2`, Vitriol Spit `qcf+1` — all 6 still `wh:` placeholder refs, "animation NOT yet authored" in the file itself; `canon_wiring` says NOT play-verified | Canon 6 overlap the class counts (1 string, 1 strike, 3 special, 1 throw) — do not add 6 on top of 161 |
| Throws (deliverer) | **8/10 throw rows exact** via 5 inputs (1+3, 2+4, f+1+3, f+2+4, d/f+1+2), **20/20 input×situation pairs** (front/left/right/back), 6 distinct motion/receiver pairs, 30 held clips; front 1+3/2+4/f+1+3/f+2+4, d/f+1+2 swap, 1+3 break and 1+3 back (50 dmg) proven in-engine in hosted CI (15/15 scenarios, PR #2267) | **2/10 rows no exact pair**: `WR,f,f,F` running throw (not in held neutral-stance table) and canon `hcb+1`. In-engine defects: **left-side 1+3 crashes** (`TypeError firstElem.toArray is not a function`), **right-side 1+3 not yet proven exact** (connected but resolved FRONT pair, 35 dmg, facing snapped before connect) | Table actually holds 7 entries (incl. back-turned 1+3/2+4 attempts) × 4 situations = 28 situation entries; "20/20" counts the 5 inputs × 4. Chains `{}` — Lucky Chloe has no chain throws, correctly empty |
| Deliverer receiver pairing (Ryusan attacking) | **132/132 pack moves × 12/12 slots = 1,584/1,584 slot entries filled**, 98 distinct receiver chain refs; slots = front/crouch/counter/crouch_counter/left/crouch_left/right/crouch_right/back/crouch_back/block/crouch_block; reaction-table keys exactly equal pack keys. Situation order fixed in module (`receiver-situation.js`: guard > air > down > wall > counter > back > side > front; counter now beats side/back) and receiver hit/block/counter-from-side/launch/wall/ground proven in-engine (PR #2267) | No air/down/wall slot exists in the 12-slot T7 record — those receivers return no T7 pick (`[]`, UNMAPPED by design) and keep engine air/knockdown/wallsplat state clips; no Ryusan-specific launch/wall/ground receiver slots. The 161 non-exact rows also have no per-move receiver row — opponent gets generic reaction | `hit-reactions/index.json` table.ryusan recounted directly |
| Receiver (Ryusan defending) | Own bank **20 generic clips** held/wired (see correction below); exact paired reaction plays on her when the attacker uses a T7 pack move with a reaction row; T3-row attackers use the decoded T3 reaction pick | Generic hit/block/hit_launch/ko otherwise; wall = engine wallsplat state only (no wall reaction slot in decoded records); ground/tech/wakeup = engine states, rise-kick press selection still unwired (`wakeupForPress` absent from `fighter.js` on main); throw-receive exact only via the 8/10 throw pairs above | Bank: neutral, walk fwd/back, dash, backdash, sidestep a/b, crouch, crouch_hold, jump up/fwd/back, light, medium, heavy, grab, block, hit, hit_launch, ko |
| Stance / locomotion | Real T7 stance clip (`luckychloe/stance.json`, loop, 21 bones, FK self-check 0.0) wired via `T7_STANCES`; 12 stance/loco bank clips (neutral, walks, dash, backdash, sidesteps, crouch pair, 3 jumps); 6 stances declared in moveset (SCT, BT, FC, WS, WR, SS) | Stance *options* are only as exact as their rows: SCT/BT/FC/WS/WR/SS move rows sit inside the 132/169 split above, not separately complete; no separate per-stance exact count is claimed | Owner thumbs-up Dec 30 on the model/candidate stands; stance clip itself is source T7 motion |
| Jiggle / secondary | Wired in fight loop roster-wide; **41/84 fighters have any secondary chain** (soft 37/84, hair 8/84, tail 3/84, accessory 4/84, cloth 2/84, none 43/84). **Ryusan herself: 12 driven soft bones** (8 breast: Breast–Breast4 L/R; 4 butt: Butt/Butt2 L/R), 521 joints, model bytes 3,268,096 in inventory | No hair/cloth/accessory chain measured for Ryusan; T8 native jiggle bytes held **0/7** (calibration is WH spring params, not decoded `DYB_` values); softbody torso system still not imported in fight loop (GAP-2, roster-wide) | `jiggle-chain-inventory-20261230.json` summary + fighters.ryusan recounted |
| Texture | Root cause found and fix merged (PR #2268, main head): bucket copy was stale textureless (2,121,260 B, 0 images); repo model is textured (3,268,096 B, 7 PNGs). `asset-config.js` now bundles `roster/mina-ashido/attires/attire1/model-rerig.glb` local-first; `assets.js` `isTexturelessCandidate()` rejects textureless candidates and falls through (cached + network paths) | **Bucket copy still stale** (refresh/upload route owed) and **textured in-engine re-proof + owner eye still owed** — the white-glow proof frames are superseded, not evidence she renders textured yet | Verified in code on main; not re-rendered in this lane |
| Clean gate | Model owner-approved perfect, untouched; sole Dec 28 gate fail was `R knee bends backward 56°` in light attack, root-caused as a false measurement (undriven control bone) and gate guard fixed in PR #2258; stance/walk clips passed with no missing clips. She is **clean candidate 21** | **Proven clean stays 20/84** — Ryusan is not in the Dec 28 clean list and no newer re-gate registry is on main; re-gate + owner eye owed before 20→21 moves | `roster-regate-actual-20261228.json`: 84 measured, 20 clean, Ryusan clean=false, fails=[R knee 56°] |

Source-data footnote, unchanged: the motbin table in `ryusan.json` holds
2,183 moves, 656 resolved, **1,527/2,183 UNMAPPED 0x8000** (clip bytes not
in tkdata), and its own `playable_wiring` note says no motbin clip was
given as a playable animation from that table. `anim_ref` rows are
216/306 file entries (211/301 logical rows, 46 of those in pack);
`t7_wire` rows 90, 86/90 in pack. An `anim_ref` is a reference label,
not proof of an exact playable clip — the pack count (132) is the exact
number.

## What "generic fallback" means, plainly

For the 161 rows with no exact clip, the input still works and frame
data/damage still come from the moveset row — but the *animation shown*
is not that move's real Lucky Chloe animation. The engine substitutes a
generic bank action matched by limb/class (the bank's light/medium/heavy,
grab for throws — `genericBankAction` in `fighter.js`), so different
moves can look the same, strings do not show their real multi-hit
sequence, and the opponent's reaction is a generic hit/block/launch
instead of that move's exact paired receiver chain. It is a playable
placeholder presentation, not a finished animation, and it must never be
counted as exact. The same line applies on defense: no exact reaction
row means generic hit/block/hit_launch/ko on Ryusan.

## Corrections to the Dec 30 numbers (stale counts fixed)

1. **Receiver own-bank clips: 20, not 19.** The tree holds 20 `t3_*.json`
   clips under `game/assets/anim/t3/luckychloe/` (the Dec 30 list itself
   names 20). Prior "19" was a miscount.
2. **No-exact headline: 161/301, not 169/301**, now that 8 throw rows are
   exact (169 was pack-only, pre-throw-wiring). Exact-covered is
   140/301 (46.5%).
3. **Moveset file entries 306 vs logical rows 301 vs slots 296** — three
   different denominators; 306 includes 5 kept old throw rows + 5 new
   `~t7.throw` rows. Throw-class entries in file: 15, logical throw
   rows: 10.
4. **`anim_ref` 216/306 file entries** (211 was the 301-row count).
5. **Pack slot coverage 131/296** vs pack file-row coverage 132/301
   (one unslotted pack row, `d/f+2~t7.dnc`).
6. **Throw situations**: 20/20 input×situation, but 28 situation entries
   in the table counting back-turned attempt variants; 6 distinct pairs.
7. **Strings**: 103 list definitions vs 104 string-class rows.
8. **Jiggle 41/84** is "any secondary chain", not "jiggle-driven on
   everyone"; Ryusan's own driven count is 12 soft bones, no hair/cloth
   chain measured.
9. **Clean**: candidate 21 only; proven number on main is still 20/84.
   Nothing in this audit moves it.

## Ranked finish order for Ryusan

1. **Fix left-side 1+3 in-engine crash + prove right-side 1+3 exact**
   (facing snap before connect), re-run the hosted-CI paired capture,
   owner eye. A crash in an exact throw outranks new coverage.
2. **Textured in-engine re-proof + bucket refresh**: capture Ryusan
   textured on the merged local-first loader, owner eye, then refresh
   the stale bucket copy so remote-first paths are safe everywhere.
3. **Re-gate Ryusan** (stance/walk/light, fixed knee guard) + owner eye
   to move clean 20/84 → 21/84 on proof, not on approval alone.
4. **Strings first among the 161**: 89 string rows are the biggest exact
   gap — multi-hit sequence clips/chains from the held dnc graph, not
   one-clip substitutes; then 59 strike rows (22 pack-skipped named:
   13 no_match, 5 plausibility, 4 multi-hit).
5. **Canon specials 0/6 authored** (incl. hcb+1 Jotei's Receipt paired
   throw) on top of her locked model/look — these are her identity
   moves and currently placeholders.
6. **Running throw `WR,f,f,F`** exact pair export from a running-stance
   walk of the held dnc graph / motbin, same pairs.json shape.
7. **Receiver completeness**: rise-kick wakeup press wiring; air/down/
   wall reaction route beyond engine state clips (no slot exists in the
   12-slot record — needs source air/down chains, never a standing
   chain on a grounded body).
8. **Secondary finish**: hair/cloth chain inventory on her rig as-is
   (model untouched), T8 `DYB_` calibration only if/when decoded bytes
   are held (0/7 today, owner money word), softbody GAP-2 roster lane.

Board, unchanged by this audit: clean 20/84 (Ryusan candidate 21),
fight complete 0/21, owner-eye 0/21, move rows wired 1,012/1,794
UNMAPPED 782, Tekken banks 50/50, weapons system 0/9, arenas 0/51,
T8 bytes 0/7.

## Sources (all on main b785d4b7)

- `docs/RYUSAN-EXACT-AUDIT-2026-12-30.md` (PR #2262)
- `docs/RYUSAN-T7-THROW-PAIRS-2026-12-30.md` (PR #2264)
- `docs/RECEIVER-RYUSAN-INENGINE-PROOF-2026-12-30.md` (PR #2267, 15/15,
  left crash + right front-resolution named)
- `docs/RECEIVER-PAIRING-AUDIT-2026-12-30.md` + `game/js/receiver-situation.js` (PR #2263)
- `docs/RYUSAN-WHITE-GLOW-2026-12-31.md` (PR #2268)
- `docs/ROSTER-CLOSEST-DONE-2026-12-30.md` (PR #2258 knee-gate guard)
- `docs/jiggle-secondary/JIGGLE-SECONDARY-2026-12-30.md` +
  `game/data/jiggle-chain-inventory-20261230.json`
- Data files recounted directly, listed in the header.

— Muse Fringe
