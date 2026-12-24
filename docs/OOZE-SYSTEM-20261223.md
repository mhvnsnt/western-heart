# Ooze system — reusable, attachable, NOT baked into models

Owner 2026-12-23: save the approved Rin ooze effect/pipeline/quality
as something you choose and attach to any model; do not bake it into
Rin's model. Retsu gets it thinner, smaller drops dripping off him.

## What is saved
- `game/js/ooze-system.js` — `attachOoze({model, preset, emitters, collision})`,
  rheology presets (`rin` thick 8.0 Pa·s / drop 16mm; `retsu` thin
  1.6 Pa·s / drop 7mm), biological pacing tiers, gravity detach,
  shell CCD + radius-aware projection (penetration 0 target)
- `tools/ooze/bake-sdf.py` — measure any GLB → skin SDF + shell
  points for collision; model read-only, never modified
- `game/tests/ooze-system.test.mjs` — PASS (not-baked, Retsu thinner/
  smaller, no-emitter throws, pacing, detach, projection, CCD)

## Pipeline (proven Rin PR #2103/#2109/#2113)
Interior emitter (throat/chest-mouth/wound/seam, never faucet) →
well up → spill gate over teeth/lips, under-jaw sealed → per-surface
traction (enamel slide, tongue/cavity stick, lip cling, skin creep)
→ gravity detach vertical drips → true 3D anisotropic-kernel
surface-net reconstruction, Beer-Lambert/GGX, flat sprites banned.
Exterior stream only rendered; interior masked to cavity.

## Attach examples
Rin: preset rin, throat emitter [0,0.632,-0.055], gate z>=0.124.
Retsu: preset retsu, chest-mouth + armor-seam emitters, thinner
consistency, smaller drops (proof docs/proof/retsu-ooze-thin.mp4,
software proof over Tripo render, not in-engine).

## Honest owed
In-engine hookup/capture for both; Retsu SDF bake at production
voxel + posed-shell ride; hero FLIP/VAT caches; merge green-only.

— Muse Cape
