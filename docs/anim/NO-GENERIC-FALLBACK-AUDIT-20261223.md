# Western Heart — No-Generic-Fallback Bank Audit (Jin/Steve)

Repo `mhvnsnt/western-heart` main `5fb164772fafc345bf1c5cdcff9f234b90850835`; sparse clone `3c6d86a31dd88085a16b26e729805d74d1460268 (fighter.js/t3anims.js/roster-full.js byte-identical to main fetch)`. Static parse, repo code not run.

## Rule & method
NO generic fallback Jin/Steve unless theirs; Zui sole Steve, Demonio sole Jin.

Static parse only, repo code NOT run. bankIdFor simulated public build (no __WH_PRIVATE_ASSETS/dural), moveset index loaded, initial bind movesetId=char.id (fighter.js this._movesetId=charData.id; roster.moveset legacy field does NOT drive bank). Order: armor-king hardcode > custom jin fallback > FIGHTER_BANK > index anim_bank/t3_source via SOURCE_TO_BANK > MOVESET_MAP via SOURCE_TO_BANK > ownSlotBankFor > null. Generic slots = bound bank slots, overwritten slot-by-slot by OWN_SLOT_BANKS layerOwnSlots (uncovered slots stay bound bank), stance overwritten only if T7_STANCES[fighter].bank==bound; T7_REST_POSES never swaps stance; T7_MOVES is per-move only and ensureT7Moves is only called after a non-null bank binds in _bindT3.

## Denominators

- Roster entries: **84** incl. Madelyn test rig → **83 fighters** audited (+ `custom` non-roster below). Moveset index entries: 192. T3_BANKS registered: 55; T7_STANCES 22, T7_REST_POSES 21, T7_MOVES 42.

- Generic-slots owner (bound bank): **jin 10/83** (legit demonio only; violations 9: rin, byou, zui, dxmmii-patchwork, chordz, bf-cody, bf-maime, bf-stan-combs, bf-tyneshia), **steve 0/83** (Zui is NOT on Steve — he is on Jin), **other 64/83**, **null 9/83** (zen, kinpo, waterfall, scimitar, cyborgx, michiko, bruno, slice, vainabel).

- Bound banks: {'jin': 10, 'paul': 2, 'eddy': 3, 'bryan': 9, 'None': 9, 'king': 12, 'yoshimitsu': 4, 'heihachi': 5, 'gunjack': 1, 'xiaoyu': 7, 't7_bob': 1, 'nina': 1, 't7_lee': 1, 'julia': 1, 'akuma': 1, 'anna': 1, 't7_negan': 1, 'armorking': 1, 'bosconovitch': 1, 'hwoarang': 2, 'gon': 1, 'ogre': 1, 'raven': 1, 'luckychloe': 1, 'jun': 1, 'roger': 1, 'lei': 1, 'law': 1, 'kuma': 2}
- Verdicts: {'VIOLATION Jin generic': 9, 'OK own base': 30, 'BANK-NULL intentional (Dural private)': 1, 'OK sole Jin': 1, 'SHARED/PREDECESSOR bank (see supposed)': 2, 'BANK-NULL bug': 8, 'OTHER-GENERIC residual under own-slot layer': 1, 'OTHER-GENERIC proxy (not Jin/Steve)': 31}

- OWN_SLOT_BANKS active 17: {'pantera': 't7_king', 'diablo': 't7_heihachi', 'skull': 't7_bryan', 'retsu': 't7_bryan', 'burger': 't7_bob', 'sakura': 't7_xiaoyu', 'sha': 't7_xiaoyu', 'phantom': 't7_yoshimitsu', 'gyou': 't7_paul', 'tobi': 't7_hwoarang', 'gashadokuro': 't7_kuma', 'aotsuki': 't7_panda', 'nightwolf': 't7_julia', 'purplerain': 't7_lee', 'chordz': 't7_lars', 'negativo': 't7_negan', 'thor': 't7_ganryu'}
- OWN_SLOT_CANDIDATES inactive (own bank on disk, NOT layered): {'zui': 'steve_fox', 'kinpo': 'asuka', 'cyborgx': 'alisa', 'star': 'christie', 'bruno': 'miguel', 'slice': 'dragunov', 'mariposa-monarch': 'zafina', 'silvertongue': 'emilie'}


## Burger / Bob — exact denominators

