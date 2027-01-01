# Western Heart — all-models animation inventory (2026-12-12)

Repo `mhvnsnt/western-heart` at commit `cdba95f0b635e7bf4334149f9dbfd9baaffc8d17` (coordinator-verified main + live deploy manifest, built 2026-12-10). Text-only audit: no repo code run, no browser, no merge. Machine-readable twin: `all-models-inventory-2026-12-12.json` (same folder). These files are inputs to the coordinator's PR — nothing here is landed yet; coordinator lands after cross-check.

## Numbers by row (definitions in JSON meta)

- **Models total (roster entries): 85** — `game/js/roster-full.js` FULL_ROSTER. Selectable today: 82 (material gate / model-pending hides 3: byou, ryuji, bf-maime). Default model file present in tree: 82.
- **Animated clean (strict): 53/85** — selectable + model present + rigged (≥20 skin joints, GLB header measured) + animation bank bound + moveset actually loads today.
- **Attacks mapped (strict): 41/85** — moveset loads + ≥50 moves + zero null input/damage/anim_ref.
- **Targeting wired (measurable): 80/85** — selectable + model present + ≥8/11 canonical hurt bones (mixamorig: prefix stripped, as assets.js does). Shared system (code-read only, not play-tested): `hitbox.js` 14 hurt capsules + swept limb segment, `combat-core.js` moveReach/inReach range fallback, hit-level gating in fighter.js. BVH mesh layer is opt-in/off by default (`hitdetect.js`).
- Bank bound: 79; moveset file present: 84; **moveset actually loads today: 58**.

Unknowns (separate, not counted): play-tested animation quality; runtime retarget rejection per rig; joint null-field overlap per move; live behaviour beyond the verified manifest commit.

## Biggest finding first

**All 26 Brutal Fist fighters (25 `bf-*` + bannon) have moveset files that never load.** In `game/assets/movesets/index.json` their entries sit at the top level, outside `fighters{}`, and `game/js/movesets.js` `_fetchOne` returns null for any id not in `_index.fighters`. Each file has 11 proxy moves with Urban Reign donor `anim_ref`s, but today they fight on the MOVESET_MAP T3 archetype bank fallback (king/jin/xiaoyu/bryan/heihachi/yoshimitsu) with no per-fighter move data — and **bannon has no MOVESET_MAP entry at all, so bannon gets no bank** (embedded/procedural only). One index regeneration fixes the load gate for all 26 at once; UR clip binding is the follow-on batch.

## November assumptions, verified

- **86_entries**: MEASURED 85 FULL_ROSTER entries (sha retired 2026-11-20, madelyn added) - 86 is stale
- **23_of_59_own_bank**: bank_bound=79/85; T7 move packs=19; own-slot=16; distinct bound banks=24
- **BF26_T3_fallback**: BF roster=26 (25 bf-* + bannon); all 26 movesets blocked by index gate; bank via MOVESET_MAP T3 for 25, bannon none
- **DW152**: moveset-library banks/dw.json count=165 moves (not 152); game DW packs: pantera by fighter id + 4 kit packs by brawler kind only
- **Redux29_gated**: teardown/urban-reign/redux has 15 files (docs/tools); game ur-char moveset donor files=32; no Redux fighter wiring found in roster/bank maps - UNMEASURED beyond that
- **template141**: CONFIRMED 141 templates in game/data/moveset-templates/index.json (85 frame-data-only, 33 template, 11 pending-ingest, 4 reserved, 3 attached-existing, 2 pool, 1 primary, 1 library, 1 pointer; only 4 attached_to a fighter)
- **UR484_829**: UNMEASURED as stated; measured: teardown/urban-reign preview-clips=1695 files, models=361, ppks=79, animations=46; game ur-char donor movesets=32 files

## Batches by shared source/flaw, biggest first

