# Rin ooze top-teeth collision — 2026-12-23

Owner: PR #2109 placement/exit liked, do not change it; ooze still
clipping through the top teeth — give it real collision with his teeth.

## Root cause (measured)

- Mouth SDF is unsigned (15 inside voxels in the locked bake): teeth are
  a surface shell, not a solid, so distance alone cannot say "inside".
- Projection ran only on exterior (route>=1) particles at 8mm.
- The 34mm density kernel let the reconstructed iso mesh overlap the
  top teeth row even when particle centers were clear.
- Render depth tolerance 14mm let ooze slightly behind teeth draw over.

## Fix (placement unchanged)

Gate z>=0.124, y 0.575..0.675, throat emitter, seep45/pulse280 rates,
idle/aura/locked base all unchanged from PR #2109.

- Fine top-teeth shell from locked mouth SDF: teeth-material surface
  voxels, top row arc y 0.612..0.705, z 0.028..0.150, |x|<=0.145,
  KDTree/BVH closest-point queries.
- CCD: segment prev->pos sampled in 4 substeps per step (no tunneling
  through the teeth row at speed).
- Radius-aware projection: centers kept >=18mm off the shell, inward
  velocity removed, enamel traction 2.5/s slide. Applied to ALL
  particles (interior + exterior), twice per step (after mouth SDF and
  final, so body projection cannot push ooze back into teeth).
- Density carve 22mm at the teeth shell + mesh-vertex projection to
  >=18mm, so the iso surface conforms to the teeth.
- Render depth tolerance 14mm -> 3mm vs actual posed Rin mesh.

Runtime: `game/js/rin-ooze-teeth-collision.js`
(`projectOffTeeth`, `teethSegmentHit`), gate test
`game/tests/rin-ooze-teeth-collision.test.mjs` PASS.
Build: `docs/build_rin_ooze_teeth.py`, audit
`docs/proof/rin-ooze-teeth-audit.json`, proof
`docs/proof/rin-ooze-teeth.mp4` + `rin-ooze-teeth-closeup.mp4`.

Honest: software render, not in-engine; bind-pose teeth shell with idle
transform ride (jaw/head motion small vs 9mm radius); owner eye verdict
+ CI green merge owed. Stacked on #2109; merge green-only.

— Muse Cape
