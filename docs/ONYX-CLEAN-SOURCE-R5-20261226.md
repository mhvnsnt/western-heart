# Onyx clean like the source, no quality drop R5 — 2026-12-26

Owner verdict on R4 guard proof: "looking clean like the source man you're
fucking it up. You're dropping the quality."

## He was right about the picture. The model was not degraded — the proof was.
- R2/R3/R4 verdict proof used a software renderer that sampled **one texel per
  triangle** and flat-filled the whole triangle (560×720, flat shading). That
  destroyed the 1024×1024 texture detail and smooth normals in every picture
  shown, making a clean source model look faceted/torn/shredded.
- Audit source (main model, meshopt-decompressed only) vs R4 GLB on PR #2197:
  - POSITION / NORMAL / TEXCOORD_0 numeric max abs diff: **0.0 / 0.0 / 0.0**
  - Indices identical; all 3 texture images byte-identical (1024×1024,
    baseColor + normal + metallicRoughness)
  - 12,567 verts / 18,000 tris / 58 joints both sides; decimation 0, resample 0
  - Only changes vs source: skin weights/joints (R1–R4 fixes) +
    material `doubleSided: true`

## Fix
- New verdict proof renderer: per-pixel barycentric UV interpolation, bilinear
  texture sampling, smooth vertex-normal diffuse, z-buffer, 2× supersampling,
  760×980. Same poses as before (bind / guard / elbow).
- **Proof law:** one-texel-per-triangle flat-fill proof is banned for Onyx
  verdicts. Verdict proof = per-pixel textured render, Blender, or in-engine.
- Proof: `docs/proof/onyx-clean-source-r5/` — source bind vs R4 guard sheet,
  R4 bind/guard/elbow clean renders.
- Gate: `game/tests/onyx-clean-source-r5.test.mjs` FAILS on geometry/texture
  drift, GLB hash change, or missing clean proof.

## Honest limits
- Clean render is a per-pixel software rasterizer: no normal-map/roughness
  PBR, not in-engine. Dynamic-clean stays 19/83, claimed 0 new.
- Source mesh is a 218-island patch shell; raised-arm guard still shows gaps
  between clothing layers at torso/bag in the clean render — that is source
  topology, named not hidden. Owner eye verdict + in-engine capture owed.
- Old cards remain exact alternates (PR #2194); head tilt kept exact.

— Muse Cape