### 58 — H. Shared T3 archetype bank (jin/bryan/xiaoyu/king/heihachi/gunjack/yoshimitsu)
bound bank is one of 7 original T3 archetype banks.
IDs: rin, byou, retsu, pantera, demonio, phantom, diablo, skull, samura1, sakura, zui, kinpo, waterfall, burger, scimitar, purplerain, cyborgx, michiko, star, bruno, negativo, thor, slice, mariposa-monarch, dxmmii-patchwork, charger, kronos, deathfang, ryuji-rock, koreshi, cainelias, chordz, silvertongue, bf-aaron-ruben, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei, bf-onyx, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson

### 30 — D. Proxy moveset data
moveset file proxy=true (archetype/donor table, not own kit).
IDs: deathfang, ryuji-rock, koreshi, cainelias, aotsuki, bf-aaron-ruben, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei, bf-onyx, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson

### 26 — A. Brutal Fist 26: moveset index top-level, loader gate blocks load
index.json BF entries sit outside fighters{}; movesets.js _fetchOne returns null when id not in _index.fighters. Files exist (11 moves each, proxy, UR donor anim_ref) but never load; bank falls back to MOVESET_MAP T3 bank (bannon: no map entry -> no bank). Fix batch: move entries under fighters{} (regen index), then UR clip binding.
IDs: bf-aaron-ruben, bannon, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei, bf-onyx, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson

### 19 — F. T7 own move pack wired
own-base T7 per-move clips on top of bound bank.
IDs: retsu, gyou, pantera, demonio, phantom, diablo, skull, sakura, purplerain, nightwolf, negativo, thor, yukihyo, pond, ryusan, tobi, chordz, gashadokuro, aotsuki

### 16 — G. Own-slot T7 generic bank layered
OWN_SLOT_BANKS slot overlay.
IDs: retsu, gyou, pantera, phantom, diablo, skull, sakura, burger, purplerain, nightwolf, negativo, thor, tobi, chordz, gashadokuro, aotsuki

### 15 — E. Moveset loads but anim_ref nulls present
attack rows without preview/clip ref.
IDs: demonio, phantom, diablo, skull, kinpo, burger, scimitar, thor, yukihyo, docfrank, baek-master-white, pond, megami, menajerii, vainabel

### 6 — B. No bank bound (embedded/procedural only)
bankIdFor returns null; embedded locomotion + procedural combat.
IDs: zen, dio, ryuji, vainabel, bannon, madelyn

### 3 — C. Not selectable today (material gate / model pending)
characters.js ROSTER filter via attiresFor/material quarantine or modelPending.
IDs: byou, ryuji, bf-maime

## No-bank fighters (embedded/procedural only)

- zen — deliberate UNMAPPED (owner decision 2026-10-24; Dural bank private-build only). Moveset loads (644 moves).
- dio — moveset source `akuma` has no SOURCE_TO_BANK entry. Moveset loads (140).
- vainabel — no anim_bank/t3_source in file, no MOVESET_MAP entry. Moveset loads (60).
- bannon — BF index gate + no MOVESET_MAP entry (see above).
- madelyn — model only (170 bones), no moveset file, no bank. Wired bare by owner order 2026-11-09.
- ryuji — model pending, not selectable, no bank.

## Per-fighter table