- **bound_bank_base_form**: t7_bob (ownSlotBankFor fallback: index t3_source=bob unmapped in SOURCE_TO_BANK, OWN_SLOT_BANKS burger=t7_bob)
- **bound_bank_transform_forms**: bryan for burger-speed-demon/burger-the-mouth/burger-demon (bankIdFor(char=burger,moveset=form): form index has no anim_bank/t3_source, MOVESET_MAP[burger]=bryan; t7_bob own-slot layers over bryan, T7_STANCES bank=t7_bob != bryan so Bob stance NOT re-applied on transform rebind)
- **stance**: YES base form: T7_STANCES burger {bank:t7_bob, dir:assets/anim/t7/bob/} matches bound t7_bob, stance.json present (386 root_t frames, loop, for_fighter=burger); T7_REST_POSES bob-graph/ stance also present. t7_bob bank itself has NO t3_stance file — stance comes only from T7_STANCES swap.
- **generic_slots_t7_bob**: ['backdash', 'block', 'crouch', 'crouch_hold', 'dash_fwd', 'grab', 'heavy', 'hit', 'hit_launch', 'jump_back', 'jump_fwd', 'jump_up', 'ko', 'light', 'medium', 'neutral', 'sidestep_a', 'sidestep_b', 'walk_back', 'walk_fwd']
- **generic_slots_t7_bob_count**: 20
- **generic_slots_jin_for_comparison**: ['backdash', 'block', 'block_b', 'crouch', 'crouch_hold', 'dash_fwd', 'grab', 'heavy', 'hit', 'hit_launch', 'jump_back', 'jump_fwd', 'jump_up', 'ko', 'light', 'medium', 'neutral', 'sidestep_a', 'sidestep_b', 'sidestep_c', 'sidestep_d', 'stance', 'stance_b', 'stance_c', 'walk_back', 'walk_fwd', 'win_lk', 'win_lp', 'win_rk', 'win_rp']
- **moveset_rows**: 481
- **moveset_slots_inputs**: 233
- **t7_moves_pack_wired_rows**: 115
- **t7_moves_pack_unique_clips**: 90
- **t7_moves_pack_skipped_no_match**: 17
- **t7_moves_pack_skipped_keys**: ['1+2,1+2~t7.bob.2', '1+2~t7.bob.2', '4,3,3+4~t7.bob.2', '4~t7.bob.2', 'b+3+4~t7.bob', 'd+1+2,2,1~t7.bob.4', 'd+1+2,2~t7.bob.3', 'd+2,1~t7.bob.2', 'd/b+3+4', 'd/b+3+4,4~t7.bob', 'd/f+3+4,4~t7.bob.2', 'f+1+2~t7.bob', 'f+3+4~t7.bob', 'u+1+2~t7.bob', 'u/f+3+4,4~t7.bob.2', 'u/f+4,4~t7.bob', 'u/f+4~t7.bob']
- **pack_kinds**: {'single': 42, 'string_step': 67, 'motion': 6}
- **anim_ref_rows**: {'wh: placeholder': 8, 't7:bob': 365, 'UNMAPPED': 25, 't8:bob': 50, 'none': 33}
- **anim_t3_bank_rows**: {'bryan': 8, 'bob': 329, 't7chicken (dayhaysoos/t7chickenplus-graphql — TekkenBot-extracted T7 frame data)': 111, 'None': 33}
- **forms**: {'burger-speed-demon': {'rows': 454, 'anim_ref': {'other': 12, 't8:bob': 161, 't7:bob': 281}}, 'burger-the-mouth': {'rows': 454, 'anim_ref': {'other': 12, 't8:bob': 161, 't7:bob': 281}}, 'burger-demon': {'rows': 466, 'anim_ref': {'other': 24, 't8:bob': 161, 't7:bob': 281}}}
- **verdict**: NO, not all moves exact: 115/481 rows have a wired Bob T7 pack clip (90 unique clips); 366/481 rows have no pack clip and fall back to generic t7_bob slots / other refs. 365/481 rows carry anim_ref t7:bob and 50 t8:bob (refs, not all playable pack clips), 25 UNMAPPED, 8 wh: placeholder, 33 no anim_ref. Generic slots are Bob own (20/20 t7_bob slots + Bob stance), zero Jin/Steve/Bryan in base form; transform forms regress to bryan bound bank under t7_bob layer.

## Bank-null bug fix list (each: supposed moves → why null → fix)

