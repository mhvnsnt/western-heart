# Burger Yokai/Kusaregedo + Bob completion (2026-12-23)

Stacked on PR #2040 (lane C). Canon forms base -> SPEED DEMON -> THE MOUTH -> DEMON
(hungry is a title, not a form). Proof: `docs/proof/burger-yokai-bob-20261223.png`
(static audit, not in-engine). Test: `game/tests/burger-yokai-bob.test.mjs`.
Audit tool: `tools/anim/burger_yokai_audit.py` (before/after denominators below).

## Denominators (before -> after, exact)

| kit | rows | slots | slot targets | Yokai rows slotted | SamSho specials row+slot | T8 Bob slotted | Bob throw inputs |
|---|---|---|---|---|---|---|---|
| burger | 485 -> 486 | 265 -> 266 | 263 -> 264 | 0/0 | 0/0 | 7/7 | 0/5 -> 5/5 |
| burger-speed-demon | 484 -> 488 | 265 -> 278 | 263 -> 276 | 3/12 -> 15/15 | 0/3 -> 3/3 | 161/161 | 0/5 -> 5/5 |
| burger-the-mouth | 485 -> 491 | 263 -> 281 | 261 -> 279 | 0/12 -> 17/17 | 0/3 -> 5/5 | 161/161 | 0/5 -> 5/5 |
| burger-demon | 495 -> 506 | 268 -> 296 | 266 -> 294 | 7/24 -> 34/34 | 0/8 -> 10/10 | 161/161 | 0/5 -> 5/5 |

Row growth = promoted SamSho specials (were specials-list only, no move row, mostly no
slot = dead inputs) + 1 Bob throw row (`n,f,n,f+1+2`) per kit. Pack-wired/clips unchanged
from #2040 (burger 140/112, speed 133/109, mouth 134/110, demon 132/108): no held
Kusaregedo clips exist in repo and none were donor-substituted.

## What wired
- Yokai normals: hyphen-keyed rows never auto-slot in `movesets.js _prepare` (key regex),
  and their plain inputs are Bob's basics. Each now has an explicit WH alt slot
  (`wh_slot`, also appended to `input_slots`; original `input`/`samsho_input` preserved):
  chord variants preserving direction (quick-palm `1+4`, ground-slap `d+2+3`,
  tongue-sweep `d/b+1+4`, feral-rend `1+4,4`, ...). Bob basics keep their slots — no
  Bob/Bryan/generic regression; slot additions are fill-only except the specials below.
- SamSho specials promoted to move rows + slots (motion path in `pressChord` requires
  `resolveMoveKey(input)`): Flying Head Butt `qcf/qcb+1+2`, Heretic Brand, Heretic Hunt,
  Heretic Dinner, Evil Spirit Summons, Gastrorrhea, Toy Transformation. Colliding
  specials moved to free motions, Bob row keeps the plain input: Quick Snatch
  `f+1+2` -> `hcb+1+2`, Maw of Hunger `d+1+2` -> `hcf+1+2`, Toy Transformation
  `1+2+3+4` -> `qcf,qcf+1+2+3+4`.
- Missing decoded Kusaregedo specials added (Dream Cancel SSVI / SNK move list:
  Evil Spirit Summons 236S, Gastrorrhea 214S, Flesh Raiser/Nikumochiage, Mud Slap/Doro
  Nage), escalating by form: THE MOUTH gains Evil Spirit + Gastrorrhea (`d,d+3+4`,
  `b,b+3+4`, same WH slots as DEMON); DEMON gains Flesh Raiser `hcf+3` + Mud Slap
  `hcb+2`. Frame/damage for promoted/added rows are WH estimates (no held SamSho frame
  data), marked by `samsho_move`/`samsho_input` provenance.
- Bob T7/T8: T8 layer already 161/161 slotted per form (wavu count); T7 shadow rows
  (212/form) remain duplicate-input alternates of slotted inputs, counted as such, not
  as reachable uniques. Base burger T8 refs 7/7 slotted.
- Throw-pair runtime beyond Pantera: `t7-throw-clips.js` per-fighter dirs
  (`T7_THROW_DIRS` pantera=king, burger=bob-graph), tables/contacts/clip caches keyed by
  dir (clip keys collide: common_709 etc.), no-arg defaults stay Pantera/King.
  `fighter.js`: `T7_THROW_FIGHTERS` += burger (all forms via char.id), attacker-table
  resolution, namespaced action names for non-Pantera (`t7throw:burger:<key>`, Pantera
  unchanged). `t3anims.js`: `T7_GRAPHS.burger` = bob-graph (skeleton retarget; charId
  unknown = null). All 4 kits carry `t7_throw` blocks on the 5 held Bob inputs
  (1+3, 2+4, f+1+3, f+2+4, n,f,n,f+1+2; 28 clips, front/left/right/back).

## Honest owed
- Kusaregedo clips: 0 held (2D SamSho sprite source; no decoded clip pack in repo).
  Yokai rows are reachable with frame/damage data and procedural presentation; real
  clips owed, no donor substitution.
- In-engine proof (throw pairs on Burger rig, Yokai alt slots in fight): owed, static
  audit + unit test only here. Merge green-only, after #2040.
- Bob T7 shadow duplicates and T8-only/UNMAPPED rows: as counted in #2040, unchanged.

— Muse Cape (Burger Yokai/Bob lane)
