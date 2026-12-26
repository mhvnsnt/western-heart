# Onyx arms holes/tears topology+rig R4 — 2026-12-26

Owner verdict on R3 guard proof: "Arms have holes and tears in topology and rig."
Update on PR #2197 (Echo untouched).

## Root cause measured
- Mesh is a 218-island patch soup: 12,567 verts, 18,000 tris, 7,832 boundary
  edges, 0 nonmanifold. Sleeves are separate rectangular patches, not a tube.
- R2's per-island region prior and R3's island-coherence blend made each sleeve
  patch a rigid slab with weights divergent from its neighbours. Posed, patches
  separated: 493 cross-island arm seam pairs (<6mm apart in bind) separated
  mean 13.38mm in guard (p90 23.35mm, 225 pairs >1cm, 33 >3cm), elbow mean
  30.07mm (314 >1cm). Strain metrics improved while seams tore — wrong metric.
- Material was single-sided, so open sleeve-shell interiors were backface-culled
  into see-through holes when arms raised.

## Fix
- Arm-chain-dominant verts (Shoulder/Arm/ForeArm/Hand mass >0.55): weights
  replaced by a continuous spatial segment-distance field over the arm chain
  with NO island identity — adjacent patches at the same place get the same
  weights and cannot separate. Transition verts (arm mass 0.12–0.55) keep their
  torso/bag remainder exact and redistribute only the arm portion by the field.
- Bag/torso/hair/leg-dominant verts untouched; finger weights and head-rigid
  core (head tilt) exact; bind geometry/topology/UV/texture/skeleton untouched.
- Material `doubleSided: true` so open clothing shells render their interiors
  instead of culled holes.
- Meshopt-compressed (glTF-Transform/meshoptimizer), decode-verified
  12,567 verts / 58 joints / 1 skin / doubleSided survives.

## Measured result (493 seam pairs, posed separation)
- Guard: mean 13.38 -> 1.61mm, >1cm 225 -> 0, >3cm 33 -> 0; strain tris>1.5x 31 -> 7
- Extreme: mean 11.86 -> 1.59mm, >1cm 203 -> 0
- Arms-up: mean 15.59 -> 1.60mm, >1cm 262 -> 0
- Elbow 70deg: mean 30.07 -> 1.72mm, >1cm 314 -> 0 (honest trade: elbow strain
  tris>1.5x 9 -> 127 at the crease, p95 1.015; rigid-island R3 avoided crease
  strain by tearing seams instead)
- Leg lift unchanged (207), seam pairs stay closed in all poses.

Proof: `docs/proof/onyx-arms-topology-r4/` — bind/guard/elbow before-vs-after
(software skinning simulation with backface culling, not in-engine), seam audit.
Dynamic-clean unchanged 19/83; owner eye verdict + in-engine capture owed.
Old cards remain exact alternates (PR #2194).

GLB at `roster/bf-onyx/attires/attire1/model-rigged.glb` 513,864 B
sha256 `2e47b23e…`. Gate: `game/tests/onyx-arms-topology-r4.test.mjs`.
Prior Onyx hash registries updated to this GLB + marked superseded (they were
already stale vs R3).

— Muse Cape
