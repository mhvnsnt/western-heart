# Okashii eyes8: lip skin-weights + teeth sensing + third eyelid dome (Dec 24, 2026) — Muse Fringe
Owner Dec24 13:34 CST screenshots: two top lips, teeth clipping lip, skin/bone weights at aperture; sensing the lip, not recoloring teeth. Then: middle top eyelid cleanly over eyeball like bottom, no clipping out.

## Root causes measured
- Upper-lip skin verts carried Jaw weight: y1530 band mean 0.81/max 0.97, y1535 mean 0.26. Jaw opening dragged the upper lip down = stretch triangles + double-lip read. Yes, skin weighting was wrong.
- Lip-roll outer seam rows sat +0.06mm proud ON the skin = visible second-lip band in owner screenshots.
- Teeth at rest already behind skin surface (sensed z(x,y), 0 clamped); clip read came from lip being dragged over/around them by Jaw weights + roll band gap.
- Third lid was a flat crease band + skin wrinkle morph: closed = slit, eyeball edges clipping out, unlike bottom dome lids.

## Fix (industry method, sensing actual surfaces)
- Mouth weights repainted sensing mouth line: upper lip 100% Head (jaw max 0.97 -> 0.0 guaranteed above line), Jaw only below line with smoothstep falloff to full at line-7mm, band-edge fade, spatial smoothing. 558 verts changed.
- Lip-roll outer rows tucked 2.8mm BEHIND skin (upper +1.6mm up under skin, lower mirrored): no double surface, no gap.
- Teeth/gums sensed against skin surface z(x,y): clamp rule baked in build (3mm behind skin outside aperture, 1.5mm inside); measured already compliant at rest, now lip no longer drags across them in talk poses. No recolor.
- Third eyelid dome: lid verts correspond 1:1 to eyeball disc; blink_3 morph rebuilt as smooth dome shell over whole eyeball (disc expanded 1.05/1.10, forehead surface +1.0mm, always in front of eyeball +0.8mm), rest band unchanged, timing unchanged (third 4.0s delayed vs lower 2.0s). Skin blink_3 softened to 35% so original line still moves subtly without wrinkling/clipping through lid.
- Bottom eyelids/colors/blink untouched baked perfected.

## Honest defects
- Closed third lid patch reads lighter than surrounding forehead in extreme closeup (texture stretch from band, exact source texture kept; UV remap attempt sampled atlas seam and was reverted).
- Mouth interior donor low-poly jagged extreme closeup remains; rest teeth sliver visible (mouth slightly parted at rest).
- In-engine check + owner verdict owed.
Signed: Muse Fringe
