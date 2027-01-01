PARTIAL — T8 wiring pack landed; roster/T7_MOVES entry and model/rig integration still owed (see below).

# T8 wiring + Okashii Gyoza Feng pack — 2026-12-23

Locks (PR #2005): Okashii Gyoza = Feng Wei ALL; King T8 → Pantera; Armor King T8 → Yukihyo; Bob T8 → Burger + Yokai Kusaregedo forms SPEED DEMON / THE MOUTH / DEMON.

## Fen pack join completion (built this lane)
- T7 `fen`: graph **2,293 moves**, baked clips **629/629**, overlay **166** rows.
- Join: evaluable press-path from stance `Ta_sKAM00_` (STC=`Ta_BSTEP`, KNP=`Ta_RSTEP`) over `graph.commands.json` → graph move → baked clip. **Resolved 106/166**, **81 unique clips** embedded, active-frame match 59/106. Graph damage is pre-scale vs overlay (jab 7 vs 9) — named, not claimed exact.
- Unresolved 60/166 named per-row in pack `skipped` + moveset `anim_ref` (WS/FC/SS/BT/qcf/dash state entries not evaluable from stance; no cousin substitution).
- Wired: `game/assets/anim/t7/fen/moves.pack.json` + `wire.json` + `game/assets/movesets/okashii-gyoza.json` (selectable:false — model/portrait/rig 0, roster entry owed with model; T7_MOVES/T7_STANCES entry lands with roster/model so no dangling bank).

## T8 layer (frame only — T8 meshes/clips held: 0)
- Feng **149** frame moves → Gyoza `t8_moves`. King **215** → Pantera (already folded in pantera.json). Armor King **173** → Yukihyo (held in registry; fold into yukihyo.json still owed — its forward_merge is T7, named honestly). Bob **161** → Burger (folded in base burger.json).
- Burger forms verified in files + roster-full.js chain: BURGER → SPEED DEMON → THE MOUTH → DEMON, demon forms `samsho_source: kusaregedo`.

Proof: `proof/t8-wiring-gyoza-20261223/t8-wiring-proof-sheet.png`
Registry: `docs/t8-wiring-registry-20261223.json`

— Muse Cape (t8-wiring lane)
