# Okashii eyes6 teeth/lip collision + single top lip, eyelids baked (Dec 24, 2026) — Muse Fringe
Owner Dec24 12:30 CST: top teeth still clipping through top lip; bake eyelids, eyelid colors and blink rates (all looking good now); two top lips when he talks/opens mouth, smooth/clean it; collision so teeth move the lip and never clip through.

## Root cause measured (eyes5 88a3682a, PR #2150)
- GNM_LIP_UPPER slab sat in front of his skin lip: median +0.98mm, p90 +4.66mm, max +6.41mm vs skin surface = second top lip over the real one, separating further in talk morphs (slab morphs differed from skin morphs).
- Slab bottom rim z~64.1mm sat behind teeth front z65.1mm: teeth poked through the rim sheet in AA/OH/OO/FV (35/36/26/17 teeth verts in front of lip surface at talk times).

## Fix
- Eyelids/colors/blink BAKED GOOD: EYE/SOCKET/LID L+R+3 all attributes, skin blink_L/R/3 morphs, animation (lower 2.0s together, third 4.0s delayed 0.45s) and materials array-identical to eyes5 (gates eyelids_all_identical=true). Untouched.
- Single top lip: slab conformed behind skin lip surface as inner roll — outer band skin_z-0.25mm, bottom rim rolls back to teeth_front+1.1mm contact, smoothed; lip vs skin median -0.46mm (was +0.98). Exact source texture/UV unchanged.
- Lip morphs resampled from skin morphs (AA/OH/OO/EE/MM/FV/smile/mouth_seal) so the roll moves with his actual lip, no separation, no double lip.
- Baked teeth collision: rest + every talk morph, lip verts in teeth footprint pushed forward to teeth_front+0.4-0.5mm (MM seal: 104 verts pushed, max 1.11mm — lip moved by teeth). Teeth/gums recessed 1.2mm, lowered 0.3mm, front z63.9mm, bottom y1526.3mm: tips show below lip in talk, never through it.
- Gates: teeth penetration 0 lip verts behind teeth front in rest + all 8 morphs full weight.
- UNUSED_DO_NOT_USE: PR #2150 eyes5 mouth lip slab/teeth seating (eyelids/blink from eyes5 kept, baked).

## Honest defects
- Mouth interior low-poly tongue/lower-teeth points jagged in extreme closeup AA (pre-existing, not rebuilt).
- Upper teeth mostly hidden behind roll in AA, tips show FV/OO; lip texture seam faintly visible extreme closeup.
- Closed third crease thin dark slit extreme closeup (unchanged, eyelids baked per owner).
- In-engine check + owner verdict owed.
Signed: Muse Fringe
