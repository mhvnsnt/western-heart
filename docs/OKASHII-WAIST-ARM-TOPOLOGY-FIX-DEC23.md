# Okashii Gyoza waist/arm/topology fix (owner Dec 23, 2026 22:25 CST)

Owner: crushed/deformed stomach/waist, arms bendy/stretched (Stretch
Armstrong defect across models), fix him higher quality, no holes/defects,
topology fully high quality possible. Stacked on PR #2092 head `822e7979`
(correct Tripo monk, textures fixed, 53 joints, Feng Wei).

## Root causes measured (before)
- **Waist crush:** belly verts were 60% leg-weighted (RightUpLeg 40% +
  LeftUpLeg 20%), waist band 93% leg-weighted, Spine2/Chest never dominant
  anywhere. Legs moved, stomach dragged and folded into the pants.
  Waist cross-section area in Feng stance: 0.71 of bind (crushed).
- **Arm stretch:** arm skeleton axis sat at y1.42/z0 while the arm geometry
  centres at y1.385/z-0.08..-0.11, and weights were KNN-transferred from
  Zui + 24 smoothing passes (bleed across elbow/shoulder). Elbow-130 edge
  stretch p95 1.56, bad-edge fraction 2.4%.
- **Holes in motion:** 15,809 coincident UV-seam verts carried different
  weights, cracking open up to 115-154 mm in Feng clips (the speckling /
  small torso holes). Topology also held 22 degenerate + 12 duplicate tris,
  86 boundary edges and 13 non-manifold edges after degenerate removal.

## Fix
- Anatomical reweight from scratch: torso height bands
  Hips/Spine/Spine1/Spine2/Chest, arm bands Shoulder/Arm/ForeArm/Hand +
  30 finger bones, leg bands; hard region masks (front torso never
  leg-weighted, torso wall never arm-weighted); mask-reapplied adjacency
  smoothing; coincident seam verts weight-synced (crack-proof).
  Belly now Hips 32% / Spine 32% / Spine1 30%, leg 0%. Waist leg 3.4%
  (was 93%).
- Skeleton refit to measured geometry centres (arms y1.39 z-0.07..-0.08,
  legs/neck/head z offsets), same 53 bone names/hierarchy, Feng bank
  unchanged.
- Topology repaired: degenerate/duplicate tris removed, all holes filled
  (quad holes on the non-existing diagonal), duplicate welded tris
  removed, normals smoothed across seams. Final: 158,666 verts,
  285,002 tris, **boundary edges 0, non-manifold edges 0**, single
  component. UV rebuilt 0..1, texture transform stripped, 3 PBR maps kept.
- Model: `roster/okashii-gyoza/attires/attire1/model-rigged.glb`,
  24807100 B, sha256 `1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec` (uncompressed, same as PR #2092 head
  policy; gltfpack repack owed only as size optimisation, re-verify UV).

## Gate (Feng t7_fen clips, before -> after, worst sampled frame)
- Waist area ratio stance 0.71 -> 0.98, walk 0.67 -> 0.93-0.95,
  light 0.67-0.76 -> 0.94-0.98, kick95 synthetic 0.68 -> 0.97.
- Seam crack opening 115-154 mm -> 0.0 mm in every clip.
- Arm edge stretch p95 stance 1.63 -> 1.46, light 1.86 -> 1.53,
  heavy 1.71 -> 1.47; elbow130 p95 1.56 -> 1.25, bad frac 2.4% -> 0.6%.
- Waist edge stretch p95 stance 1.62 -> 1.35, kick95 2.28 -> 1.23.
- Honest residual: heavy/medium waist p95 stretch 2.34/1.87 (sash/back
  waist in extreme spin frames; waist area still 0.92-1.00, no crush).
  Arm p95 ~1.46 in stance is shoulder/sash region, forearm clean.
- Full numbers: `proof/okashii-waist-arm-fix-dec23/gate.json`.
- Proof panel + video (before/after stance/light/kick/elbow, waist and
  arm closeups): `proof/okashii-waist-arm-fix-dec23/`.

## Cross-model note (owner: defect happening across models)
Same three causes to audit roster-wide: leg-weighted belly/waist,
skeleton axis off geometry centre, seam verts with unsynced weights.
Gate above (waist area, crack mm, arm p95) is the reusable check.

## Not run / owed
In-engine clay_render gate not run this lane: fresh checkout hit an
execution-risk block, needs owner fresh yes to process that checkout.
Proof here is direct Feng-clip skinning + textured render. Roster/clean
counts unchanged until owner eye-check + in-engine gate.

— Muse Fringe
