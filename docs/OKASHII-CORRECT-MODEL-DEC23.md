# Okashii Gyoza correct model / texture fix (owner Dec 23, 2026 21:44 CST)

Owner: wrong model showing, good rig/movement, where is his Tripo3D model;
arms stretch weird, maybe missing textures.

## What was actually showing (exact)
`roster/okashii-gyoza/attires/attire1/model-rigged.glb` on PR #2092 branch
`lane/roster-okashii-ryusan-megami-20261223` head `53472249`, git blob
`2fba7a302827e867235da55f628863a868046fb6`, sha256
`d937ce44c57106389dc5142f1ef9ff96ae210ce7ceffa18653ec226d2d7180a8` (14.4 MB
gltfpack). It was NOT on main (main has no okashii model-rigged / assets entry);
owner saw it in the roster proof panel/video.

## Identity: geometry was the correct Tripo monk, textures were broken
Source on main (PR #2015): `roster/okashii-gyoza/source/okashii-gyoza-tripo.glb`,
22,234,412 B, 975,104 verts, Tripo UUID `1eefb80d-a601-4066-b3c1-dbd1901da3c6`,
node/material `tripo_*_a52df9ff-1ca9-456a-a17c-4e8b040dcda5`. Base-colour map
(4096x4096, 3,959,682 B) eye-checked: bald bearded face, blue dragon/cloud
pants, white patterned sash, black/white wraps — matches owner image
(third eye, sash, dragon pants, wraps). No substitute model; no re-pull needed.

Root cause: rig build copied the simplified source's interleaved bufferView
(byteStride 32) but dropped `byteStride`, so TEXCOORD_0 read sequential garbage;
gltfpack then baked KHR_texture_transform scale [4105303.25, 3634560]. Texture
maps were present (3 PBR images) but sampled as speckle — looked like a wrong /
untextured model. Fix: rebuilt TEXCOORD_0 from the simplified source
(UV x 16.003664, range back to 0..1), stripped texture transform. Same
geometry, same 53-bone skeleton (30 fingers), same skin weights, same Feng
t7_fen movement — nothing about rig/movement changed. tintStrength 0.25 -> 0
so Tripo colours show true on select/in game.

Fixed model: same path, sha256
`7f11d0d3c50e4b11452e2e6370020ccde05626b731a726e60bed6dd99819915b`, 29 MB
uncompressed (gltfpack not on this box; plain GLB loads in game path, proof
rendered through it). Repack owed only as size optimisation, re-verify UV
transform after any repack.

## Arms / stretch gate
Arm-region skin weights are anatomical (LeftArm/ForeArm/Hand + finger mass,
no leg/head leakage in arm box). Edge-stretch sampled stance/walkFwd/light/
medium/heavy (83,386 arm edges): median ~1.00-1.02, p95 1.48-1.96, worst in
light/medium strike frames; seam/duplicate verts (158,666 verts, 142,513
unique @1e-4) inflate the tail. Sharpened and extra-smoothed reweights both
measured worse (p95 up / median volume loss), so original good weights kept —
owner said rig/movement good, not regressed. Arm closeups stance/walk/light
eye-checked: hands, wraps, elbows clean, no stretch spikes visible.

## Proof / gate
- Panel front/side/back stance/walk/light + arm closeups + video in
  ~/workspace/your_files/western-heart-okashii-gyoza-correct-model-dec23-*
  and proof/okashii-gyoza-correct-dec23/ in repo.
- clay_render (game animation path): texture PASS 285,023/285,023 tris,
  legs PASS stance/walkFwd/light, ALL GATES PASS.
- Roster stays 85 selectable pending owner eye (PR #2092), clean count
  unchanged until owner eye + re-gate.

— Muse Fringe
