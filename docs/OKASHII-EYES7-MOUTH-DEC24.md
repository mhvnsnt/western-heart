# Okashii eyes7 mouth rebuild: teeth clip + aperture triangles (Dec 24, 2026) — Muse Fringe
Owner Dec24 12:49 CST: teeth still clipping through top lip; top lip stretches down with triangles at the aperture line when mouth opens; fix both industry standard, no shortcuts.

## Root causes measured (eyes6 80c57220, PR #2151)
- Aperture was centroid triangle-deletion (ellipse x±20mm/y±1.6mm): 25 welded boundary verts, y1526.5–1531.8 sawtooth, no lip loop / inner roll topology.
- Talk morphs were amplified transferred fields (AA upper lip +5.06mm max) over sparse Tripo triangles: mouth edge stretch AA p99 1.36/max 1.90, OH p99 1.61/max 2.07. Duplicate seam verts carried different deltas.
- Teeth donor crowns only ~5mm tall at lip surface (front z63.9 vs lip line z70), arch off-center, tongue front in front of lower teeth: white specks through the slit, not a teeth row.
- Prior penetration gate measured only z-front footprint, not visual clip through the aperture.

## Fix (industry method)
- Lip-loop retopo: aperture boundary verts snapped onto smooth measured lip lines (max snap 2.74mm, feathered into lip surface); boundary morph deltas smoothed along upper/lower chains.
- Corrective morphs: weld-unified deltas, Laplacian-smoothed fields, PBD edge-stretch limiting in mouth band, AA/OH upper-lip lift capped (jaw opens, upper lip translates). AA stretch p99 1.36→1.20, max 1.90→1.32; OH p99 1.61→1.26.
- GNM_LIP_UPPER slab removed, replaced by GNM_LIP_ROLL: upper+lower lip-loop strip (vermilion/line/inner edge), exact source texture via continuous face-island UV fit (no atlas-interpolation stripe), skin-interpolated normals, all 19 skin morphs + skin weight channel so roll moves exactly with skin, lower roll Jaw-weighted.
- Teeth arch reseated: recentered, width fit to mouth, front incisors flattened/widened per tooth, front z61.9 (8.3mm clearance behind lip line), tips y1526.2 below lip line; lower teeth recessed, tongue/sock darkened and recessed behind teeth.
- Eyelids/colors/blink BAKED GOOD: EYE/SOCKET/LID L+R+3, skin blink_L/R/3, materials array-identical (gates eyelids_all_identical=true). Timing lower 2.0s / third 4.0s delay 0.45s unchanged.
- UNUSED_DO_NOT_USE: PR #2151 eyes6 mouth slab/teeth seating (eyelids/blink kept baked).

## Honest defects
- AA/OH extreme closeup: one front incisor still reads as a white blob above the dark aperture (roll/skin separation residual). Rest/MM/OO/FV teeth row clean, no clip through lip surface.
- Lower inner-lip/gum strip visible as pink band in extreme closeup; interior donor topology low-poly jagged in extreme closeup, darkened/recessed not rebuilt.
- Closed third crease thin dark slit extreme closeup (eyelids baked, unchanged).
- In-engine check + owner verdict owed.
Signed: Muse Fringe
