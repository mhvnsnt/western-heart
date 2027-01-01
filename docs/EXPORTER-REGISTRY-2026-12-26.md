# Western Heart Exporter Registry — 2026-12-26

Owner rule: **stop the broken exporter. Mark everything making stuff broken
`UNUSED_DO_NOT_USE`, industry-standard fixed versions instead.**
Correction, same day: **the broken EXPORTER is UNUSED — arenas are NOT
unused. Fix the arenas with the new industry-standard fixed exporter.**
No arena, stage, or model is marked UNUSED because its exporter was broken.
Machine-readable copy: `tools/exporter-gate/exporter_registry.json`.
Gate: `tools/exporter-gate/check_exporters.py` (fails if a banned exporter
is referenced, invoked, unmarked, or its generator string is in a shipped
GLB; also flags the unlit arena-material override pattern in stages.js).
Signed: Muse Fringe.

## Why the arenas looked broken (root causes, audited on main c08867e)

1. **Color space (the beige/flat look).** glTF `COLOR_0` is linear. The
   No Mercy exporter shipped raw sRGB `.vc` bytes into that linear slot
   (partial code fix Dec 25, still hand-rolled); the No Mercy parts
   converter still does it (`/63` straight into Blender FLOAT_COLOR).
   Display values in a linear slot wash out under the sRGB output transform.
2. **Unlit override in the builder.** `game/js/stages.js` replaces arena
   materials with `MeshBasicMaterial` (UR atlas path, T3 dream shell,
   No Mercy fallback) and multiplies vertex bakes by `panoTint`. That
   discards exported normals/PBR — flat, broken-looking arenas even when
   the geometry is real. Sprite/crowd/glow basic materials are fine.
3. **Atlas mip bleed.** T3 atlas shelf-packs cells edge-to-edge (zero
   gutter, non-POT height); UR atlas uses a 2px gutter with no extrusion.
   At mip 2+ neighboring cells bleed into each other.
4. **Truncated color expansion.** PSX 15-bit via `<<3` caps at 248 and
   darkens everything; correct is `(c<<3)|(c>>2)`.
5. **Hand-rolled GLB writers everywhere** (lab, No Mercy, reskin, per-lane
   write_glb.py copies): no validation, non-spec fields
   (`vertexColor: true` in a material), no color contract. Each lane
   re-inventing the writer is how the breakage regenerates.
6. **Exported-away data.** Mishima Dojo exports with normals/UVs/textures
   OFF by construction — untextured is not a phone optimization, it is
   missing data. Re-export it whole.

## UNUSED_DO_NOT_USE (exporter code only — arenas/models stay)

| Exporter | Defect |
|---|---|
| `docs/arenas/t3-texture-pipeline/build_t3_atlas.UNUSED_DO_NOT_USE.py` (+ drafts copy) | BROKEN pre-fix exporter: VRAM halfword/texel unit mix jumbled every atlas cell, alpha never written, `<<3` truncation. Superseded Dec 26 by fixed `build_t3_atlas.py` beside it (approved, hash-locked). Arenas NOT unused. |
| `tools/stage-arena-pull/convert_nomercy.py` | Hand-rolled GLB, raw-sRGB COLOR_0 history, non-spec material field, no validation. |
| `tools/ur-stage-textures/build_ur_atlas.py` | 2px gutter, no extrusion, alpha double+clamp, fract-cell shader hack. |
| `lab/tools/gltf_write.py`, `lab/tools/t3_to_gltf.py` | Hand-rolled GLB writer, no color/validation contract. Lab only. |
| `tools/stage-arena-pull/convert_mishima_dojo.py` | Normals/UVs/textures exported OFF, hardcoded output path. |
| `customization/tools/convert_no_mercy_parts.py` | COLOR_0 display values into linear slot, unfixed. |
| `tools/stage-arena-pull/reskin_stage.py` | Hand-rolled GLB rewrite, sRGB tints multiplied into linear COLOR_0. |
| `tools/okashii-*/write_glb.py`, `lash_write_glb7.py` | Per-lane GLB writers. One exporter only. |
| `game/js/stages.js` panoTint multiply on vertexColors | Builder pattern: tint multiply double-darkens an authored bake. Baseline 2 locked Dec 26 (No Mercy OBJ + UR lit fallbacks); gate fails if it grows. Unlit presentation of an authored PSX/N64 bake (T3, No Mercy) is the correct modulation model, not banned. |

