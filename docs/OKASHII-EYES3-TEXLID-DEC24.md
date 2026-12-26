# Okashii exact source-texture lids/lip + mouth interior seat (Dec 24, 2026) — Muse Fringe
Owner Dec24 verdict on eyes2: eyelids hand-tooled procedural over his old eyelids/skin; exact skin/texture underneath onto the top lids, not per-vertex color. Adds: top-lip deformation quality mouth-open industry standard; third/middle lid exact source skin; teeth/tongue/cavity seated attached moving with talk/jaw (upper skull, lower/tongue jaw), proof mouth-open closeups.

## Lids + lip: exact source texture
- GNM_LID_L/R, GNM_LID_3, GNM_LIP_UPPER: NO COLOR_0, NO vertex tint. Each vertex projected to closest point on ORIGINAL headfix surface triangles (barycentric), assigned source mesh UVs at that point, material = clone of source skin material with identical baseColor (tex0) / normal (tex1) / metallicRoughness (tex2) maps (+doubleSided for patch rim). Lid texture is literally the skin underneath continuing across; rim texel delta vs adjacent source skin mean 6.9 (L) / 7.2 (R) / 13.1 (third) / 16.7 (lip) RGB.
- Painted-eye correction, honest: source texture under face lids is a painted open eye (iris/sclera/lash), not skin. Verts projecting onto painted eye / mouth-cavity paint / hair (L 84%, R 88%, lip 28%, third 0%) have UV relocated to nearest exact source skin texel outside the paint footprint in the same texture island — still literal source pixels, no tint. Third lid is 100% literal projection (forehead skin, median RGB 193,133,97). Face lid medians L 169,119,93 / R 112,75,64: right side darker is the source texture's own baked-lighting asymmetry, continuous with adjacent right skin (ring median 105-135).
- UV seam split (lip 59 dup verts, lid R 14): no triangle interpolates across atlas (max tri UV span 0.013, 0 tris >0.02). Nonmanifold edges 0 on all four parts.
- Seat/blink/timing/third-eye fill/lip rest volume/headfix weights UNCHANGED: rest positions + blink morphs byte-identical to eyes2 (0.0mm), animation channels identical (lower 2.0s together, third 4.0s delay 0.45s), skin pos/weights identical.

## Mouth interior + lip deformation
- Interior was seated ~40-50mm too deep (teeth invisible). Reseated behind lips: upper teeth/gums Head bone (front z0.067, bottom y1.5255), lower teeth/gums + tongue + mouth sock Jaw bone, palate/uvula/pharynx Head. Mouth sock winding flipped (was inside-out), cavity color warmed from near-black void. AA/OH/OO closeups show upper teeth row, lower teeth, tongue, cavity; rest shows only canine tips + teeth line.
- Lip morphs rebuilt volume-roll: bottom tucks back as it lifts, mid-lip rolls out, top compresses, corner pull; edge stretch p99 AA 1.25 / OH 1.20 / OO 1.22, max 1.32. Rest volume unchanged.
- UNUSED_DO_NOT_USE: PR #2145 eyes2 model ada55b96 per-vertex-color lids/lip + deep interior seat. New model locked by sha256 in gates.json/LOCK.

## Honest defects
- Face-lid interior is nearest exact skin, not literal underneath texel (underneath is painted iris); rim is literal.
- Right lid darker (source asymmetry). Lower-lid rim slight jagged. Third lid oval edge + stark sclera in extreme closeup.
- Lip patch slab edge visible extreme closeup; AA main-skin aperture jagged points; upper canine tips peek at rest; teeth gaps show cavity in AA.
- In-engine check + owner verdict owed.
Signed: Muse Fringe
