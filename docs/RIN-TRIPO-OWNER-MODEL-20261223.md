# Rin — owner Tripo model pulled, scanned, rigged (2026-12-23)

Owner share: project `25221924-1e92-42ac-9300-f9b88ee4c1f6`
("creepy smiley character 3d model"). Pulled with repo `tools/tripo-pull`
public-API route — no sign-in, no purchase, no tokens spent by agent.

## Scan (verified GLB)
- Source GLB 35,490,476 bytes, glTF magic OK, 1 mesh, **2,523,898 verts /
  4,979,296 tris**, meshopt+quantization, 3× 4096² PBR textures
  (basecolor/ORM/normal), **0 skins, 0 animations** — statue as generated.
- Axes: front +X, span Z, height Y (0.98 units); arm span ≈ height.
- Geometry quality bar: ears, recessed grin with separate-looking teeth,
  fingers/toes, toned upper body — **beats Hunyuan v5** (40k tris,
  untextured, grin fused, toes/fingers merged, legs too muscular).
- Honest flaws: basecolor has **pink background contamination** baked in
  (mean RGB ≈ 210/191/198, dark linework only 0.83% of texels); grin/teeth
  fused to head surface; no jaw/oral cavity/tongue.

## Rigged game model: `gen/rin-tripo-rigged.glb` (2.58 MB)
- Meshopt simplifyWithAttributes (UV preserved) 4.98M → **60,000 tris /
  35,686 verts**; original kept as quality-bar source.
- Texture cleaned: pink desaturated to white/gray, dark teeth linework kept.
- **Existing Tripo teeth/gums kept** (no added tooth rows). Aperture cut:
  slit between upper/lower teeth (901 faces) + separator lines (118 faces).
- **Google GNM v4** (Apache-2.0, HF `google/gnm-v4`) `mouth_sock`
  (406 verts) + `tongue` (933 verts) extracted and fitted to grin;
  black interior sock, shiny black/gray tongue (roughness 0.12),
  fitted uvula blob (GNM has no separate uvula group — disclosed).
- Black goo ooze mesh (4 drips) + `goo_ooze` clip — toggle/scale in engine
  for "sometimes"; **black aura = engine after-effect only, never baked**.
- 24-joint rig (body + jaw + tongue), segment-distance auto-rig weights,
  jaw claims lower-front face. Clips: `mouth_open`, `talk` (jaw+tongue),
  `creepy_tongue`, `goo_ooze`, `grin_taunt`, `fight_stance`, `crouch`.
- Proof: `proof/rin-tripo-rigged-proof.png` (front / mouth open black
  interior / aura concept), `proof/rin-tripo-turntable.gif`,
  `proof/rin-tripo-talk.gif`, `proof/rin-tripo-scan.png`.
  Software FK render, **not in-engine capture** — in-engine verdict owed.
- Known proof flaws: teeth stretch into strands at full jaw open (weights),
  goo drips detach below chin at full open, tongue black-on-black reads
  subtle. Fix lane: jaw weight falloff + goo parent/scale curve.

## Tripo vs Hunyuan (PR #2024) verdict
Tripo = **default Rin model** (owner priority). Hunyuan stays fallback /
pipeline proof. Creator quality bar = Tripo geometry + cleaned texture +
GNM oral anatomy + rig/clips above.

## Upgrade pipeline to Tripo-level and better (research)
Free/open: Hunyuan3D-2.x + TRELLIS.2 (image→3D, multi-view), TripoSR /
InstantMesh (fast draft), **Google GNM** (head/teeth/gums/tongue/mouth_sock,
Apache-2.0), FLAME/SMPL-X (face/body params, license-check), UniRig /
RigNet (auto-rig), meshoptimizer/gltfpack (simplify/quantize), Blender
headless (retopo/bake). Commercial/retail: Tripo (Smart Mesh + auto-rig),
Meshy, Rodin/Hyper3D, MetaHuman (UE), Character Creator/Reallusion,
Mixamo (rig/anim), WWE 2K/Tekken CAW data already held for classic creator.
Pipeline: multi-view T-pose render (neutral bg, no aura) → generate
(Tripo/Hunyuan) → texture clean/decontaminate → simplify/retopo →
auto-rig + jaw → GNM mouth_sock/tongue/uvula fit → aperture cut keeping
existing teeth → expressions/talk/visemes → in-engine gate (crouch bends,
mouth opens, no scale-cheat) → aura/goo as engine effects.
In-game creator must expose: generate-or-statue, rig-yourself, anatomy
toggles (mouth/eyes/teeth/tongue/organs/morphs), classic CAW — wired by
char-creation lane; this model is its quality-bar fixture.