Each banned file gets an `UNUSED_DO_NOT_USE` header + runtime guard
(`UNUSED-MARKERS.patch`); the gate fails if the marker is missing or
anything still calls them. Files are marked, not deleted (lock-fix-unused).

## Landed Dec 26 2026 (Muse Fringe)

T3 15 arenas re-baked with the fixed exporter and landed: VRAM halfwords
verbatim, per-mode sampling, PSX 0x0000 -> alpha 0, `(c<<3)|(c>>2)`,
missing_clut=0 all 15, panorama OBJs byte-identical, in-engine capture
15/15 errorCount=0. Hash lock (exporter + 15 atlases) in
`tools/exporter-gate/exporter_registry.json` `t3_lock_2026_12_26`;
proof labeled sheet only in `docs/proof/t3-arenas-dec26/`.
Remainder: interim real-PBR floor (neutral tint, platform disc hidden);
per-stage T3 floor TIM extraction is the named follow-up.
11 No Mercy GLBs carry the banned convert_nomercy generator string:
baseline-locked in the registry, arenas stay, re-export via wh_export
is the named lane; gate fails on any new banned-generator GLB.

## Approved fixed exporter (pinned, current Dec 26 2026)

| Tool | Version | Job |
|---|---|---|
| `docs/arenas/t3-texture-pipeline/build_t3_atlas.py` (FIXED) | Dec 26 2026, hash-locked | T3 panorama atlases: halfword VRAM, per-mode sampling, alpha cutout, bit-replication color. |
| Blender glTF 2.0 exporter | Blender 5.3.0 (5.2 LTS manual) | Authoring export: normals, tangents, UVs, linear vertex colors, PBR. |
| glTF-Transform CLI | 4.5.1 (Node ≥20) | Prune/dedup/weld, meshopt, KTX2 etc1s/uastc, inspect, validate. Arenas: `--flatten false --join-named false`. |
| gltfpack / meshoptimizer | 1.3 | `-cc -kn` pack, `-tc` KTX2. Ship `EXT_meshopt_compression`; `KHR_meshopt_compression` is still RC. |
| KTX-Software | 4.4.2 stable (5.0.0-rc2 = pre-release, don't pin) | `ktx create` (toktx legacy, removed in 5.0). ETC1S sRGB color, UASTC linear data. |
| Basis Universal | v2.5 upstream (KTX bundles basisu 1.6) | Only via KTX2/`KHR_texture_basisu` (ETC1S + UASTC LDR). No XUASTC/HDR in GLB. |
| Khronos glTF Validator | current | Zero errors before any arena/model GLB lands. |
| `tools/wh-export/wh_export.py` | this patch | WH wrapper: correct color conversion + mip-safe atlas, delegates GLB writing/optimization/validation to the pinned tools, fails loud if one is missing. |

## Arena fix plan (arenas stay, re-exported — in this order)

1. **No Mercy (17 GLBs):** re-export from teardown OBJ+.vc through
   wh_export color conversion → glTF-Transform optimize/validate; builder
   uses exported material, no unlit override, no tint multiply.
2. **T3 panoramas (15):** keep TIM/TMD decode, rebuild atlases with
   wh_export atlas (≥8px extruded gutter, POT, `(c<<3)|(c>>2)`), ship
   GLB (not OBJ v-line colors) with sRGB atlas texture.
3. **Urban Reign (6):** rebuild atlases same way; drop fract-cell shader
   by baking atlas UVs at export; lit exported material.
4. **Mishima Dojo:** re-export from .blend with normals+UVs+textures on.
5. **No Mercy CAW parts + reskins:** re-run through wh_export conversion
   (sRGB→linear COLOR_0, linear tints).
6. Every re-export: validator zero errors + in-engine capture before it
   replaces the shipped file; replaced file marked UNUSED in filename.

## Color/atlas rules (gate-enforced where mechanical)

- `COLOR_0`/`baseColorFactor` linear; console display RGB converted
  sRGB→linear first. Color textures sRGB; normal/rough/metal linear.
- PSX 15-bit: `(c<<3)|(c>>2)`. Atlas gutter ≥8px extruded, POT, full mips,
  half-texel UV inset.
- Vertex bake is authored lighting: don't re-light it beige, don't flatten
  it unlit; fix rig/exposure if it double-darkens.