- **kinpo** — supposed: Asuka. Why null: index t3_source=asuka not in SOURCE_TO_BANK; candidate asuka bank registered (13 slots) but not OWN_SLOT/FIGHTER_BANK; T7_REST/MOVES bank=jin stale. Fix: Bake/register t7_asuka generic bank (t7_bob pattern, ask/ graph) OR FIGHTER_BANK kinpo=asuka + update T7_REST/MOVES bank=asuka; do NOT layer asuka over jin (uncovered slots stay Jin).
- **waterfall** — supposed: Josie. Why null: t3_source=josie unmapped, no candidate bank; T7 bank=jin stale. Fix: Bake t7_josie from mut/ graph, bind it, update T7_REST/MOVES bank.
- **scimitar** — supposed: Shaheen. Why null: t3_source=shaheen unmapped, no candidate; T7 bank=jin stale. Fix: Bake t7_shaheen from arb/ graph, bind it, update T7_REST/MOVES bank.
- **cyborgx** — supposed: Alisa. Why null: t3_source=alisa unmapped; candidate alisa (14 slots) inactive; T7 bank=gunjack stale. Fix: Bake t7_alisa from asa/ or FIGHTER_BANK cyborgx=alisa + T7 bank=alisa.
- **michiko** — supposed: Katarina. Why null: t3_source=katarina unmapped, no candidate; T7 bank=jin stale. Fix: Bake t7_katarina from ltn/, bind, update T7 bank.
- **bruno** — supposed: Miguel. Why null: t3_source=miguel unmapped; candidate miguel (12 slots) inactive; T7 bank=bryan stale. Fix: Bake t7_miguel from mig/ or FIGHTER_BANK bruno=miguel + T7 bank=miguel.
- **slice** — supposed: Dragunov. Why null: t3_source=dragunov unmapped; candidate dragunov (8 slots) inactive; T7 bank=bryan stale. Fix: Bake t7_dragunov from dra/ or FIGHTER_BANK slice=dragunov + T7 bank=dragunov.
- **vainabel** — supposed: Bass Armstrong. Why null: index has no anim_bank/t3_source, no MOVESET_MAP/FIGHTER_BANK/OWN entry at all. Fix: Needs own Bass/DOA generic bank baked+bound; until then explicit null, never Jin/Steve/other proxy.
- **zen** — supposed: Dural. Why null: FIGHTER_BANK zen=null intentional public; dural only private. Fix: No fix public; keep null (owner decision), private dural only.
- **madelyn** — supposed: — test rig. Why null: no moveset/index entry. Fix: Exclude from denominators; no bank.

Consequence of bank-null: `_bindT3` returns early → no stance, no generic slots, `ensureT7Moves` never called, so their own T7 move packs (kinpo/waterfall/scimitar/cyborgx/michiko/bruno/slice) are dead code in a fight despite T7_MOVES entries.


## Jin/Steve violations + generic-proxy list (supposed moves)

