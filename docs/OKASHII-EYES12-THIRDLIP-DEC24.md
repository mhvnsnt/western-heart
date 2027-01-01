# Okashii eyes12: circled third-lip part removed, side aperture cavity (Dec 24, 2026) — Muse Fringe
Owner circled screenshot before bake: bottom-lip/third-lip pink shelf circled at rest/AA/OH/side, side aperture not full cut, part remove. Bake paused until this fix.

## Diagnosis (hide-part proof)
- Shelf persisted hiding GNM_LIP_ROLL, then +GNM_TONGUE, then +GNM_MOUTH_SOCK/GUMS_LOWER/TEETH_LOWER => circled shelf is inner lower-lip SKIN surface: front z69.8, 13mm in front of lower teeth (z56.7), jaw weight mean 0.53-0.66 in band y1518-1527, so jaw opening stretched it as a diagonal pink flap/shelf above the real lower lip = third lip. Side view same flap filled aperture.
- Lower lip-roll strip (595 tris below painted line y1527.09, front z69.6) added rest pink strip between teeth and lower lip.
- Tongue tip z53.9/top y1518.7 filled lower opening behind shelf.
- Corner spanning skin tris (9, |x|27-38) tested removal: exposed lit backfaces/tan patches + corner holes, REVERTED. Corner stays anchored skin; side aperture now reads full cut via shelf weight fix (dark cavity wedge), no corner holes.

## Fix
- Removed lower GNM_LIP_ROLL: 595 tris below line deleted, 557 upper inner-roll tris kept.
- Inner shelf skin: tuck dz -3mm/dy -0.5mm feathered (134 verts, front z69.4->66.4) + Jaw weight repaint to full Jaw at center (58 verts changed, shelf jaw mean 0.664->0.897) so shelf drops with lower lip instead of stretching. Rest pose unchanged by weights.
- Tongue recess dz -4mm (tip 53.9->49.9), dy -1mm (top 1518.7->1517.7), behind lower teeth.
- Upper teeth/gums raise +1mm (teeth bottom 1524.1->1525.1) reducing rest sliver.
- Gates: eyes/lids/sockets/third, sock/palate/uvula/pharynx, lower teeth/gums POSITION identical vs eyes11; skin UV/normal, materials, animation/blink timing, images identical; lower roll gone, upper kept.
- UNUSED_DO_NOT_USE: eyes11 lower lip-roll strip + inner-shelf partial-Jaw weights + tongue seating z53.9.

## Proof
proof/okashii-eyes12-dec24/: strip (third/lower blink, mouth rest/MM/AA/OH/OO, side rest/AA/OH/OO, face), no-words blink+talk video, gates + build report. Eye-check: AA black cavity + upper teeth row + single lower lip, no pink shelf; side AA/OH dark wedge into cavity, no diagonal flap; rest pink strip gone, small teeth sliver remains honest.

## Honest defects
- Rest teeth sliver still visible extreme closeup (smaller).
- Mouth interior donor jagged extreme closeup; lower teeth mostly hidden behind lower lip in AA (natural, tongue recessed).
- In-engine check + owner verdict owed before bake lock on eyes12 hash.
Signed: Muse Fringe
