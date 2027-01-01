# Okashii eyes11 inner mouth: weights/sock/flap/dentition cleanup, side cavity hole (Dec 24, 2026) — Muse Fringe
Owner Dec 24 16:52 CST on eyes10: "that's way better. now clean it up where when he opens his mouth inside has skin weighting and bone weighting issues where part of inside of mouth and lips stretching down when he talks and covering his teeth, fix industry standard clean it up, after fix show me. Almost ready for everything baked into his model."
Follow-up: side mouth does not read as actual hole/aperture opening/cavity/sock, fix actual geometry/depth/separation, side closeup rest/AA/OH showing real aperture into cavity, teeth/tongue/sock seated.

## Diagnosis (measured on eyes10 b3f9028f, hide-part proof)
- GNM_MOUTH_SOCK was 100% Jaw on all 406 verts including roof/front rim (y to 1543.6): jaw 10deg AA dropped upper sock front mean -5.41mm, front z 39.3->27.5; OH -6.28mm. Cavity roof collapsed down into the opening covering teeth. Rigid sock stretch 1.00, wrong bone.
- Aperture flap: only 4 skin tris span the aperture (verts above painted line+1mm and below line-1mm, |x|<22, z>50), ALL on +x side, 21.6mm2, front plane z66.7-69 closing the right aperture; left side already open hole. Jaw-open they stretched as one rigid pink triangle across the opening covering side teeth (hide-part renders: triangle = skin; hide skin = clean teeth/sock/roll; hide roll/tongue/gums = triangle remains).
- Lower lip roll jaw weight constant across x (rows4-7 .80/.75/.70/.60): commissure corner dropped with center, corner opening AA 8.48mm / OH 10.53mm instead of tapering to an anchored corner; cheek skin jaw up to .98 at |x|15-30 in lip band dragged inner cheek down. Side view read as stretched flap, not recessed dark cavity wedge.
- Lower dentition mis-seated: lower teeth front z50.7 (11.2mm behind upper teeth z61.9), lower gums front z56.0 = 5.3mm IN FRONT of lower teeth, tongue tip z49.9, lower lip inner z65.2. Side opening filled by gum/roll shelf in front of recessed teeth/tongue, no hole depth.
- OO morph dragged upper roll dy -2.08mm / dz -0.67 (down+back covering teeth) instead of pucker forward; lower OO dy -2.87 + jaw6deg = 10.16mm opening, too open for OO.
- Proof-raster note: raster has no shadows/AO, interior vertex colors (sock 0.05,0.02,0.02) rendered bright pink. Proof tile bake now applies cavity AO 0.30 to interior donor parts (sock/tongue/gums/palate/uvula/pharynx) so proof cavity reads shadowed like engine. Proof-only, model colors unchanged. Before/after rendered with same proof lighting.

## Fix (GNM industry way, minimal on eyes10; aperture/eyes/blink untouched)
- Sock repaint upper Head / lower Jaw: smoothstep y1536->1518 (18mm falloff, neighbor-smoothed, cap so smoothing cannot drag upper down). Upper y>=1536 jaw 0, lower y<=1518 jaw 1, jaw mean 1.00->0.36. Roof/palate stay skull, floor drops with jaw, cheek wall stretches smoothly (AA stretch p99 1.43 / max 1.62, OH p99 1.53 / max 1.77). AA sock upper front dy -5.41 -> -0.23mm, front z 27.5 -> 37.3; OH dy -6.28 -> -0.27mm.
- Aperture cut completion: removed the 4 aperture-spanning skin tris (165610/165616/165617/165619, 21.6mm2). Skin tris 284743->284739, spanning tris 4->0, aperture symmetric, lip roll behind covers rest. Skin POSITION/NORMAL/UV identical.
- Commissure anchor: lower roll jaw taper by |x| (center .80/.75/.70/.60 kept, corner -> .20/.19/.18/.15); cheek skin anchor -70% in lip band only (|x|12-48 window, chin below band untouched, 332 verts, neighbor-smoothed, upper lip jaw 0 re-asserted). Corner opening AA 8.48->2.21mm, OH 10.53->2.73mm, OO 5.25->2.50mm; center opening unchanged AA 15.24 / OH 17.23mm.
- Lower dentition reseat (z only, y unchanged): lower teeth +6.0mm (front 50.7->56.7, 5.25mm behind upper), lower gums -1.0mm (front 56.0->55.0, 1.61mm behind lower teeth front, like upper gum behind upper teeth), tongue +4.0mm (tip 49.9->53.9, behind lower teeth). Upper teeth/gums/palate Head and lower teeth/gums/tongue Jaw were already correct, kept.
- OO corrective morph (skin+roll only): upper dy x0.35-0.40, pucker dz forward center-weighted (roll center upper dy -2.08->-0.73, dz -0.67->+1.53; lower dy -2.87->-0.87). OO opening center 10.16->9.69mm. All other morphs including blink identical.
- Gates 62/62 bool pass vs eyes10: bottom eyes/lids/sockets, third eye/socket/lid, all morphs except OO, materials, animations (blink lower 2.0s together / third 4.0s delay 0.45s), images, skin/roll/sock POSITION/NORMAL/UV identical, skin weights identical outside lip/cheek band, aperture center 1527.09 offset ~0.00mm, upper lip skin+roll jaw 0, sock upper Head locked, flap removed.
- UNUSED_DO_NOT_USE: eyes10 inner-mouth weights (sock 100% Jaw), eyes10 aperture flap tris, eyes10 lower dentition seating, eyes10 OO morph drag.

## Proof
- proof/okashii-eyes11-dec24/: before_after_mouth_side (eyes10 vs eyes11 rest/AA/OH/OO/side rest/side AA/side OH), closeup_after + strip_after (third rest/closed, lower blink, mouth rest/AA/OH/OO, side rest/AA/OH, face), no-words blink+talk video (8s 640x640 24fps) + contact frames, gates + build report.
- Eye-check zoomed: AA full upper teeth row visible, black cavity behind, no pink triangle; OH dark cavity, tongue seated low; OO smaller opening, teeth visible; side AA/OH teeth visible with dark wedge behind into cavity, corner anchored; rest unchanged single mouth line.

## Honest defects
- Rest mouth still slightly parted: teeth sliver + thin lower-roll pink strip in extreme closeup (pre-existing, owner eye decides).
- Side AA/OH lower lip/tongue pink mass still protrudes below upper lip (jaw 10-12deg talk pose, lower roll shelf); opening reads as hole/wedge now, not perfect profile.
- Mouth interior donor low-poly jagged in extreme closeup; lower inner shelf visible front AA/OH.
- Sock wall stretch p99 1.43 AA / 1.53 OH (cheek wall elongation, smooth, no rigid drop).
- jaw_open morph weight 0 in shipped animation (jaw bone opens), pre-existing named defect unchanged.
- In-engine check + owner verdict owed.

## Bake-ready assessment (almost ready to bake everything into his model)
Ready/locked: bottom eyes/lids/colors/blink, third eye/lid/blink timing, headfix, aperture on painted line, inner-mouth weights/sock/flap/dentition (this lane), clean default attire, molecule alternate default OFF.
Before bake: owner verdict on eyes11 video; in-engine check (select/talk/blink in actual game, finger channels moving, Feng Wei moves, no clip at game camera distance); rest teeth-sliver decision; side tongue/lower-lip profile verdict; then bake = lock hash, merge stacked PRs in order, verify in-engine roster select + match, molecule alternate still default OFF.
Signed: Muse Fringe