- **rin** — bound `jin` via index anim_bank->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: Yoshimitsu per roster (index still Jin Kazama — conflict; owner: Rin is NOT Jin); stance: bound bank jin stance [rest-pose only assets/anim/t7/jin/, stance NOT swapped]; flags=['JIN-GENERIC-VIOLATION']
- **byou** — bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: Wang Jinrei; stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **zen** — bound `None` via FIGHTER_BANK; generic=null; effective=null; supposed: Dural (private only, intentional null public); stance: none; flags=['BANK-NULL']
- **demonio** — bound `jin` via index anim_bank->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: Jin Kazama (sole Jin); stance: T7 stance assets/anim/t7/jin/; flags=[]
- **samura1** — bound `gunjack` via index anim_bank->SOURCE_TO_BANK; generic=other; effective=gunjack; supposed: Jack-7 (T7 jac; bound Gun Jack predecessor); stance: bound bank gunjack stance [rest-pose only assets/anim/t7/jac/, stance NOT swapped]; flags=[]
- **zui** — bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: Steve Fox (sole Steve); stance: bound bank jin stance [rest-pose only assets/anim/t7/ste/, stance NOT swapped]; flags=['JIN-GENERIC-VIOLATION', 'OWN-CANDIDATE-INACTIVE:steve_fox']
- **kinpo** — bound `None` via null (src=asuka unmapped/no own-slot); generic=null; effective=null; supposed: Asuka; stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH', 'OWN-CANDIDATE-INACTIVE:asuka']
- **waterfall** — bound `None` via null (src=josie unmapped/no own-slot); generic=null; effective=null; supposed: Josie (mut); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH']
- **scimitar** — bound `None` via null (src=shaheen unmapped/no own-slot); generic=null; effective=null; supposed: Shaheen (arb); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH']
- **cyborgx** — bound `None` via null (src=alisa unmapped/no own-slot); generic=null; effective=null; supposed: Alisa (asa); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH', 'OWN-CANDIDATE-INACTIVE:alisa']
- **michiko** — bound `None` via null (src=katarina unmapped/no own-slot); generic=null; effective=null; supposed: Katarina (ltn); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH']
- **star** — bound `eddy` via FIGHTER_BANK; generic=other; effective=eddy; supposed: Christie (capoeira kit via Eddy, owner 2026-12-14); stance: bound bank eddy stance [rest-pose only assets/anim/t7/edd/, stance NOT swapped]; flags=['OWN-CANDIDATE-INACTIVE:christie']
- **bruno** — bound `None` via null (src=miguel unmapped/no own-slot); generic=null; effective=null; supposed: Miguel (mig); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH', 'OWN-CANDIDATE-INACTIVE:miguel']
- **thor** — bound `bryan` via index t3_source->SOURCE_TO_BANK; generic=other; effective=own-slot:t7_ganryu over bryan (uncovered slots stay bryan); supposed: Ganryu; stance: T7 stance assets/anim/t7/ganryu/; flags=['OWN-SLOT-OVER:t7_ganryu']
- **slice** — bound `None` via null (src=dragunov unmapped/no own-slot); generic=null; effective=null; supposed: Dragunov (dra); stance: none (bank null; T7 stance/moves never load via _bindT3); flags=['BANK-NULL', 'T7_REST_BANK_MISMATCH', 'T7_MOVES_BANK_MISMATCH', 'OWN-CANDIDATE-INACTIVE:dragunov']
- **baek-master-white** — bound `hwoarang` via index t3_source->SOURCE_TO_BANK; generic=other; effective=hwoarang; supposed: Kevin / Baek (index); stance: bound bank hwoarang stance; flags=[]
- **mariposa-monarch** — bound `xiaoyu` via index t3_source->SOURCE_TO_BANK; generic=other; effective=xiaoyu; supposed: Zafina; stance: bound bank xiaoyu stance [rest-pose only assets/anim/t7/zaf/, stance NOT swapped]; flags=['OWN-CANDIDATE-INACTIVE:zafina']
- **dxmmii-patchwork** — bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: Mokujin (no bank exists); stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **charger** — bound `bryan` via index t3_source->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: Blanka; stance: bound bank bryan stance; flags=[]
- **kronos** — bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; effective=king; supposed: Zangief + Golem; stance: bound bank king stance; flags=[]
- **deathfang** — bound `heihachi` via index t3_source->SOURCE_TO_BANK; generic=other; effective=heihachi; supposed: Iori Yagami; stance: bound bank heihachi stance; flags=[]
- **ryuji-rock** — bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; effective=king; supposed: Ryuji Yamazaki + The Rock; stance: bound bank king stance; flags=[]
- **koreshi** — bound `heihachi` via index t3_source->SOURCE_TO_BANK; generic=other; effective=heihachi; supposed: Kakashi + Super Saiyan; stance: bound bank heihachi stance; flags=[]
- **vainabel** — bound `None` via null (src=None unmapped/no own-slot); generic=null; effective=null; supposed: Bass Armstrong (DOA); stance: none; flags=['BANK-NULL']
- **cainelias** — bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; effective=king; supposed: Undertaker; stance: bound bank king stance; flags=[]
- **chordz** — bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; effective=own-slot:t7_lars over jin (uncovered slots stay jin); supposed: Lars; stance: T7 stance assets/anim/t7/lars/; flags=['JIN-GENERIC-VIOLATION', 'OWN-SLOT-OVER:t7_lars']
- **silvertongue** — bound `xiaoyu` via FIGHTER_BANK; generic=other; effective=xiaoyu; supposed: Lili; stance: bound bank xiaoyu stance [rest-pose only assets/anim/t7/lil/, stance NOT swapped]; flags=['OWN-CANDIDATE-INACTIVE:emilie']
- **bf-aaron-ruben** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bannon** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: Jeffry McWild; stance: bound bank king stance; flags=[]
- **bf-brutus** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bf-cipher** — bound `xiaoyu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=xiaoyu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu); stance: bound bank xiaoyu stance; flags=[]
- **bf-cody** — bound `jin` via MOVESET_MAP->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: own Brutal Fist/UR moves (index tekken_base proxy: jin); stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **bf-echo** — bound `xiaoyu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=xiaoyu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu); stance: bound bank xiaoyu stance; flags=[]
- **bf-edwin-kennedy** — bound `heihachi` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=heihachi; supposed: own Brutal Fist/UR moves (index tekken_base proxy: heihachi); stance: bound bank heihachi stance; flags=[]
- **bf-el-toro-de-oro** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bf-finxsse** — bound `xiaoyu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=xiaoyu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu); stance: bound bank xiaoyu stance; flags=[]
- **bf-hall-nighter** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bf-hollow** — bound `yoshimitsu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=yoshimitsu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu); stance: bound bank yoshimitsu stance; flags=[]
- **bf-jager** — bound `bryan` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: own Brutal Fist/UR moves (index tekken_base proxy: bryan); stance: bound bank bryan stance; flags=[]
- **bf-kobra** — bound `bryan` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: own Brutal Fist/UR moves (index tekken_base proxy: bryan); stance: bound bank bryan stance; flags=[]
- **bf-maime** — bound `jin` via MOVESET_MAP->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: own Brutal Fist/UR moves (index tekken_base proxy: jin); stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **bf-master-sensei** — bound `heihachi` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=heihachi; supposed: own Brutal Fist/UR moves (index tekken_base proxy: heihachi); stance: bound bank heihachi stance; flags=[]
- **bf-onyx** — bound `bryan` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: own Brutal Fist/UR moves (index tekken_base proxy: bryan); stance: bound bank bryan stance; flags=[]
- **bf-pablo** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bf-stan-combs** — bound `jin` via MOVESET_MAP->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: own Brutal Fist/UR moves (index tekken_base proxy: jin); stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **bf-static** — bound `bryan` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: own Brutal Fist/UR moves (index tekken_base proxy: bryan); stance: bound bank bryan stance; flags=[]
- **bf-stick-up** — bound `xiaoyu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=xiaoyu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu); stance: bound bank xiaoyu stance; flags=[]
- **bf-tarzanian-devil** — bound `yoshimitsu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=yoshimitsu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu); stance: bound bank yoshimitsu stance; flags=[]
- **bf-titan** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **bf-triple-xxx** — bound `yoshimitsu` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=yoshimitsu; supposed: own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu); stance: bound bank yoshimitsu stance; flags=[]
- **bf-tyneshia** — bound `jin` via MOVESET_MAP->SOURCE_TO_BANK; generic=jin; effective=jin; supposed: own Brutal Fist/UR moves (index tekken_base proxy: jin); stance: bound bank jin stance; flags=['JIN-GENERIC-VIOLATION']
- **bf-viper** — bound `bryan` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=bryan; supposed: own Brutal Fist/UR moves (index tekken_base proxy: bryan); stance: bound bank bryan stance; flags=[]
- **bf-wreck-patterson** — bound `king` via MOVESET_MAP->SOURCE_TO_BANK; generic=other; effective=king; supposed: own Brutal Fist/UR moves (index tekken_base proxy: king); stance: bound bank king stance; flags=[]
- **custom** (non-roster) — bound `jin` via explicit custom fallback in bankIdFor (no custom moveset in index); supposed: created fighter's own custom moveset. VIOLATION until custom moveset/bank wired; fix = bind own/created bank or null, remove jin placeholder.
- **zui** is the inverse Steve bug: sole-Steve fighter bound Jin; candidate steve_fox (8 slots: crouch, crouch_hold, dash_fwd, jump_back, jump_fwd, jump_up, sidestep_a, walk_fwd) inactive and partial (no stance/light/heavy/block/hit/ko), T7_REST/MOVES dir=ste/ but bank=jin. Fix = bake t7_steve generic bank from ste/ graph (t7_bob pattern), bind Zui to it, update T7 bank fields; layering steve_fox over jin would leave uncovered Jin generic slots = still violation.
- **rin**: index anim_bank/t3_source=jin + T7 dir=jin/ — every layer says Jin, roster base says Yoshimitsu. Fix requires owner base lock first, then rebind + repack; do not silently keep Jin.
- **byou**: Wang bank dir exists on disk (game/assets/anim/t3/wang/, 7 slots) but unregistered in T3_BANKS/SOURCE_TO_BANK; bound Jin via index t3_source=jin.
- **chordz**: bound Jin, own t7_lars layered over + Lars T7 stance applied — residual uncovered generic slots are still Jin. Fix = bind t7_lars directly (purplerain/burger pattern) + T7 bank=t7_lars.
- **thor**: bound Bryan, own t7_ganryu over + Ganryu stance — residual Bryan generic. Same direct-bind fix.

