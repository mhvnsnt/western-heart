# Ooze vs teeth / mouth / tongue collision — Rin

Owner mandate (2026-12-23): ooze must have collision and impact with his
teeth, mouth and tongue — sense it, slide off it, get stuck on it, go past
it like actual ooze/slime consistency, never clip through.

## Why the skin SDF was not enough
Whole-body skin SDF is 12.5 mm voxels; teeth/tongue detail is below that
grid and tongue/cavity are separate meshes it never included. Ooze could
clip teeth and tongue. Fix: a second fine SDF over the mouth ROI.

## Baked collider
`tools/liquid/bake-mouth-sdf.py` → `game/assets/liquid/rin-mouth-sdf.{bin,json}`
- Source: `rin-tripo-fullres-rigged-v10.glb` (owner Tripo body + GNM mouth)
- 4 mm voxels, 111×81×111 grid, 30 mm band, game frame x=span y=up z=front
- Surfaces from actual meshes: body grin band = **teeth** (126,926 verts),
  GNM tongue mesh = **tongue**, mouth sock + sealed cavity bag + uvula =
  **cavity walls**, body ROI rest = **lips/skin**
- Signed distance by EDT + exterior flood fill (mouth interior floods
  through the aperture = free space; teeth/tongue solids negative)
- Every voxel carries a material id (nearest surface)

## Runtime
`game/js/ooze-mouth-collision.js` — `MouthSDF` + `MouthCollider`
- Swept CCD (sphere-traced) so fast ooze cannot tunnel through teeth
- Positional projection + inelastic normal removal (no bounce off teeth)
- Per-material Bingham yield + contact-angle hysteresis + Akinci adhesion:
  - teeth/enamel: low adhesion/yield → **slides down and off**
  - tongue: wet, high adhesion/yield → **sticks, then creeps**
  - cavity walls: high adhesion → **sticks, pools in mouth**
  - lips/skin: medium → clings, creeps, drips off chin
- `surfaceVelocity(material, p)` hook: jaw/tongue joint motion carries
  stuck ooze when mouth opens / tongue wags

## Proof (CPU, labelled — not in-engine)
288 particles spawned in cavity / at uvula / inner teeth / teeth front:
contacts teeth 31,695 · tongue 5,923 · cavity 37,625 · lip 4,012;
stuck steps teeth 0 (slides) · tongue 825 · cavity 2,999;
CCD hits 78,917; min signed distance 0.0000 (no centre entered a solid).
Test: `test/ooze-mouth-collision.test.mjs`.

## Honest owed
- Bind-pose SDF: jaw-open/tongue-wag deformation needs skinned/per-joint
  mouth SDF re-bake (surface-velocity hook is in; geometry follow is not)
- In-engine capture + WebGPU compile (same owed lane as ooze v2)
- Re-bake when Rin model version changes (one command, see bake tool)

— Muse Cape