— Muse Cape (Rin Tripo lane)

## Update 2026-12-23 (owner: proof looked Hunyuan)
Root cause: 60k-tris simplify + gray texture clean + flat shading made the
Tripo body read as the Hunyuan statue. Fixed: re-decoded full source,
**300k-tris simplify**, near-white texture (only true-black linework kept),
smooth-normal supersampled render, jaw weights strengthened (11,222
lower-face verts), goo re-parented to head overlapping lip (was detached).
Rigged GLB now 9.9 MB / 161,555 body verts / 297,559 body tris.
Labeled proof `proof/rin-tripo-vs-hunyuan-labeled.png` +
`proof/rin-tripo-mouth-goo-aura.gif`: Tripo = DEFAULT Rin (mouth open,
GNM sock/tongue, goo, black aura after-effect), **Hunyuan = attire 2**
(`rin-attires.json`). Software render, not in-engine — verdict owed.

— Muse Cape

## FULL-RES correction 2026-12-23 (owner: no simplify / no flat shading)
Owner rejected simplify+flat-shading+texture-clean. Rebuilt
`gen/rin-tripo-fullres-rigged.glb` (43.8 MB, meshopt-compressed storage
like the source): **original topology preserved** — 2,523,898 verts,
4,955,783 of 4,979,296 tris kept (23,513 aperture faces cut between
existing teeth only). Verified identical to source: POSITION, NORMAL,
TANGENT, TEXCOORD_0, all 3 original 4096 PBR textures (sha256), and
material verbatim. Only additions: 24-joint rig + skin weights (ubyte),
GNM mouth_sock/tongue, uvula, head-bound goo, clips
(mouth_open/talk/creepy_tongue/goo_ooze/grin_taunt/fight_stance/crouch).
Black aura = engine after-effect only. Hunyuan = attire 2.
Honest: original basecolor as pulled is pink-patchy (background
contamination baked in by Tripo) — preserved as-is per owner instruction;
proof is smooth software render, not in-engine; mouth cavity/tongue
black-on-black subtle. Scripts: `build_fullres.py`,
`verify_render_fullres.py`. Proof: `proof/rin-tripo-fullres-proof.png`,
`proof/rin-tripo-fullres-talk.gif`.

— Muse Cape
Full-res GLB 43,832,812 bytes sha256
`969ed6a7e52db0a5760651cfc6d679b82d07d649d6ba2eb68fbd7f2938fa083a`,
stored in repo as 3 parts (blob API size limit):
`cat roster/rin/source/rin-tripo-fullres-rigged.glb.part0* > roster/rin/source/rin-tripo-fullres-rigged.glb`
— Muse Cape

## Texture fix 2026-12-23 (owner: texture applied broken vs Tripo source)
Root cause was the **proof renderer, not the GLB**: it sampled
`row=(1-v)*H` (OpenGL-style flip). glTF TEXCOORD origin is top-left of the
image, so correct sampling is `row=v*H` — the flip sampled wrong UV islands,
producing pink patchwork. It also used per-vertex nearest texel, no sRGB
decode, and ignored ORM + normal map. Body POSITION/TEXCOORD/NORMAL/TANGENT,
all 3×4096 PBR textures (sha256) and material verified **identical** between
untouched Tripo source GLB and rigged GLB (`proof/texture-identity.json`).
Fixed renderer `render_pbr_correct.py`: per-pixel barycentric UV, bilinear,
sRGB→linear basecolor, ORM roughness/metallic, tangent-space NormalGL,
GGX specular + studio env, ACES, sRGB encode. Side-by-side proof
`proof/rin-tripo-texture-fix-side-by-side.png`: 1 untouched source,
2 ours (mean |diff| 1.38/255 on body pixels, mouth parts only),
3 mouth open + ooze, 4 old V-flip broken render for diagnosis.
Gray mottling visible in both 1 and 2 is in the source texture/normal itself.
Black ooze upgraded to liquid-library `blackOoze` industry preset
(density 1400, viscosity 8, surface tension 0.9, roughness 0.08, IOR 1.45):
PBF-lite drip sim → metaball smooth-min SDF strands + terminal droplets,
Fresnel + GGX highlight, subsurface hint. GLB goo material upgraded with
KHR_materials_clearcoat + KHR_materials_specular (JSON chunk only; binary
chunk byte-identical, body untouched). Software PBR render, not in-engine;
GPU WebGPU PBF kernel + in-engine capture still owed per liquid-library doc.

— Muse Cape
