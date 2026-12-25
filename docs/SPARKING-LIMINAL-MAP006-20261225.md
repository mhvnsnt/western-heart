# Liminal Chamber = Sparking! ZERO Map006 pull — owner 2026-12-25

Owner: pull the Hyperbolic Time Chamber arena from the actual game
(Dragon Ball: Sparking! ZERO) via the modding community, instead of
Sketchfab. Everything arena: files/data, lighting, collision,
breakables, audio, effects.

## Identified (actual game, modding community)
- Stage: **Map006 — Hyperbolic Time Chamber**, native battle stage,
  UE5.1 IoStore Paks (.utoc/.ucas + .pak). Least-destructible stage
  (sole local-multiplayer stage in base game).
- Community stage mods proving the extracted/decoded route:
  GameBanana mods/704048 Hyperbolic Time-Chamber [BT3 Remastered];
  mods/676849 Juju H.V.P (Hyperbolic TC landscape material BT3/RHV,
  skybox light effect slowed, light fog, separate map file);
  mods/559777 SZModLib/StageAPI stage loading.
- Extraction toolchain (community): umodel UE5.1 / FModel / ZenTools
  against an owned PC install's Content/Paks.

## Denominator — everything arena
Identified 9/9 categories, extracted bytes held **0/9**:
geometry/meshes, materials/textures, lighting/sky/fog,
collision/bounds, breakables (count owed on extract), audio,
effects/particles, stage data/blueprint, spawn/camera.
No readable owned PC Sparking! ZERO install in workspace, and no
proprietary stage bytes are claimed, faked, or redistributed here.
Sketchfab substitute route removed/banned in gate.

## Wired
`LIMINAL_CHAMBER.source` in `game/js/arenas-void-grid-liminal.js`
(Map006, 9-category denominator, community routes); gate test asserts
Map006 + 9/9 identified + 0 held + Sketchfab banned. Existing
rin-arenas liminal builder (white void/door/PBR) remains the in-game
base until the Map006 extract lands; entrance building, hourglasses,
lighting/collision/breakables/audio/effects land with it.

## Owed
Owner PC Sparking! ZERO install extract (Map006 all 9 categories) or
community extracted package; in-engine capture; CI green merge #2164.

— Muse Cape

## Update — flat procedural builder REJECTED/disabled (owner 2026-12-25)
Owner: the liminal builder proof "looks like a flat procedurally built
arena" — rejected. It is removed/disabled as the arena everywhere:
- `arenas-void-grid-liminal.js`: LIMINAL_CHAMBER `fieldable:false`,
  `selectable:false`, `status:'extract-only-awaiting-map006-extract'`,
  `proceduralBuilder:{rinliminal, owner-rejected-disabled, banned:true}`,
  `source.builder:null`, `source.extractOnly:true`; gate throws if
  fieldable/selectable before extract or builder unbanned.
- PR #2124 `rin-arenas.js`: `rinliminal` no longer registered in
  `makeRinBuilders()` (cannot be fielded/shown), ground-circle entry
  removed; `rin-arenas-data.js`: builder `null`, fieldable/selectable
  false. Other Rin arenas untouched.
- No procedural fallback. Liminal Chamber exists as data/registry only
  until actual Map006 extract bytes are held and wired.

## Community extracted-package search (2026-12-25, honest)
Searched GameBanana/Nexus/web for a standalone extracted Map006 package:
- Found NO standalone extracted Map006 asset package to pull/wire.
- GameBanana mods/704048 (BT3 Remastered), mods/676849 (Juju H.V.P,
  separate map file), Nexus dragonballsparkingzero mods/1308 are mod
  paks that override Map006 inside an owned Sparking! ZERO install —
  they prove the stage route, they are not a clean extract, and no
  proprietary bytes are claimed/faked/redistributed here.
- Clean extract route (community toolchain): owned PC Sparking! ZERO
  install -> ZenTools / umodel (UE5.1) / FModel on Content/Paks
  (IoStore .utoc/.ucas + .pak) -> Content/Bg Map006, all 9 categories.
Denominator unchanged: identified 9/9, extracted bytes held **0/9**.
Owed: owner PC install extract (or a real community extracted package
if one surfaces), then wire + in-engine capture; CI green merge.

— Muse Cape