| id | name | selectable | model key | bones | bank | own T7 pack/slot | moves (loads?) | null anim_ref | proxy |
|---|---|---|---|---|---|---|---|---|---|
| rin | RIN | yes | demonio-a1 | 73 | jin | — | 710 (yes) | 0 | False |
| byou | BYOU | NO | — | UNMEASURED | jin | — | 157 (yes) | 0 | False |
| tou | TOU | yes | tou-body | 22 | paul | — | 542 (yes) | 0 | False |
| kai | KAI | yes | kai-body | 22 | eddy | — | 735 (yes) | 0 | False |
| retsu | RETSU | yes | retsu-body | 49 | bryan | pack/slot | 739 (yes) | 0 | False |
| zen | ZEN | yes | zen-attire1 | 73 | NONE | — | 644 (yes) | 0 | False |
| gyou | GYOU | yes | gyou-attire1 | 73 | paul | pack/slot | 617 (yes) | 0 | False |
| pantera | PANTERA | yes | pantera-leoman | 22 | king | pack/slot | 901 (yes) | 0 | False |
| demonio | DEMONIO | yes | demonio-a1 | 73 | jin | pack | 718 (yes) | 37 | False |
| phantom | PHANTOM | yes | phantom | 73 | yoshimitsu | pack/slot | 1019 (yes) | 5 | False |
| diablo | DIABLO | yes | diablo | 53 | heihachi | pack/slot | 661 (yes) | 3 | False |
| skull | SKULL | yes | skull | 73 | bryan | pack/slot | 688 (yes) | 3 | False |
| samura1 | SAM-UR-A1 | yes | sam-ur-a1 | 73 | gunjack | — | 860 (yes) | 0 | False |
| sakura | SAKU RA | yes | saku-ra | 73 | xiaoyu | pack/slot | 764 (yes) | 0 | False |
| zui | ZUI | yes | zui-attire1 | 50 | jin | — | 462 (yes) | 0 | False |
| kinpo | KINPO | yes | kinpo | 73 | jin | — | 525 (yes) | 1 | False |
| waterfall | WATERFALL | yes | waterfall | 49 | jin | — | 365 (yes) | 0 | False |
| kingtyrant | KING TYRANT | yes | king-tyrant-attire1 | 50 | eddy | — | 848 (yes) | 0 | False |
| burger | BURGER | yes | burger | 49 | bryan | slot | 552 (yes) | 2 | False |
| awapop | AWA POP | yes | awa-pop-attire2 | 73 | nina | — | 909 (yes) | 0 | False |
| scimitar | SCIMITAR | yes | scimitar | 73 | jin | — | 362 (yes) | 1 | False |
| purplerain | PURPLE RAIN | yes | purple-rain | 73 | jin | pack/slot | 569 (yes) | 0 | False |
| nightwolf | NIGHTWOLF | yes | nightwolf-attire1 | 58 | julia | pack/slot | 567 (yes) | 0 | False |
| dio | DIO | yes | dio-attire1 | 66 | NONE | — | 140 (yes) | 0 | False |
| cyborgx | CAPE JONES | yes | cape-jones-attire1 | 50 | gunjack | — | 624 (yes) | 0 | False |
| michiko | MICHIKO | yes | michiko | 33 | jin | — | 344 (yes) | 0 | False |
| star | STAR | yes | star | 53 | xiaoyu | — | 908 (yes) | 0 | False |
| torch | TORCH | yes | torch-tripo-a1 | 73 | anna | — | 892 (yes) | 0 | False |
| bruno | BRUNO | yes | bruno-attire2 | 73 | bryan | — | 328 (yes) | 0 | False |
| negativo | N3GΔTIV0 | yes | negativo-attire1 | 50 | bryan | pack/slot | 292 (yes) | 0 | False |
| thor | THOR | yes | thor | 50 | bryan | pack/slot | 330 (yes) | 78 | False |
| yukihyo | YUKIHYŌ | yes | yukihyo-attire1 | 73 | armorking | pack | 585 (yes) | 25 | False |
| slice | SLICE | yes | slice-attire1 | 73 | bryan | — | 494 (yes) | 0 | False |
| docfrank | DOC FRANK | yes | doc-frank-big | 178 | bosconovitch | — | 380 (yes) | 5 | False |
| baek-master-white | KEVIN | yes | kevin-tripo | 73 | hwoarang | — | 207 (yes) | 130 | False |
| mariposa-monarch | MARIPOSA | yes | mariposa-butterfly-default | 246 | xiaoyu | — | 386 (yes) | 0 | False |
| dxmmii-patchwork | DXMMII | yes | dxmmii-tripo | 81 | jin | — | 170 (yes) | 0 | False |
| charger | CHARGER | yes | charger | 49 | bryan | — | 203 (yes) | 0 | False |
| dorowani | DOROWANI | yes | dorowani | 73 | gon | — | 175 (yes) | 0 | False |
| chatur | CHATUR | yes | chatur | 264 | ogre | — | 284 (yes) | 0 | False |
| pond | POND | yes | pond | 224 | raven | pack | 620 (yes) | 151 | False |
| ryusan | RYUSAN | yes | ryusan | 521 | luckychloe | pack | 211 (yes) | 0 | False |
| tobi | TOBI | yes | tobi | 255 | hwoarang | pack/slot | 729 (yes) | 0 | False |
| megami | MEGAMI | yes | megami | 469 | jun | — | 304 (yes) | 136 | False |
| menajerii | MENAJERII | yes | menajerii | 450 | roger | — | 193 (yes) | 167 | False |
| kronos | KRONOS | yes | kronos | 73 | king | — | 900 (yes) | 0 | False |
| deathfang | DEATHFANG | yes | deathfang | 73 | heihachi | — | 98 (yes) | 0 | True |
| ryuji | RYUJI | NO | — | UNMEASURED | NONE | — | 127 (yes) | 0 | False |
| ryuji-rock | CORNERSTONE | yes | ryuji-rock | 73 | king | — | 129 (yes) | 0 | True |
| koreshi | KORESHI | yes | koreshi | 49 | heihachi | — | 1080 (yes) | 0 | True |
| rave | RAVE | yes | kiko-tanaka | 49 | lei | — | 796 (yes) | 0 | False |
| buffalo-bill | BUFFALO BILL | yes | buffalo-bill | 73 | law | — | 796 (yes) | 0 | False |
| vainabel | VAIN ABEL | yes | vainabel-attire1 | 73 | NONE | — | 60 (yes) | 6 | False |
| cainelias | CAIN ELIAS | yes | cain-elias | 50 | king | — | 46 (yes) | 0 | True |
| chordz | CHORDZ | yes | chordz | 73 | jin | pack/slot | 328 (yes) | 0 | False |
| gashadokuro | GASHADOKURO | yes | gashadokuro | 50 | kuma | pack/slot | 530 (yes) | 0 | False |
| aotsuki | AOTSUKI | yes | aotsuki | 73 | kuma | pack/slot | 530 (yes) | 0 | True |
| silvertongue | SILVERTONGUE | yes | silvertongue | 73 | xiaoyu | — | 508 (yes) | 0 | False |
| bf-aaron-ruben | AARON RUBEN | yes | bf-aaron-ruben | 58 | king | — | 11 (NO) | 0 | True |
| bannon | BANNON | yes | bf-bannon | 58 | NONE | — | 27 (NO) | 0 | False |
| bf-brutus | BRUTUS | yes | bf-brutus | 58 | king | — | 11 (NO) | 0 | True |
| bf-cipher | CIPHER | yes | bf-cipher | 58 | xiaoyu | — | 11 (NO) | 0 | True |
| bf-cody | CODY | yes | bf-cody | 58 | jin | — | 11 (NO) | 0 | True |
| bf-echo | ECHO | yes | bf-echo | 58 | xiaoyu | — | 11 (NO) | 0 | True |
| bf-edwin-kennedy | EDWIN KENNEDY | yes | bf-edwin-kennedy | 58 | heihachi | — | 11 (NO) | 0 | True |
| bf-el-toro-de-oro | EL TORO DE ORO | yes | bf-el-toro-de-oro | 58 | king | — | 11 (NO) | 0 | True |
| bf-finxsse | FINXSSE | yes | bf-finxsse | 58 | xiaoyu | — | 11 (NO) | 0 | True |
| bf-hall-nighter | HALL NIGHTER | yes | bf-hall-nighter | 58 | king | — | 11 (NO) | 0 | True |
| bf-hollow | HOLLOW | yes | bf-hollow | 58 | yoshimitsu | — | 11 (NO) | 0 | True |
| bf-jager | JAGER | yes | bf-jager | 58 | bryan | — | 11 (NO) | 0 | True |
| bf-kobra | KOBRA | yes | bf-kobra | 58 | bryan | — | 11 (NO) | 0 | True |
| bf-maime | MAIME | NO | — | UNMEASURED | jin | — | 11 (NO) | 0 | True |
| bf-master-sensei | MASTER SENSEI | yes | bf-master-sensei | 58 | heihachi | — | 11 (NO) | 0 | True |
| bf-onyx | ONYX | yes | bf-onyx | 58 | bryan | — | 11 (NO) | 0 | True |
| bf-pablo | PABLO | yes | bf-pablo | 58 | king | — | 11 (NO) | 0 | True |
| bf-stan-combs | STAN COMBS | yes | bf-stan-combs | 58 | jin | — | 11 (NO) | 0 | True |
| bf-static | STATIC | yes | bf-static | 58 | bryan | — | 11 (NO) | 0 | True |
| bf-stick-up | STICK-UP | yes | bf-stick-up | 58 | xiaoyu | — | 11 (NO) | 0 | True |
| bf-tarzanian-devil | TARZANIAN DEVIL | yes | bf-tarzanian-devil | 58 | yoshimitsu | — | 11 (NO) | 0 | True |
| bf-titan | TITAN | yes | bf-titan | 58 | king | — | 11 (NO) | 0 | True |
| bf-triple-xxx | TRIPLE XXX | yes | bf-triple-xxx | 58 | yoshimitsu | — | 11 (NO) | 0 | True |
| bf-tyneshia | TYNESHIA | yes | bf-tyneshia | 58 | jin | — | 11 (NO) | 0 | True |
| bf-viper | VIPER | yes | bf-viper | 58 | bryan | — | 11 (NO) | 0 | True |
| bf-wreck-patterson | WRECK PATTERSON | yes | bf-wreck-patterson | 58 | king | — | 11 (NO) | 0 | True |
| madelyn | MADELYN | yes | madelyn | 170 | NONE | — | 0 (NO) | None | None |

