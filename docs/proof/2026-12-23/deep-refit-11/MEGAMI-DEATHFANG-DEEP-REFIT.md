# Western Heart — Megami + Deathfang deep refit (2026-12-23)

No PR/push. Own-code GLB parse/render (meshopt decode, morph-default weights,
per-pixel textured raster). Proofs in this folder, each character individually.

## MEGAMI — newer rig found in physics-playground repo

Source of record: `mhvnsnt/physics-playground-pwa`, draft release
`megami-facebody-20261110`, asset `megami-angel-graft-v25.glb`
(62,221,612 B, md5 `3df087588bdc0e0700bae6381638dd98`,
sha256 `86e0f54726ab2dccd98de29a8b5b689f7e28c37d321eaf6d374a072b33482ef7`)
+ afro part same release `afro_seated.glb` (81,320,784 B,
sha256 `77a3d059d7e1930665a1335d871951d71b81f80b29e8a97aa5ad881efeefa5d5`).
Docs: `docs/build-a-bitch/proving-case/gnm-fit/composite/afro-proof-v25/PROOF.md`,
`docs/build-a-bitch/squishyfx/MODELS-INVENTORY.md` §2.3.
Served PP `examples/megami/Megami.glb` is the older 52/54-bone build, NOT this.

WH current: `mhvnsnt/western-heart` `roster/parvati/attires/attire1/model-rigged.glb`
(42,298,953 B, wired `megami-attire1`, 469-bone/474-morph per ATTIRE-SLOTS.md)
and card `game/assets/portraits/megami.png` (320×320, goggles/bun, no tattoos).
Raw-API download of model-rigged truncated repeatedly (~41 MB of 42.3 MB);
not re-measured locally — blocker, numbers above are repo-doc numbers.

v25 measured (bind + default morphs AngelBody=1, AngelFace=1):
- 484,099 verts, 29 prims, 40 materials, 34 images, 0 animations
- 1 skin `Parvati`, 470 joints, 198 weighted, weight sums 1.0/1.0,
  IBM max err 1.02e-07
- bbox x[-0.455,0.455] y[-0.001,1.659] z[-0.228,0.162]; body head top y1.602,
  hair top y1.659 — taller than served Megami 1.604 m / angel stature 1.6088 m
- facing correct +Z (lashes z[0.049,0.074], LeftArm x+0.115, toe z+0.005 vs
  foot z-0.045); no axis/side-swap defect
- tattoos in texture (arm script, chest ankh/XIV per afro-proof doc), new
  GNM face; morph slots 6,678 (geometry-5: 476 targets incl. AngelFace/Body)
- unskinned 419,966 verts: strand hair 384,602 (node `Full`, parented Hips),
  Hair.001 26,532 + Goggles 3,516 (parented Head, rigid follow),
  glam_lashes 5,316 (scene root, NO skin/parent — will not follow head: defect)
- afro part alone: 1,021,393 verts, 21 joints, 13 weighted, IBM 4.31e-07,
  y[1.310,1.746] x[-0.210,0.213] — afro top 1.746 m

Upgraded card: `megami-upgraded-card.png` (900×900 transparent) +
`megami-upgraded-card-320.png` (WH card size). Composite render v25 clothed
outfit + afro_seated, hiding Hair.001/Goggles/AngelHairStraight/AngelHeadband.
Afro fringe covers eyes (documented hairstyle property, not a defect).
Full proof: `megami-v25-afro-full-front.png`, `megami-v25-front.png`,
`megami-v25-back.png` (own rasterizer, strand subsampling holes at full-body
zoom — card crop is clean; in-engine recapture still owed).

Blockers to wiring v25+afro into WH: (1) two files, afro skin bone names
(hip/head/neck/hairFront…) ≠ v25 470-joint names — needs part-merge or
parts-system registration; (2) hide/replace straight+white hair, goggles,
headband nodes; (3) glam_lashes unparented; (4) 0 animations, retarget from
WH bank unverified; (5) 62+81 MB, needs CDN/meshopt pack like model-rigged-cdn.

## DEATHFANG — head/backwards confirmed, fix43 verified + superseded

WH source: `roster/deathfang/attires/attire1/model.glb`
(16,333,308 B, sha256 `1f4da5b0de5627235873e04e444d7f08f6eb0fa911a2811807be6bdea3bd7e80`,
identical to fix43 src). Card `game/assets/portraits/deathfang.png` shows
back of head — reproduced: bind cam+Z = back, cam−Z = face/collar-chain/toes.
Whole mesh faces −Z; skeleton faces +Z (LeftToeBase z+0.085 vs foot z−0.015,
Left joints +X). Weights spatially match joints (Left centroid +X) but are
anatomically side-swapped vs the −Z mesh. 67,755 verts, 73 joints,
48 weighted, weight sums 1.0/1.0, IBM max err 5.72e-07, 4 anims
(Battle_Idle/Idle/Skill_01/Skill_03), height 1.800 m.
Attire2 werewolf (same 73-joint skeleton) faces +Z correctly — do not touch.
Attire3 legacy faces +Z (79 joints, 59 anims, IBM err 1.73 — separate issue,
not in picker).

Prior fix43 (`fix43-refit/out/deathfang.glb`, 14,910,788 B): direction correct
(mesh Ry180, face +Z) BUT segment-distance reweight collapsed 48 weighted
joints → 22 core (fingers/palms/breast/.001 twist bones zeroed), Head mass
2,958→6,773, ToeBase mass 1,096→97, weight sums 0.996–1.004. Superseded.

New refit: `out/deathfang-attire1-refit.glb` (16,604,784 B,
sha256 `72ed3a371ce6e30a20eadd91a0fe803452e7cfb695ff709164b393aa1bf5b7e1`)
- mesh POSITION/NORMAL Ry180 (x,z negated), skeleton/IBM/anims untouched
- JOINTS_0 L↔R pair swap (all Left*/Right* incl. .001/Palm/Thumb/Breast/
  Pelvis/Toe), WEIGHTS values preserved exactly — 48 weighted joints kept,
  weight sums 1.0/1.0, IBM err unchanged 5.72e-07
- toe/foot front-back repair (authored toe weights sat on heel): heel verts
  (y<0.14, z<−0.03, 2,880 verts) ToeBase→Foot; toe-front verts (z>0.03,
  654 verts) 70% Foot→ToeBase. ToeBase centroid z −0.076→+0.038/+0.053,
  mass 176/201 (fix43: 42/55)
- Head mass 2,958 preserved, LeftHand mass 1,103/RightHand 1,522
  (anatomical sides now correct), bbox x[−0.814,0.813] y[0,1.800] z[−0.250,0.253]

Proofs: `deathfang-wh-front-camplusZ.png` (back), `deathfang-wh-back-camminusZ.png`
(face), `deathfang-refit-front.png`, `deathfang-refit-posed.png` vs
`deathfang-wh-posed.png` (CPU skinning test pose head-yaw40/arm-swing/toe-bend:
refit face front, his-left arm raised), `deathfang-fix43-front-camplusZ.png`,
new card `deathfang-refit-card.png` + `deathfang-refit-card-320.png`.
Not in-engine stance recapture; facing record should stay +Z with this file
(mesh now truly +Z, no instance flip needed). Facing-record file not edited
(no PR this lane).

— Muse Cape
