# DEVIL WITHIN — Lane C data pack — 2026-12-21

**PARTIAL headline, shortfalls first:** the mode structure, stages, bosses,
enemies, items, mechanics, cutscene flow and WH mapping are fully sourced and
staged below as data + skeleton. NOT yet in: per-enemy AI tables, per-room wave
tables, door/gimmick placement tables, and room geometry beyond the held
`moj_stg*` map objects — each has a solved extraction route named in §5 (free,
community-decoded, no sign-in, no retail encrypted pull). No menu files edited
(Lane B owns them; exact hook in §6). No proof-on-screen yet: skeleton is
syntax/rank tested only, playable path remains `game/js/heartmind.js`.

## 1. Held material census (repo main `a736425`, tree walks)

Devil Within was already substantially torn down in-repo:

- `teardown/TEARDOWN-PART-B-DEVIL-WITHIN.md` (40,810 B) + Parts A/C/D/E
- `teardown/tekken5/`: `DEVIL-WITHIN-DATA.md`, `DW-DECODE-LOG.md` (68,940 B),
  `DW-STORY-SCRIPT.md`, `ROMD-FORMAT.md`, `dw-motion-bank.json` (220 clips,
  214 extracted, 16,503 frames), `dw-motion-curves.json`, `dw-motion-index.json`
  (242 DW files inventoried, 236 extracted), `moj-stage-geometry.json`,
  `moj-stage-inventory.json`, `dw-audio-inventory.json`, `dw-audio-decoded.json`,
  `numbers-hunt/` (bhev, stage placement, TK5DATA0/1 scans), 28 extractor tools
- `game/data/moveset-library/banks/dw.json` — 165 moves
- `game/data/heartmind-dw-teardown.json` — 12 wave-echo archetypes, 5 boss kits
  (surge 52 / warden 39 / drowned ogre 29 / unmasked 42 / surge bloom 4 clips),
  4 boss bodies, 4 `moj_stg` stages; `ready:false`, `enemyAi/waveTables/
  doorSystems` null (not guessed)
- `docs/modes/HEART-AND-MIND-INSIDE.md` + `game/js/heartmind.js` — proprietized
  mapping, Phase-1 playable (3 echoes + warden/stage, HP carry, soul embers)

Canon law held: no Jin Kazama character in WH; Devil Jin kit is donor data
only; "Devil" only in WH's own way. This pack keeps that mapping.

## 2. Community decoded sources actually read

- Tekkenpedia, Devil Within: https://eng.tekkenpedia.com/wiki/Devil_Within/
  (story beats per boss, controls, bosses, 40 symbols with all 40 item names,
  unlockables, devil-form code)
- Tekken Wiki, Devil Within (Mode): https://tekken.fandom.com/wiki/Devil_Within_(Mode)
  (bosses/minions/items: blue + red gems, StarBlade secret)
- MrPrinceYL/devilwithin-coop (community static recompilation, decoded docs,
  no game files): https://github.com/MrPrinceYL/devilwithin-coop —
  `DevilWithin.md` + `coop.md` read in full. Key decoded facts: TK5DATA2.BIN
  is Devil Within's own archive, **unencrypted/uncompressed**, 326-entry
  directory (area 196 / list 62 / common 40 / stream 13 / test 11 / script 3);
  areas `lab_A, lab_B, egy_A, blu_A, blu_B`, rooms 1–4 + 5 boss + 6 save
  (+7–9 additions), warp list 81 entries; 60 character profiles
  (`char_prof.bin`); 163 gimmick types; boss4 = arena object `BossStage04`
  (core/crystals/satellites/barrier), explaining the numbering gap; enemy
  families `tk_*` (soldiers, lab/egy) and `mon_*` (mutants, egy/blu), each
  standard1/2, speed1, tricky1, power1/2 at lv1–lv4; items `item_collect`
  placed 83×, gold/life types 0x873/0x876/0x877/0x878; intermission story
  messages 63–270 in CAP text format; HP/devil-gauge field offsets.
- TekkenMods vanilla T5 extraction (csplitb + Noesis, NUDP/TIM2/MIF):
  https://tekkenmods.com/article/48/extracting-vanilla-tekken-5-assets-for-modding