## Method / limitations

Text-only: GitHub connector get_file_contents + raw.githubusercontent at exact commit + blobless tree listing (262603 paths). GLB rig measured from header JSON chunk via HTTP Range (first 2MB, refetch if JSON chunk larger); no full GLB download, no repo code run, no browser. bankIdFor/attiresFor/_fetchOne logic replicated in own script from source text.

Sources: `game/js/roster-full.js`, `game/js/characters.js`, `game/js/assets.js (MODEL_URLS)`, `game/js/attires.js`, `game/js/material-status.js`, `game/js/fighter.js (bankIdFor/MOVESET_MAP/OWN_SLOT_BANKS)`, `game/js/t3anims.js (T3_BANKS/SOURCE_TO_BANK/T7_STANCES/T7_MOVES/DW_MOVES)`, `game/js/movesets.js (_fetchOne gate)`, `game/js/main.js (ensureMovesets call)`, `game/assets/movesets/index.json`, `game/assets/movesets/<id>.json (each roster id)`, `game/js/hitbox.js`, `game/js/combat-core.js`, `game/data/moveset-templates/index.json`, `game/data/moveset-library/banks/dw.json`

Donor labels (tekken_base, base, ur-char donors) are recorded as donor data only — no donor character is presented as a Western Heart fighter. Pantera is male (he/him); no genders guessed anywhere in this inventory.

## Local piles noted for coordinator (not touched, not uploaded, not deleted)

- `~/workspace/western-heart-audit` (~469M/250 files per coordinator) — older audit docs + these two new inventory files; classify/land via coordinator PR.
- `~/workspace/western-heart-deploy` (~276M/4361, mostly old clone .git) — stale clone, not a source for this audit.
- `~/workspace/cap-work` (~1.1G/297) — not used; classify separately.
- `~/workspace/urban-reign-redux/decoded` (~53M/104) — not used; repo teardown/urban-reign is the measured source here.
