# Okashii eyes9: third eyelid clean blink restored on fitted dome + mouth video (Dec 24, 2026) — Muse Fringe
Owner verdict on eyes8 (PR #2153, 3e3c037e): eyelid blink / how it closed / color / texturing was cleaner before; keep new shape and fitted way, restore blink-close color/texture quality; mouth must be seen on video. Add: side mouth aperture must be actual hole/cavity with sock, teeth seated, no clip, real opening depth from side.

## Root causes measured
- Eyes8 dome albedo already matched forehead ring (187.6,129.4,95.2 vs ring 190.3,135.9,104.3) and UV density/orientation already matched skin, but closed dome shaded with rest-band normals (mean 25.8deg, p90 58deg off true closed-dome normals) and normal-map mottling at old UV anchor (G std 9.3 vs ring 3.9).
- Main patch cause: eyes8 softened skin blink_3 to 35%, exposing the fitted dome as a light oval. Eyes7 closed read clean because full-strength skin crease closed over it. Variant renders measured: skin 35% = light patch, 70% = partial patch, 100% = clean crease exactly like eyes7, dome fitted beneath, no eyeball clip-out.
- Mapping dome UV by closed xy onto skin UV was rejected measured: it samples the painted third eye in the atlas.

## Fix (exact source texture only, shape/fit untouched)
- Skin blink_3 restored to eyes7 full strength (max abs diff vs eyes7 delta 2.3e-7 mm).
- blink_3 NORMAL morph delta added: true smooth closed-dome normals (rest normals unchanged, half-blink interpolates).
- LID_3 UVs remapped with exact forehead-skin Jacobian (density/orientation of surrounding forehead island) anchored on clean forehead patch matching measured forehead albedo field: new lid color 191.0,130.0,95.6 vs target field mean 189.8,130.8,96.5; normal-map G std 9.3 -> 3.2.
- Kept eyes8 exactly: dome positions/fit, mouth weights (upper lip 100% Head), lip-roll tucked, teeth seating, bottom eyelids baked perfected, blink timing (lower 2.0s together / third 4.0s delayed 0.45s), materials, animation. Gates: bottom lids/eyes/sockets, all mouth parts, skin attrs + morphs except blink_3, lid3 position/delta/joints/weights, materials, animations array-identical to eyes8.
- Side cavity measured, not flat, no geometry change needed: lip front z70.2mm, upper teeth front z61.9mm seated behind lip line, mouth sock front z39.3mm / back z-6.9mm = 30.9mm cavity depth lip-to-sock. Side rest + side AA closeups in proof show teeth inside, dark cavity gap, tongue/lower lip below.
- UNUSED_DO_NOT_USE: eyes8 third-lid closed texture presentation (skin blink_3 35% + rest-band normals on closed dome + old UV anchor).

## Proof
- proof/okashii-eyes9-dec24/: before_after (eyes7 clean / eyes8 patch / eyes9 restored), closeup (third rest/half/closed, mouth AA/OH/OO, side mouth rest/AA), strip_after, mouth-blink video (8s, 640x640, 24fps, no words: lower blink, third blink, mouth talking), video contact frames, gates + build report.

## Honest defects
- Closed third crease still shows a thin lid sliver line in extreme closeup (same read as eyes7 clean close, not a patch).
- Mouth interior donor low-poly jagged in extreme closeup; side AA tongue/lower-lip pink mass protrudes; rest teeth sliver visible (mouth slightly parted at rest).
- In-engine check + owner verdict owed.
Signed: Muse Fringe