## Full table: fighter → bound bank → own base → generic-slots owner

| fighter | bound bank | own base (supposed) | generic owner | effective generic | via | index anim_bank/t3_source | own-slot/candidate | verdict |
|---|---|---|---|---|---|---|---|---|
| rin | jin | Yoshimitsu per roster (index still Jin Kazama — conflict; owner: Rin is NOT Jin) | jin | jin | index anim_bank->SOURCE_TO_BANK | jin/jin | null/null | VIOLATION Jin generic |
| byou | jin | Wang Jinrei | jin | jin | index t3_source->SOURCE_TO_BANK | null/jin | null/null | VIOLATION Jin generic |
| tou | paul | Paul Phoenix | other | paul | FIGHTER_BANK | paul/paul | null/null | OK own base |
| kai | eddy | Eddy Gordo | other | eddy | FIGHTER_BANK | eddy/eddy | null/null | OK own base |
| retsu | bryan | Bryan Fury | other | own-slot:t7_bryan over bryan (uncovered slots stay bryan) | index anim_bank->SOURCE_TO_BANK | bryan/bryan | t7_bryan/t7_bryan | OK own base |
| zen | null | Dural (private only, intentional null public) | null | null | FIGHTER_BANK | dural/dural | null/null | BANK-NULL intentional (Dural private) |
| gyou | paul | Paul Phoenix | other | own-slot:t7_paul over paul (uncovered slots stay paul) | FIGHTER_BANK | paul/paul | t7_paul/t7_paul | OK own base |
| pantera | king | King | other | own-slot:t7_king over king (uncovered slots stay king) | index t3_source->SOURCE_TO_BANK | null/king | t7_king/t7_king | OK own base |
| demonio | jin | Jin Kazama (sole Jin) | jin | jin | index anim_bank->SOURCE_TO_BANK | jin/jin | null/null | OK sole Jin |
| phantom | yoshimitsu | Yoshimitsu | other | own-slot:t7_yoshimitsu over yoshimitsu (uncovered slots stay yoshimitsu) | index anim_bank->SOURCE_TO_BANK | yoshimitsu/yoshimitsu | t7_yoshimitsu/t7_yoshimitsu | OK own base |
| diablo | heihachi | Heihachi | other | own-slot:t7_heihachi over heihachi (uncovered slots stay heihachi) | index anim_bank->SOURCE_TO_BANK | heihachi/heihachi | t7_heihachi/t7_heihachi | OK own base |
| skull | bryan | Bryan Fury | other | own-slot:t7_bryan over bryan (uncovered slots stay bryan) | index anim_bank->SOURCE_TO_BANK | bryan/bryan | t7_bryan/t7_bryan | OK own base |
| samura1 | gunjack | Jack-7 (T7 jac; bound Gun Jack predecessor) | other | gunjack | index anim_bank->SOURCE_TO_BANK | gunjack/gunjack | null/null | SHARED/PREDECESSOR bank (see supposed) |
| sakura | xiaoyu | Xiaoyu | other | own-slot:t7_xiaoyu over xiaoyu (uncovered slots stay xiaoyu) | index anim_bank->SOURCE_TO_BANK | xiaoyu/xiaoyu | t7_xiaoyu/t7_xiaoyu | OK own base |
| zui | jin | Steve Fox (sole Steve) | jin | jin | index t3_source->SOURCE_TO_BANK | null/jin | null/steve_fox | VIOLATION Jin generic |
| kinpo | null | Asuka | null | null | null (src=asuka unmapped/no own-slot) | null/asuka | null/asuka | BANK-NULL bug |
| waterfall | null | Josie (mut) | null | null | null (src=josie unmapped/no own-slot) | null/josie | null/null | BANK-NULL bug |
| kingtyrant | eddy | Eddy Gordo | other | eddy | FIGHTER_BANK | eddy/eddy | null/null | OK own base |
| burger | t7_bob | Bob | other | t7_bob | ownSlotBankFor fallback (src unmapped: bob) | null/bob | t7_bob/t7_bob | OK own base |
| awapop | nina | Nina | other | nina | FIGHTER_BANK | nina/nina | null/null | OK own base |
| scimitar | null | Shaheen (arb) | null | null | null (src=shaheen unmapped/no own-slot) | null/shaheen | null/null | BANK-NULL bug |
| purplerain | t7_lee | Lee | other | t7_lee | ownSlotBankFor fallback (src unmapped: lee) | null/lee | t7_lee/t7_lee | OK own base |
| nightwolf | julia | Julia | other | own-slot:t7_julia over julia (uncovered slots stay julia) | FIGHTER_BANK | julia/julia | t7_julia/t7_julia | OK own base |
| dio | akuma | Akuma | other | akuma | FIGHTER_BANK | null/akuma | null/null | OK own base |
| cyborgx | null | Alisa (asa) | null | null | null (src=alisa unmapped/no own-slot) | null/alisa | null/alisa | BANK-NULL bug |
| michiko | null | Katarina (ltn) | null | null | null (src=katarina unmapped/no own-slot) | null/katarina | null/null | BANK-NULL bug |
| star | eddy | Christie (capoeira kit via Eddy, owner 2026-12-14) | other | eddy | FIGHTER_BANK | eddy/eddy | null/christie | SHARED/PREDECESSOR bank (see supposed) |
| torch | anna | Anna | other | anna | FIGHTER_BANK | anna/anna | null/null | OK own base |
| bruno | null | Miguel (mig) | null | null | null (src=miguel unmapped/no own-slot) | null/miguel | null/miguel | BANK-NULL bug |
| negativo | t7_negan | Negan | other | t7_negan | ownSlotBankFor fallback (src unmapped: negan) | null/negan | t7_negan/t7_negan | OK own base |
| thor | bryan | Ganryu | other | own-slot:t7_ganryu over bryan (uncovered slots stay bryan) | index t3_source->SOURCE_TO_BANK | null/bryan | t7_ganryu/t7_ganryu | OTHER-GENERIC residual under own-slot layer |
| yukihyo | armorking | Armor King | other | armorking | FIGHTER_BANK | null/king | null/null | OK own base |
| slice | null | Dragunov (dra) | null | null | null (src=dragunov unmapped/no own-slot) | null/dragunov | null/dragunov | BANK-NULL bug |
| docfrank | bosconovitch | Bosconovitch | other | bosconovitch | FIGHTER_BANK | bosconovitch/bosconovitch | null/null | OK own base |
| baek-master-white | hwoarang | Kevin / Baek (index) | other | hwoarang | index t3_source->SOURCE_TO_BANK | null/hwoarang | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| mariposa-monarch | xiaoyu | Zafina | other | xiaoyu | index t3_source->SOURCE_TO_BANK | null/xiaoyu | null/zafina | OTHER-GENERIC proxy (not Jin/Steve) |
| dxmmii-patchwork | jin | Mokujin (no bank exists) | jin | jin | index t3_source->SOURCE_TO_BANK | null/jin | null/null | VIOLATION Jin generic |
| charger | bryan | Blanka | other | bryan | index t3_source->SOURCE_TO_BANK | null/bryan | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| dorowani | gon | Gon | other | gon | FIGHTER_BANK | gon/teardown/tekken3/movesets/moveset_gon.json (bank type 19, divmot19_gon.bin, 369 rows, 157 attacks) | null/null | OK own base |
| chatur | ogre | True Ogre | other | ogre | FIGHTER_BANK | ogre/teardown/tekken3/movesets/moveset_ogre.json (bank divmot14_ogre.bin, bank_type 14, 330 rows) | null/null | OK own base |
| pond | raven | Raven | other | raven | FIGHTER_BANK | null/null | null/null | OK own base |
| ryusan | luckychloe | Lucky Chloe | other | luckychloe | FIGHTER_BANK | null/null | null/null | OK own base |
| tobi | hwoarang | Hwoarang | other | own-slot:t7_hwoarang over hwoarang (uncovered slots stay hwoarang) | FIGHTER_BANK | hwoarang/hwoarang | t7_hwoarang/t7_hwoarang | OK own base |
| megami | jun | Jun Kazama | other | jun | FIGHTER_BANK | null/tekken-wiki TTT2 Jun Kazama movelist (documented, no teardown bank) | null/null | OK own base |
| menajerii | roger | Roger Jr. | other | roger | FIGHTER_BANK | null/tekken-wiki TTT2 Roger Jr. movelist (documented, no teardown bank) | null/null | OK own base |
| kronos | king | Zangief + Golem | other | king | index t3_source->SOURCE_TO_BANK | null/king | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| deathfang | heihachi | Iori Yagami | other | heihachi | index t3_source->SOURCE_TO_BANK | null/heihachi | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| ryuji-rock | king | Ryuji Yamazaki + The Rock | other | king | index t3_source->SOURCE_TO_BANK | null/king | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| koreshi | heihachi | Kakashi + Super Saiyan | other | heihachi | index t3_source->SOURCE_TO_BANK | null/heihachi | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| rave | lei | Lei Wulong | other | lei | FIGHTER_BANK | lei/lei | null/null | OK own base |
| buffalo-bill | law | Marshall Law | other | law | FIGHTER_BANK | law/law | null/null | OK own base |
| vainabel | null | Bass Armstrong (DOA) | null | null | null (src=None unmapped/no own-slot) | null/null | null/null | BANK-NULL bug |
| cainelias | king | Undertaker | other | king | index t3_source->SOURCE_TO_BANK | null/king | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| chordz | jin | Lars | jin | own-slot:t7_lars over jin (uncovered slots stay jin) | index t3_source->SOURCE_TO_BANK | null/jin | t7_lars/t7_lars | VIOLATION Jin generic |
| gashadokuro | kuma | Kuma | other | own-slot:t7_kuma over kuma (uncovered slots stay kuma) | FIGHTER_BANK | kuma/kuma | t7_kuma/t7_kuma | OK own base |
| aotsuki | kuma | Panda | other | own-slot:t7_panda over kuma (uncovered slots stay kuma) | FIGHTER_BANK | kuma/kuma | t7_panda/t7_panda | OK own base |
| silvertongue | xiaoyu | Lili | other | xiaoyu | FIGHTER_BANK | null/lili | null/emilie | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-aaron-ruben | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bannon | king | Jeffry McWild | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-brutus | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-cipher | xiaoyu | own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu) | other | xiaoyu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-cody | jin | own Brutal Fist/UR moves (index tekken_base proxy: jin) | jin | jin | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | VIOLATION Jin generic |
| bf-echo | xiaoyu | own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu) | other | xiaoyu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-edwin-kennedy | heihachi | own Brutal Fist/UR moves (index tekken_base proxy: heihachi) | other | heihachi | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-el-toro-de-oro | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-finxsse | xiaoyu | own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu) | other | xiaoyu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-hall-nighter | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-hollow | yoshimitsu | own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu) | other | yoshimitsu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-jager | bryan | own Brutal Fist/UR moves (index tekken_base proxy: bryan) | other | bryan | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-kobra | bryan | own Brutal Fist/UR moves (index tekken_base proxy: bryan) | other | bryan | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-maime | jin | own Brutal Fist/UR moves (index tekken_base proxy: jin) | jin | jin | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | VIOLATION Jin generic |
| bf-master-sensei | heihachi | own Brutal Fist/UR moves (index tekken_base proxy: heihachi) | other | heihachi | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-onyx | bryan | own Brutal Fist/UR moves (index tekken_base proxy: bryan) | other | bryan | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-pablo | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-stan-combs | jin | own Brutal Fist/UR moves (index tekken_base proxy: jin) | jin | jin | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | VIOLATION Jin generic |
| bf-static | bryan | own Brutal Fist/UR moves (index tekken_base proxy: bryan) | other | bryan | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-stick-up | xiaoyu | own Brutal Fist/UR moves (index tekken_base proxy: xiaoyu) | other | xiaoyu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-tarzanian-devil | yoshimitsu | own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu) | other | yoshimitsu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-titan | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-triple-xxx | yoshimitsu | own Brutal Fist/UR moves (index tekken_base proxy: yoshimitsu) | other | yoshimitsu | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-tyneshia | jin | own Brutal Fist/UR moves (index tekken_base proxy: jin) | jin | jin | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | VIOLATION Jin generic |
| bf-viper | bryan | own Brutal Fist/UR moves (index tekken_base proxy: bryan) | other | bryan | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| bf-wreck-patterson | king | own Brutal Fist/UR moves (index tekken_base proxy: king) | other | king | MOVESET_MAP->SOURCE_TO_BANK | null/null | null/null | OTHER-GENERIC proxy (not Jin/Steve) |
| madelyn | null | null | null | null | null (src=None unmapped/no own-slot) | null/null | null/null | EXCLUDED test rig, not a fighter |

