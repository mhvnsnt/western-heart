# Rin — 3D ooze standard/floor, ON actual model (2026-12-23)

Owner lock: the true-3D ooze (PR #2091) is the new standard/floor. Flat
sprites/ellipses banned. Proof must be on the actual Rin Tripo model, never
the voxel SDF collider proxy (that Minecraft-block body was the collider,
not Rin — banned as proof framing).

## This proof
- Rin: rin-cheek-neck-v18.glb actual Tripo model, full-res PBR software
  render (creepy_smile jaw peak), depth buffer dumped from renderer.
- Ooze: 3D SPH particles emitted at mouth, colliding with mouth SDF
  (teeth slide / lip cling per-material) + whole-body skin SDF, anisotropic
  kernel density -> surface-net mesh (6,753 verts / 8,068 faces final),
  Beer-Lambert thickness + GGX/fresnel shading, depth-composited against
  the actual Rin mesh (occlusion by real geometry).
- Audit: body contacts 1,020, mouth contacts 745 (teeth 684, lip 61;
  tongue/cavity 0 this run — emit at lip/teeth), min body SDF distance
  +0.0015 m (no particle inside skin).
- Mouth interior fix lane v19 (whole interior black, contained) is parallel;
  this proof uses v18 base — swap GLB when v19 lands, same pipeline.

Honest owed: software render not in-engine; bind-pose SDFs (jaw/tongue
follow re-bake); SSFR/WebGPU engine hookup; hero FLIP->VAT caches.

— Muse Cape
