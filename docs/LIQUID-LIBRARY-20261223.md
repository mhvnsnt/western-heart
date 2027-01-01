# Liquid / material shader library — industry standard bases
— Muse Cape

## Standard stack (what AAA/film actually use)
| Layer | Industry standard | Free/open route for WH |
|---|---|---|
| Hero offline sim | Houdini FLIP (SideFX), RealFlow | Blender Mantaflow + FLIP Fluids addon (free/GPL bake only), Houdini Apprentice/Indie |
| Bake to game | flipbook 8x8, Vertex Animation Textures (VAT), Alembic | same, play in three.js vertex shader |
| Realtime particles | Unreal Niagara Fluids (GPU FLIP), Unity VFX Graph | three.js WebGPU compute PBF (dgreenheck threejs-particle-fluids, three-blocks PBF), WebGL2 fallback |
| Solver math | FLIP/APIC (Zhu & Bridson), SPH, Position Based Fluids (Macklin & Muller 2013), XPBD | implemented reference in `game/js/liquid-library.js` |
| Surface render | screen-space fluid rendering (van der Laan 2009, Green 2010): depth, bilateral blur, normal, thickness, refraction/Fresnel | GLSL in library |
| Ooze/slime hero drips | metaball / smooth-min SDF raymarch, marching cubes | GLSL in library |
| Water surface | Gerstner waves -> FFT ocean (Tessendorf 2001), depth foam | preset + shader path |
| Materials | Principled BSDF / PBR: roughness, IOR, transmission, subsurface | presets carry physical values |
| Textures | Poly Haven / ambientCG CC0 PBR, Substance (commercial) | CC0 ship-safe |

## Wired now
- `game/js/liquid-library.js`: 8 physical presets (black ooze, blood, water, slime, oil, lava, venom, ink) with density/viscosity/surface tension/IOR/transmission/subsurface; PBF-lite CPU reference sim (density constraint, XSPH viscosity, cohesion via stretch), SSFR composite + metaball raymarch GLSL, `rinOozeEmitter`.
- Test `test/liquid-library.test.mjs` PASS (presets, finite step, floor, shaders).

## Honest denominators
- Presets 8/8, CPU reference sim 1/1, shaders 2/2 (SSFR composite, metaball).
- GPU WebGPU PBF kernel 0/1 (next: port kernel, three-blocks/dgreenheck pattern), in-engine Rin ooze capture 0/1, Houdini/Blender baked flipbook/VAT assets 0, CC0 texture set pull 0.
- Commercial/closed (Houdini FX, RealFlow, Substance, Niagara) = reference/bake tools only, nothing copied into repo; shipped code is clean-room from published papers.