## Non-roster / transform bindings

- custom: bound `jin` via custom fallback (no custom moveset in index); generic=jin; supposed/base=None
- armor-king: bound `armorking` via hardcoded armor-king; generic=other; supposed/base=Armor King (Tekken)
- sha: bound `xiaoyu` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Xiaoyu
- jin_soul: bound `yoshimitsu` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Yoshimitsu
- baek: bound `hwoarang` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Baek
- bob: bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; supposed/base=Bob Richards (Tekken)
- lili: bound `xiaoyu` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Lili
- marduk: bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Craig Marduk (Tekken)
- hugo: bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Hugo Andore (Final Fight/SF)
- kevin: bound `hwoarang` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Baek
- mariposa: bound `None` via null (src=None unmapped/no own-slot); generic=null; supposed/base=Zafina
- dxmmii: bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; supposed/base=Mokujin
- demonio-human: bound `jin` via index t3_source->SOURCE_TO_BANK; generic=jin; supposed/base=Demonio
- demonio-winged: bound `jin` via index anim_bank->SOURCE_TO_BANK; generic=jin; supposed/base=Jin
- demonio-bloodline-ember: bound `jin` via index anim_bank->SOURCE_TO_BANK; generic=jin; supposed/base=Jin Kazama
- doc-frank-machine-shop: bound `bosconovitch` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Bosconovitch
- doc-frank-hood: bound `bosconovitch` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Doc Frank
- doc-frank-wowomomo: bound `bosconovitch` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Doc Frank
- charger-attire2: bound `bryan` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Blanka (SF) — fighter replaced by CHARGER (owner 2026-10-20)
- kronos-attire2: bound `king` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Zangief + Golem (Urban Reign)
- burger-speed-demon: bound `None` via null (src=None unmapped/no own-slot); generic=null; supposed/base=Bob
- burger-the-mouth: bound `None` via null (src=None unmapped/no own-slot); generic=null; supposed/base=Bob
- burger-demon: bound `None` via null (src=None unmapped/no own-slot); generic=null; supposed/base=Bob
- deathfang-werewolf: bound `heihachi` via index t3_source->SOURCE_TO_BANK; generic=other; supposed/base=Iori Yagami (KOF)
- gyou-spirit-body: bound `paul` via index anim_bank->SOURCE_TO_BANK; generic=other; supposed/base=Paul Phoenix
- Note: burger form ids above resolve null as standalone charIds; in-game transform keeps char.id=burger, so they bind bryan (next line).
- Transforms (char.id stays, movesetId=form): demonio→demonio-winged/human = jin (legit); burger→speed-demon/the-mouth/demon = **bryan** (bug, see Burger); deathfang→werewolf = heihachi; zen forms = null.

— Muse Cape

