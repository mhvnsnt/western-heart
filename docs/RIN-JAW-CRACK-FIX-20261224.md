# Rin jaw crack fix candidate + mouth/tongue colour lock — 2026-12-24

Owner: "almost perfect just one more thing and lock in the color of the
inside of his mouth and tongue that's perfect but look really closely right
across his jaw where his mouth is opening. It looks like a black crack or a
black fracture. And that's happening on both sides of his jaw. How can we
smooth that out and clean it up and get rid of it?" + industry-standard
commercial/retail tools, no hand-tool/shortcut, pull/wire reusable defect
tool anytime, lock + bake tool pipeline gate, no regress.

## Mouth/tongue colour LOCKED exact (owner-approved, do not change)
- Oral cavity / lining: baseColorFactor [0.003, 0.003, 0.005, 1], roughness 0.30
- Mouth sock: [0.004, 0.004, 0.006, 1], roughness 0.35
- Tongue: [0.07, 0.07, 0.08, 1], roughness 0.08, clearcoat 0.9/0.025, IOR 1.45
- Uvula: [0.03, 0.03, 0.035, 1], roughness 0.25, clearcoat 0.9/0.025
Baked into `roster/rin/source/rin-quality-manifest.json` v4
(`mouthTongueColourLock`) + `DEFECT_TOOL_LAW` in `game/js/quality-lock.js`;
`assertQuality` FAILS any deviation. Candidate GLB materials identical to
approved base — colour untouched by the fix.

## Root cause (measured, not guessed)
All three body prims (textured skin / black cavity / white cheek) share the
exact same POSITION/NORMAL/TANGENT/TEXCOORD_0/JOINTS_0/WEIGHTS_0 accessors
and morph targets — no geometric gap, no weight/morph mismatch between
prims. The crack is two stacked defects at the same jaw line:
1. Prim-boundary dark strip: 934 skin faces border the white-cheek prim;
   44.2% sample near-black basecolor (luminance p25 = 0.043), 60.2% dark
   in the lateral jaw zone (659 faces, both sides) — a 1-face black line
   following the classification boundary across the jaw.
2. Sharp jaw-weight step: max jaw-weight delta across one mesh edge in the
   lateral jaw band = 0.7098 (transition y 0.31→0.33), creasing under jaw
   rotation exactly where the mouth opens.
3. **Actual slit (proven by diagnostic prim-colour render + full-res
   render, not LOD): coincident UV-seam duplicate vertices with different
   jaw weights — 5,613 groups / 11,395 verts, jaw-weight spread max
   0.9843 — separate under jaw rotation, opening a black slit across the
   jaw both sides with the sealed mouth bag (0.176mm from skin) showing
   through. Hiding the bag left a grey slit; harmonizing coincident
   weights removed the crack entirely in zoom proof.**

## Fix (industry-standard tools only)
Reusable tool `tools/defect/prim-boundary-crack.py`, anytime any model:
- glTF 2.0 + EXT_meshopt_compression decode via meshoptimizer.
- Segmentation region-grow (material-ID cleanup standard): boundary faces
  with dark basecolor move skin→white-cheek prim, lateral-facing only
  (front teeth/gums protected), 2mm band from original region (crosses the
  strip, never follows it). Rin: 3,711 faces moved, cheek 9,831→13,542 tris.
- Laplacian smooth-weights (Maya/Blender standard): jaw↔head transfer
  smoothed 60 iters in lateral jaw band, Dirichlet outside (rigid mandible
  / skull / teeth untouched). Region 96,343 verts, changed 59,846;
  max edge delta 0.7098 → 0.0984, mean 0.00373 → 0.00285.
- Weld-weights coincident harmonization: full weight vector averaged per
  coincident-position group (spread 0.9843 → 0), normals/UVs stay split.
- Mouth-bag SDF inset: 81 verts to 5mm clearance inside head shell,
  material/colour untouched.
- Candidate GLB = approved base + appended index/weight bufferViews only;
  topology, textures, morphs, materials byte-identical otherwise.
- Audit mode exits 1 over gate; `DEFECT_TOOL_LAW` in quality-lock gate
  FAILS prim-boundary dark strip, sharp jaw-weight edge, hand-tooled
  defect fixes and mouth/tongue colour deviation. Locked + baked into
  pipeline, no regress.

## Candidate / verdict
Candidate pending owner verdict — approved base
`rin-approved-combined.glb` sha256 7c463ee8…b47b unchanged until owner
approves (approved-base lock). Proof: zoom head/body + establishing +
13.833s video (timing/camera lock unchanged), software per-pixel PBR
raster labelled not in-engine; in-engine capture owed.

— Muse Cape
