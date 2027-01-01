# Okashii eyes5 original forehead eyelid line + mouth clean (Dec 24, 2026) — Muse Fringe
Owner Dec24 11:52 CST: top eyelid must come from the eyelid line on his actual forehead, that line must move, not a new disconnected procedural eyelid; bake bottom two eyes perfected; show mouth aperture/lips topology/teeth fixed. 11:53: top eye maybe 3 shades darker, fix first, show before darker. Mouth: lips/teeth clipping, collision/self-collision clean talk.

## Root cause measured (eyes4 62918427, PR #2148)
- Skin blink_3 morph moved max 3.87mm; procedural GNM_LID_3 (20.8mm band lying on forehead) translated 16.5mm over the eye. Closed read as disconnected oval patch with original painted eyelid line static around it.
- Mouth: upper teeth bottom y1525.5 below lip bottom y1527.2 (canine peek at rest), teeth z-front 66.7mm clipping lip slab, lower teeth fang points, flat red low-poly tongue/sock jagged in talk poses.

## Fix
- Original forehead skin is the lid: skin blink_3 morph rewritten, verts at original eyelid line (center y1651.0) travel down 16.5mm to y1634.5 and forward 7.5mm over globe, feathered to brow anchor/sides. Painted line moves with skin. Skin rest position byte-identical.
- GNM_LID_3 compressed from 20.8mm forehead band to 9.37mm crease band anchored at original line, backing filler only behind moving skin; closed z sampled from globe at closed xy.
- Bottom two eyes PERFECTED BAKED: EYE/SOCKET/LID L+R all attributes + skin blink_L/R array-identical (gates.json bottom_all_identical=true). Do not touch.
- Mouth clean talk: upper teeth/gums raised 0.6mm, recessed 1.2mm, x0.94, smoothed; lower teeth x0.82, down 2.6mm, back 3.2mm, smoothed x12 (fangs gone); tongue x0.90 recessed, top silhouette flattened, darkened; mouth sock x0.92 recessed 4mm smoothed darkened; upper-lip slab edges tucked 2.2mm into skin, center volume kept.
- Top eye darkness NOT changed (show before darker, owner verdict next).
- UNUSED_DO_NOT_USE: PR #2148 eyes4 62918427 third-eye procedural lid + mouth seating. Timing unchanged lower 2.0s / third 4.0s delay 0.45s. Materials/animation identical.

## Honest defects
- Closed third crease thin dark slit in extreme closeup; half-blink skin edge coarse triangles.
- Mouth interior low-poly tongue/sock still jagged in extreme closeup (darkened/recessed/flattened, not rebuilt); upper teeth tips only in AA, recessed clear of lip no clipping.
- In-engine check + owner verdict owed. Top-eye 3-shades-darker decision owed after this proof.
Signed: Muse Fringe
