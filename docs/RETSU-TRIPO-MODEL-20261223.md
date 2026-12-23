PARTIAL — GLB in repo 0/1 (CDN/LFS route owed), Gigas retarget on new body 0/1, in-engine card/fight capture 0/1; base/ooze/rig landed as below.

# Retsu — owner Tripo model pulled + rigged (2026-12-23)

Source: owner share https://msapi.tripo3d.ai/s/c9H8jQj → project
`685d977d-d4b6-4016-8943-975e61d14d20` ("armored warrior 3d model"),
pulled via repo `tools/tripo-pull` public API, no sign-in/purchase/tokens.

## Scan (original, untouched)
- Source GLB 49MB, sha256 `00a3d323e3728ef7acdc4a64e70c796b9f1cfae4ffe23796c3e326553b8257a9`
- **2,572,455 verts / 4,995,800 tris**, 1 mesh, 3×4096 PBR textures
  (Color/ORM/NormalGL), 0 skins / 0 animations (statue).
- Bounds span [0.204 depth, 0.980 height, 0.762 arm-span]; front = +X.
- Matches owner concept base form: dark samurai armor, horned helm,
  purple flame eyes, chest face (target eyes, white core, gold nose,
  red mouth), claws. No spider/tentacle limbs in base — transformation adds them.

## Preservation (owner correction applied)
**NO simplify, NO flat shading, NO texture clean.** Rigged GLB keeps
original positions/normals/tangents/UVs/indices and all 3 original PBR
textures byte-identical, original material verbatim. Only additions:
rig + skin weights, chest-mouth aperture slit cut (6,377 faces),
chest tongue/cavity, black-liquid ooze, clips. **NO spider/tentacle limbs** — owner direction 2026-12-23: owner makes the transformation model himself, like other tentacle-transformation fighters; base form only.

## Rigged
- `retsu-tripo-rigged.glb` 59,530,100 bytes, sha256 `927155a3f27e6d3da2194b447249a2d91c13ba57e271eeb7e9942dd5a2cd13b5`
  (local `~/workspace/western-heart/retsu-tripo/gen/`; 57MB needs CDN/LFS
  landing route like deep-refit GLBs — not in this PR, named gap).
- **59 joints**: body + fingers 15/hand + toes + jaw, chest-face rig
  (chestFace/chestJaw/chestTongue/chestEye_L/R/coreOrb). Spider/tentacle
  joints+meshes+clips **removed** (verified: 0 spider/tentacle nodes).
- Clips: `gigas_stance`, `chest_mouth_open`, `chest_emote_roar`,
  `ooze_escalation`, `crouch`.
- Transformation: **owner makes transformation model** (tentacles/spider
  from back) separately, like other tentacle-transformation fighters.
- **Black liquid (focus)**: liquid-library `blackOoze` industry preset
  (density 1400, viscosity 8.0, surface tension 0.9, roughness 0.08,
  IOR 1.45, stretch 0.92) — PBF (Macklin & Müller 2013) + XSPH viscosity
  + cohesion/surface-tension, SSFR/metaball rendering. GLB ooze material
  carries KHR clearcoat + specular + IOR + preset extras. 16 drip strands
  at chest mouth/core/pauldrons/forearms/skirt/shins/helm.
  `game/js/retsu-ooze.js`: 9 emitters (chest mouth primary), gradual
  Tekken 8-style escalation — drip rate scales with fight time/damage/rage,
  chest-face emotes + zoom per concept canon PR #2036.
- **Gigas**: Retsu=Gigas lock (PR #2031), Skull sole Bryan. Retarget
  `assets/anim/t7/crz/` Gigas bank + t7-gigas moveset onto this skeleton;
  own `t7_gigas` generic bank bake still owed. Never Bryan/Jin/Steve generic.

## Card
Proof card rendered from original textured mesh (software splat, labeled,
not in-engine): `docs/proof/retsu-tripo-proof.png` + card/chest-zoom/
transformation panels. In-engine select recapture replacing Bryan donor
card still owed once GLB lands via CDN/LFS and Gigas retarget runs.

## Honest denominators
Pull 1/1, scan 1/1, preservation 1/1, rig 1/1, chest-face 1/1,
tentacle/spider removal 1/1 (owner transformation model separate), ooze library+emitters+material 1/1; GLB in repo 0/1 (CDN/LFS),
Gigas retarget on new body 0/1, in-engine card/fight capture 0/1,
owner transformation triggers owed.

— Muse Cape

## Proof files (verification record)
- `docs/proof/retsu-base-ooze-proof.png` — base + black-liquid ooze proof panel.
- `docs/proof/retsu-chest-ooze-zoom.png` — chest-mouth ooze zoom.
