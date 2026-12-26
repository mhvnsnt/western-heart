# Kai — owner Tripo sea-tyrant model pulled + rigged (2026-12-23)

Source: owner share https://msapi.tripo3d.ai/s/5Vtwivq → project
`e038ae5b-2833-4253-842f-5669b5a6daef` ("fish humanoid 3d model"),
pulled via repo `tools/tripo-pull` public API, no sign-in/purchase/tokens.

## Canon
Western Heart KAI 海 = sea spirit, split **King Tyrant (tide) + Star
(current)**. Owner reskinned Kai as sea tyrant 2026-12-23 (Eastern Mind
original Kai is fire/time — WH sea rewrite stands). This Tripo body is
Kai's own soul body, replacing the old Eastern Mind `kai-soul-tex.glb`
look for the sea-tyrant design: teal scaled fish-humanoid, fin crest,
coral necklace, chest face (target eyes, gold cross, red lips).

## Scan (original, untouched)
- Source GLB 51,103,308 bytes, sha256 `d18c01e3448f2537335caa7679919dcb9ce7a8500a3337334ebd62b37edc8803`
- **2,577,828 verts / 4,998,908 tris**, 1 mesh, 3×4096 PBR textures
  (Color/ORM/NormalGL), 0 skins / 0 animations (statue).
- Bounds span [0.239, 0.849, 0.981] (depth/height/arm-span), T-pose.

## Rigged (preservation rule)
NO simplify / flat-shading / texture-clean. Original topology, position,
normal, tangent, UV, indices and all 3 PBR textures byte-identical,
material verbatim. Additions only:
- **78 joints**: hips/spine/chest/neck/head/jaw, chestFace/chestJaw/
  chestTongue/chestEyes/coreOrb, shoulders/arms/hands, 15 fingers/hand,
  thighs/shins/feet/toes, crest chain (3), backFin chain (4),
  armFin L/R (3+3), legFin L/R (3+3).
- Chest-mouth aperture cut: 1,858 faces between existing lips; red
  chest tongue + black cavity fitted behind it.
- Sea-water drips (liquid-library `water` preset: density 1000,
  viscosity 0.001, surface tension 0.072, IOR 1.33, clearcoat).
- Clips: `king_tyrant_tide_stance`, `chest_mouth_open`,
  `chest_emote_roar`, `star_current_flow`, `crouch`.
- Rigged GLB `gen/kai-tripo-rigged.glb` 60,608,208 bytes (local;
  CDN/LFS landing owed, same as Retsu/Rin full-res).

## King Tyrant / Star split wiring
One Kai soul body, two vessels (manifest `kai-split-manifest.json`):
- **King Tyrant = tide**: Eddy bank retarget onto Kai skeleton.
- **Star = current**: Christie bank (PR #2039 Star/Christie 9/20 own
  bank) retarget onto Kai skeleton.
- No generic Jin/Steve/CMU fallback for either vessel.
- Retarget + in-engine card recapture owed (proof is labeled software
  splat of original textured mesh, not in-engine).

## Honest owed
- 60MB rigged GLB in repo 0/1 (CDN/LFS route).
- Eddy/Christie bank retarget on new body 0/2.
- In-engine select-card recapture 0/1; owner eye verdict owed.
- Transformation/gradual tide-current escalation triggers: owner call.

— Muse Cape
