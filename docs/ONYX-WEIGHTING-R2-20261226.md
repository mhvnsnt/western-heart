# Onyx skin/bone weighting R2 — 2026-12-26

Owner verdict on head/neck/hands guard proof: Onyx still has skin-weighting
and bone-weighting issues. This update is on PR #2197 (Echo untouched).

## Measured root cause
Bind pose rests hands beside thighs, so the original auto-rig proximity
skinning bled across regions: hand/cuff islands carried Leg-bone verts
interleaved with Hand verts (bone-map proof in `docs/proof/onyx-weighting-r2/`),
Hips mass up the chest, cross-side foot mass, Leg mass on thighs, and rigid
per-patch weights across the 218-island mesh. Guard-pose strain before:
p95 1.302, 778 tris >1.5x, 368 tris >3x, max 37.9x — the giant brown/black
slabs under the arms in the previous proof.

## Fix (weights only)
Full anatomical re-skin: segment-distance weight field over the skeleton
(k=0.65, per-bone radii, soft anatomical y/side gates) with island-region
priors (island arm/leg/torso/head fraction^1.8, so hand islands cannot take
leg bones), finger weights preserved exact, head-rigid core (head tilt kept),
50 iterations mesh-graph diffusion smoothing. Bind geometry/topology/UV/
texture/skeleton untouched. Meshopt-compressed (glTF-Transform/meshoptimizer),
decode-verified 12,567 verts / 58 joints / 1 skin.

## Measured result (6 test poses, strain = posed/bind edge length)
- Guard: p95 1.302→1.075, tris>1.5x 778→234, tris>3x 368→62
- Extreme: p95 1.392→1.090, tris>1.5x 814→232
- Arms-up: p95 1.287→1.023, tris>1.5x 720→189
- Elbow bend: p95 1.139→1.029, tris>1.5x 645→200
- Leg lift: p95 2.497→1.540, tris>1.5x 1876→946 (still worst pose, named)
- Spine/head: p95 1.182→1.056, tris>1.5x 471→96
- Weight-gradient p95 0.101→0.051; zero core zero-mass.

Proof: `docs/proof/onyx-weighting-r2/` — bind/guard/extreme before-vs-after
sheet, bone maps, strain audit. Software skinning-simulation render, not
in-engine; dynamic-clean unchanged 19/83. Owner eye verdict + in-engine
capture owed. Old cards remain exact alternates (PR #2194).

GLB at `roster/bf-onyx/attires/attire1/model-rigged.glb` 517,976 B
sha256 `f1eee6e9…`. Gate: `game/tests/onyx-weighting-r2.test.mjs`.

— Muse Cape
