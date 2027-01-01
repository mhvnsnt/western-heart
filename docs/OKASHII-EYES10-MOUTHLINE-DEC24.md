# Okashii eyes10 mouthline: aperture moved down onto computed source mouth line (Dec 24, 2026) — Muse Fringe
Owner Dec 24 14:48 CST: mouth aperture should move down a few units; mouth line is not fully across the actual mouth line, making three lips because an extra mouth aperture was put in; use computing to measure where his mouth line should be, move mouth aperture down right there on rig, texture and model so it fits exactly where lips/mouth are supposed to be from the source; don't redo everything from scratch.

## Computed measurement (owner diagnosis confirmed)
- Source painted mouth line, measured from the model itself: uncut source skin (okashii-fixed.glb) front mouth rasterized at 0.1mm, basecolor sampled per pixel, darkest/reddest line per x column. Painted line y = 1527.09mm center (per-x 1526.7 center, 1527.5 at x=+-8..10mm, 1527.0 corners; even-quadratic fit resid max 0.38mm).
- Current aperture (eyes9 lip-roll upper line 1530.9 / lower line 1527.0, center 1528.95mm): aperture center sat +1.86mm above the painted line at center, +2.04mm at x=+-9, +2.37mm at x=+-15, +2.60mm at corners. The painted dark mouth line sat at the aperture's BOTTOM edge, so skin above the hole + hole/teeth + painted line/pink roll band + bright lower lip read as three lips.
- After fix: aperture center = painted line, offset 0.00mm (upper lip line 1529.04, lower lip line 1525.14, center 1527.09).

## Fix (minimal move on eyes9, not scratch; exact source texture)
- dy(x) = painted(x) - aperture_center(x): -1.86mm center, -2.04mm x=+-9, -2.37mm x=+-15, -2.60mm x=+-18, -2.70mm corners.
- Skin aperture boundary band moved by dy(x), feathered 7mm from the 25 welded boundary verts (71 skin verts moved >0.1mm, max 2.70mm); UVs compensated with per-island local Jacobian so source paint stays spatial (painted upper-lip band now shows above the hole, lower-lip highlight below it, no extra painted line). Skin normals recomputed in mouth band only.
- Lip roll moved dy(x) with UV compensation (exact source texels). Teeth/gums/tongue/sock/palate/uvula/pharynx moved same dy(x): seating and cavity preserved exactly (lip front z70.2, upper teeth front z61.9, sock front z39.3/back z-6.9, cavity depth lip-to-sock 30.94mm, unchanged).
- Jaw weights repainted sensing the new painted line (453 verts): upper lip 100% Head, Jaw weight 0 above line+0.8mm; Jaw only below the line, smoothstep to full at line-7mm.
- Untouched/gated identical vs eyes9: bottom eyes/lids/sockets, third eye/lid (dome, UV, normal morph), all skin + roll morphs, materials, images, animation (blink timing lower 2.0s together / third 4.0s delayed 0.45s), skin attrs outside mouth band (headfix preserved).
- Teeth-lip penetration sensed against posed skin surface over the full shipped animation timeline (morphs + jaw bone): 0.0mm eyes10 (0.0mm eyes9, no regression). Talk stretch p99 AA 1.19 / OH 1.26 / OO 1.15.
- UNUSED_DO_NOT_USE: eyes9 mouth aperture placement (center +1.86mm above source painted mouth line, painted line at aperture bottom edge = three-lip read).

## Proof
- proof/okashii-eyes10-dec24/: before_after_mouth (eyes9 vs eyes10 rest/AA/OH/OO/side rest/side AA), closeup_after + strip_after (third rest/half/closed, lower blink, mouth, side, face), no-words blink+talk video (8s 640x640 24fps) + contact frames, gates + build report with per-x measurement.

## Honest defects
- Rest mouth still slightly parted: teeth sliver + thin lower-roll pink strip visible in extreme closeup (thinner than eyes9, not gone); owner eye decides if rest separation should also close.
- Mouth interior donor low-poly jagged in extreme closeup; side AA tongue/lower-lip pink mass protrudes (pre-existing).
- jaw_open morph (weight 0 in shipped animation; jaw bone opens) would sense 3.94mm upper-teeth overlap if driven at weight 1 alone — pre-existing, unused in animation, named not hidden.
- In-engine check + owner verdict owed.
Signed: Muse Fringe
