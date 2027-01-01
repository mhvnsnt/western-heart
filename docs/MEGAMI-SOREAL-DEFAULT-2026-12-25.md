# Megami — So Real newest is Western Heart main default (Dec 25, 2026)

Owner Dec 25 23:43-23:44 CST: newest So Real Megami has hair seated
correctly, clothes seated/fitted correctly, walking and movement on the
model; all of that on Western Heart Megami as her main new default attire.
Afro selectable. Previously shown outfit (A1 Shrine Regalia) alternate.
Model/rig in So Real is not broken/twisted; fix exactly that clean in
Western Heart. Get all of that done.

## What landed

- DEFAULT (served `megami` + `megami-attire1`, select card + match):
  `roster/parvati/attires/attire1/model-soreal-default-a2-flora.glb`
  20,018,592 B, sha256
  `4ba4165b403f57f89045bad6314d3cbf8c4bc158f1537bc31d83001605a16fec`
  Assembled exactly as So Real v32-v35 scene.py assembly: base body
  (tattoos in skin textures, face, taller body) minus afro/scalp/strand/
  clumps/straight/headband/goggles/lashes/A1 meshes, plus 5 A2 Roses &
  Bows parts conformed per-vertex weighted rest-transform (pantie 24.0mm,
  garter 36.7, stockings 68.1, choker 123.1, gauntlets 200.4 max
  displacement, weights untouched), plus Flora hair own 23-joint rig
  bone-parented to Head, delta (0,-1.1,-149.1)mm, seat clearance 73.5mm.
  Bra removed (owner order). `MegamiWalk` + `MegamiIdle` baked in
  (So Real KirikoWalk limb retarget + v33 arms / v34 relaxed idle).
  Skins: Parvati 470 joints + Flora 23. Meshopt packed.
- ALTERNATE (selectable `megami-attire2`, attire picker ladder):
  `roster/parvati/attires/attire2/model-soreal-alt-a1-afro.glb`
  23,100,680 B, sha256
  `3c20fa6a3ab78dff4b23990890caabf6d8a5b29865a4bae81211a3076fd54ae9`
  A1 Shrine Regalia + afro/scalp/strand kept, reseat dz -0.10m dy -0.015m,
  no Flora/A2/clumps. Exclusive switch, never stacked. Walk/idle baked.
- Attire ladder `game/js/attires.js`: ATTIRE 1 ROSES & BOWS (default),
  ATTIRE 2 SHRINE REGALIA. Wardrobe registry
  `game/data/customization/megami-soreal-wardrobe.json`.
- Old squashed default `model-rigged-cdn.glb` retired from served keys,
  kept in repo untouched, UNUSED_DO_NOT_USE as default/select-card proof.
  Dec23 select card likewise unused. Nothing deleted.

## Critical correction carried

`megami-a2only.glb` alone is NOT the assembled default: it still contains
afro/strand/clumps/A1 layers. The default exists as So Real scene.py
assembly; this lane replicated that assembly and baked it, instead of
copying the file and restacking the squashed/broken defect.

## Rig verdict

So Real rig is clean: 470-joint Parvati skeleton, weights untouched in
assembly, no twist/squash in front/side/back/walk proof
(`proof/megami-soreal-default-dec25/`). Western Heart breakage was the
stacked-hair served build + old default, not a broken Tekken rig, so no
Tekken community rig replacement was needed for Megami. Jun moveset bank
retarget path unchanged (same skeleton). PR #2068/#2136 superseded as
default route (dirty/conflicting, stacked model); Jun yaw/spine clip
fixes in #2136 remain a separate owed port, not merged gate-red.

## Known defects carried, named

Afro grey/desaturated + white scalp-cap patch on alternate; lash refit
owed; tiger eyes owed; gauntlets oversized wing-like; face partly
shadowed under Flora. In-engine Western Heart capture + owner eye owed
before clean% moves. Clean stays 19/83 until re-gate + owner eye.

## Next-character method (same route)

Newest source version first; assemble exactly as source seats hair/clothes
(never copy a layered file and restack); bake walk/idle; meshopt pack;
default served key + attire ladder alternate; old default retired unused,
nothing deleted; front/side/back/hair/clothes/walk proof eye-checked;
gate-green merge [skip netlify] batch; in-engine capture + owner eye
before clean% moves.

— Muse Fringe
