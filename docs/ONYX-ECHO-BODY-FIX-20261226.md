# Onyx + Echo body fix — heads/positioning kept (2026-12-26)

Owner direction: Onyx and Echo cards approved keep — Onyx head tilt and Echo
stretched mouth work with the characters; heads and positioning are good;
fix how their bodies look. Old cards saved exact as alternates in PR #2194
(restore point if new cards drift).

## Diagnosis (measured)
- Bind bodies are clean; Onyx head tilt and Echo stretched mouth are in the
  mesh itself. Body breakage is deformation: both share one identical
  template skeleton (same bone positions), with weight defects —
  Hips-dominant verts at waist/lower torso (Onyx 1911, Echo 1714 in the
  0–0.3m band) and, on Onyx, 318 Hips-dominant verts in the shin/hem band;
  cross-side bleed (Onyx 196 entries, Echo 147); weight-gradient p95
  Onyx 0.500 / Echo 0.367 across mesh edges.
- Guard-pose test strain p95: Onyx 1.638 (1725 edges >1.5x), Echo 1.268
  (1077 edges >1.5x). Echo showed arm slab + detached hand; Onyx torso/arm
  collapse. Proof: `docs/proof/onyx-echo-body-fix/*-pose-before.png`.
- Blender bone-heat automatic weights were tried and REJECTED: it tore
  holes in Onyx's layered clothes. Not shipped.

## Fix
- Body weights only: anatomical segment-distance field (side-gated,
  Hips gated to pelvis height, legs below waist, arms above hips) blended
  55% into original weights, cross-side bleed removed, 40-iteration
  mesh-graph diffusion smoothing, top-4 prune + normalize.
- Head frozen exact: verts with Head weight >= 0.35 (plus Head+Neck >= 0.6
  above 0.55m) kept original weights byte-for-byte — Onyx 1209 verts,
  Echo 1859 verts, max head weight diff 0.0. Topology/UV/textures/material
  preserved; skeleton/pivots unchanged; meshopt recompressed
  (glTF-Transform/meshoptimizer), 58 joints, zero core zero-mass.
- New default cards rendered from the fixed models (Blender 4.2.3 Cycles,
  768x768 transparent), framing matched to old cards: Onyx tilted head
  upper center-right, Echo stretched-mouth head upper center, bodies clean
  and upright below. Old cards remain exact alternates via PR #2194.

## Results
- Onyx strain p95 1.638 -> 1.354; edges >1.5x 1725 -> 1199;
  weight-gradient p95 0.500 -> 0.109.
- Echo strain p95 1.268 -> 1.083; edges >1.5x 1077 -> 285;
  weight-gradient p95 0.367 -> 0.106. Arm slab/detached hand gone.
- Gate: `game/tests/onyx-echo-body-fix.test.mjs` FAILs on model/card hash
  drift, head-weight change, or strain regression in the registry.

## Honest limits
- Software Cycles proof, not in-engine capture; dynamic-clean denominator
  unchanged until in-engine proof + owner eye verdict.
- Finger bones remain mostly zero-mass (hands ride the Hand bone).
- Echo leg seam lines still visible under the extreme pose test; Onyx arm
  still folds close to torso in that test pose. In-engine stance verdict owed.

— Muse Cape
