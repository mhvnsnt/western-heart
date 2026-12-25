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
