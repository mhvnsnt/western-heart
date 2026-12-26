# Onyx + Echo head/neck/hands fix — 2026-12-26

Owner verdict on reconcile sheet: fix head and neck and all of it, Onyx hand
weight/skin problems, everything still messed up; they looked cleaner in the
previous (card/guard) proof. This update is on PR #2197 (bodies/heads-exact
base, owner 👍), superseding the extreme-pose presentation as the verdict proof.

## Measured defects
- Neck band (y 0.56–0.64) carried Spine2 mass Echo 72.8 / Onyx 109.5 plus
  Shoulder/Arm bleed inside the central column, so head rotation tore at one
  band instead of bending through the neck.
- Onyx hand-dominant verts reached |z| 0.171 (Left) / 0.204 (Right) — bell
  sleeve weighted to Hand (mass L 455.8 / R 401.8 vs ForeArm 184.6 / 231.5),
  so sleeves slabbed with the hand instead of following the forearm.
- Echo hand mass was balanced but forearm/hand boundary was abrupt.

## Fix (weights only; bind geometry/topology/UV/texture/skeleton untouched)
- Head→Neck→Spine2 smooth height gradient in the central column
  (Spine2 fades y 0.50–0.60, Neck peak 0.58–0.66, Head full above 0.665);
  Shoulder/Arm bleed removed from the neck column. Neck mass Echo
  196.7→528.7, Onyx 205.0→486.3. Bind head shape/position untouched —
  Onyx head tilt and Echo stretched mouth kept exact.
- Arm chain reassigned by projection along Arm→ForeArm→Hand polyline with a
  distance-to-polyline gate: sleeve/forearm follows ForeArm, only distal
  hand/claw verts stay Hand. Onyx Hand mass L 455.8→409.3, R 401.8→365.0;
  ForeArm L 184.6→200.3, R 231.5→236.0.
- Mesh-graph diffusion smoothing, head-rigid core and distal hands re-pinned
  each iteration. Zero core zero-mass both; weight-grad p95 Echo 0.109,
  Onyx 0.101.
- Caught and fixed during proof: distal-hand pin initially had no lower
  height bound and captured toe verts (|z|>0.325, y −0.92), stretching a
  slab from Echo's boot. Gate now y −0.25…0.16; slab gone in proof.

## Proof
`docs/proof/onyx-echo-head-neck-hands/` — bind / guard / extreme sheets,
before vs after, same poses both sides. Software skinning-simulation render
(textured, painter-sorted), not in-engine; dynamic-clean unchanged 19/83.
Owner eye verdict + in-engine capture owed. Old cards remain exact alternates
(PR #2194); new default cards from #2197 unchanged by this lane.

GLBs meshopt-compressed (glTF-Transform/meshoptimizer) at exact roster paths:
Echo 512,108 B sha256 `c8d398bb…`, Onyx 526,100 B sha256 `d01d1d5c…`.
Gate: `game/tests/onyx-echo-head-neck-hands.test.mjs`.

— Muse Cape
