# Deathfang R6 — fake flat painted eye texture fully removed (2026-12-26)

Owner verdict on R5: still has the fake flat eye texture baked into the model;
completely remove it so the face texture is clean like the source.

## Why R4 removal failed (measured)
R4 only repainted 15x15px squares at 83 detected eye vertices. The painted
disc's bottom outline arc, gray patch and white remnants between vertices
stayed in the texture — visible under the real seated eye in R5 proof.

## Fix (texture only; geometry/skeleton/weights/anims/R5 eye+lids untouched)
- Face triangles selected by 3D position/normal/head-weight (527 tris,
  dark-blue hair excluded), rasterized in UV space with barycentric 3D
  position per texel.
- Both eye ellipses (centers ±0.032,1.618; radii 36x44mm — generous vs the
  ~53mm painted disc) inpainted: 22,380 texels.
- Fill = inverse-distance skin field from 192 clean skin samples around the
  face (color + normal + ORM), feathered outer 15%, subtle grain on color.
  No UV-island bleed: fill is computed in 3D face space, not atlas space.
- Color/ORM re-encoded JPEG q97 4:4:4, normal PNG lossless.
- Procedural eye form still saved (R4), not default. Real seated almond
  GNM eye + eyelids + blink from R5 unchanged.

## Audit (mask core, 15,529 texels)
- White painted texels 576 -> 0
- Dark neutral outline texels 557 -> 0
- Red iris texels 140 -> 0

## Proof
- `docs/proof/deathfang-r6/face-r5-vs-r6-crop.png` — arc/patch gone.
- `docs/proof/deathfang-r6/face-r6-open.png`, `face-r6-blink.png`,
  `face-r6-crop.png`, `audit.json`.
- Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83,
  owner eye verdict + in-engine capture owed. Left eye under hair by design.

GLB meshopt 17,584,188 B sha256 `6fab406b...` at
`roster/deathfang/attires/attire1/model.glb`.

— Muse Cape