- Tekken 5 USA manual text: https://archive.org/stream/ps2_Tekken_5_USA/Tekken_5_USA_djvu.txt
  (Devil Gauge / Force / result→save flow)

## 3. Mode structure (sourced)

5 stages, boss-gated; indoor multi-tiered hallways, platforming + door/key
puzzles rising in complexity; enemy groups; result screen → save screen;
Retry on game over. Stages/bosses/enemies/story beats: see
`game/data/devil-within/devil-within.json` `stages[]` (lab_A Modified Gun
Jack → lab_B Heihachi clones 1-then-3 → egy_A True Ogre → blu_A Soul Sphere
arena + monster waves → blu_B True Ogre then Monstrous Ogre on one health bar).

Mechanics: punch/kick/block/jump (+double-jump), throw, combo strings, roll/
backflip; full Devil Gauge → transform (L1+Triangle), lasers, health+meter
drain; enemies drop Force or healing; blue/red gems; 40 red symbols
(8/stage, second-run stage select, each a 500,000G customization item, some
above breakables); per-stage ranking on time/damage/retries/Force, S highest,
multiplies Force; unlocks 1,000,000G, Cathedral, Devil Jin, stage select,
Final Stage 1/2, StarBlade secret (stage 4), devil-form full run code.
Cutscenes: intermission text screens OPENING/STAGE2–5/INSTRUC/ENDING/CREDITS.

## 4. WH mapping (Tekken base, additive)

Default match unchanged (KO/rounds/health; pin/submission match-rule only).
Devil Within lands as selectable side mode "The Heart and Mind Inside":
any fighter descends (own story), echoes = roster inner demons, wardens →
shadow self, Devil Gauge → Soul Surge (health-drain kept, surge donor kit
52 clips held), health pickups → soul embers, Force → customization currency,
40 symbols → 40 customization unlocks, ranking subjects identical, records
`heartmind_<fighterId>`. Full table in the JSON `wh_mapping[]`.

## 5. Gaps — solved routes (not passive queue)

1. **enemyAi** — extract `bhb_ai_*` + `char_prof.bin` (60 profiles) from
   TK5DATA2 `list/`+`common/`; archive unencrypted, directory built in;
   tool `tools/dw_extract.py` from devilwithin-coop; source = boss's own
   Tekken 5 disc dump or the held range-fetch route already used for
   236/242 files. AI writes the same input buffer as the player, so WH
   brains plug into the same input path.
2. **waveTables** — parse `area/<area>/<area>_00N.evb/.evd` placements +
   `area/mpl.txt` (81 warps) from the same extraction.
3. **doorSystems** — `common/gim.db` + 163-type gimmick table + `.evb`
   instance names from the same extraction.
4. **Room geometry** — `area/*.pak` BDPK (`obj_bg_*` ≈870 KB/room) in
   TK5DATA2; NUDP/TIM2/MIF carving via TekkenMods csplitb/Noesis route.
5. **Meter/rank numbers** — decoded ELF tables via devilwithin-coop sheet
   pipeline (Ghidra) from own disc; HP/devil fields already located.
6. **Keyframe packing/type-7** — held structural decode + recomp instruction
   sheets; 214/220 clips already extracted as interim.

Nothing here needs his money, voice, or a decision; the only input is a disc
dump/range-fetch run, which is our step to take.

## 6. Exact menu hook (Lane B, not edited here)

In `game/js/modes.js` registry add
`{id:'devil-within', label:'The Heart and Mind Inside', data:'game/data/devil-within/devil-within.json', start:()=>window.WHDevilWithin.start()}`
and load `game/js/devil-within-mode.js` before `modes.js`; `menus.js` button
routes to mode id `devil-within`.

## 7. Staged files

- `docs/DEVIL-WITHIN-2026-12-21.md` (this doc)
- `game/data/devil-within/devil-within.json` (structured pack, JSON-validated)
- `game/js/devil-within-mode.js` (new-file skeleton; node --check OK;
  rankStage S-test: 0 dmg/0 retries/500s/100000 Force → S, 300000 awarded)
- `proof/laneC-devil-within-20261221.md`
