# Kai = Noctis (owner locked 2026-12-23)

Owner: "Kai gets Noctis." Kai is the sea soul; **King Tyrant = Eddy sole**
(tide vessel), **Star = Christie sole** (current vessel). Kai's Eddy
duplicate (roster base, FIGHTER_BANK, T7 stance/rest/moves, moveset rows,
index) is removed everywhere; no generic Jin/Steve/CMU fallback.

## Wired
- `game/assets/movesets/kai.json` rebuilt on Noctis: **106 Noctis rows**
  (frame data verbatim from `t7-noctis.json`) + 4 WH signatures preserved =
  **110 moves**, 108 slots, 39 strings, 8 specials. Tide reskin per row:
  warp = tide/current surge, summoned arsenal = sea-carried weapons,
  `effects` ids stamped (`tide-surge`, `sea-carried-arsenal`,
  `sea-carried-weapon`, `tide-rage`, `sea-spray`); runtime presets in
  `game/js/kai-tide-fx.js` (liquid-library water material values).
- `game/assets/anim/t7/mrz/moves.kai.pack.json`: **55 wired rows / 48 clips**
  embedded from held mrz graph-clips (573 held, graph 2,099 moves);
  **51 unresolved rows named** in `skipped` (FILL2 unresolved, not invented).
- Generic bank `game/assets/anim/t3/t7_noctis/`: **20/20 slots**
  (neutral/stance Mz_sKAM00_ rotsm_195, walk/dash/backdash/sidestep/crouch/
  jump/block/hit/launch/KO/light/medium/heavy/grab) baked from mrz
  graph-clips; block/hit/KO are T7-shared common.arc clips 188/310/727
  copied per akuma precedent, provenance stamped in bake-report.json.
- Stance: `mrz/stance.json` via T7_STANCES + T7_REST_POSES (bank t7_noctis).
- Throws: mrz throws/pairs.json held (wire.kai.json).
- Runtime: roster-full base/moveset, fighter.js MOVESET_MAP/FIGHTER_BANK/
  OWN_SLOT_BANKS, t3anims.js T3_BANKS/SOURCE_TO_BANK/T7_STANCES/
  T7_REST_POSES/T7_MOVES all point Kai at Noctis/mrz. King Tyrant/Star
  entries untouched (Eddy/Christie sole).
- Test: `game/tests/kai-noctis.test.mjs` denominators + no-Eddy assertions.

## Honest owed
- 51/106 Noctis rows unresolved in FILL2 (named, no clip invented).
- In-engine stance/fight capture 0/1 (proof sheet labeled; card is owner
  Tripo render). Retarget onto Tripo Kai body (PR #2051) owed.
- Merge green-only; stack note: PR #2051 (Kai Tripo model) manifest still
  describes Eddy/Christie vessel split — vessels unchanged, Kai himself
  now Noctis.

— Muse Cape
