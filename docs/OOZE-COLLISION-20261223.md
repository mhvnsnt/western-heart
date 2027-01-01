# Ooze skin collision — whole-topology SDF (2026-12-23)

Owner mandate: ooze gets collision, senses his skin, collision across the
whole topology, HQ liquid physics/shaders. Stacked on liquid-hq (#2054) +
liquid-gamefx (#2058). — Muse Cape

## How it works (industry route)
Signed-distance field of the actual character mesh — the Niagara Fluids
collision-volume / Houdini FLIP collision-SDF / SPlisHSPlasH boundary
approach — instead of capsule/sphere proxies.

- **Bake** `tools/liquid/bake-skin-sdf.py`: splats EVERY body vertex
  (Rin 2,523,898 / Retsu 2,572,455 Tripo verts, no simplify) into a
  12.5 mm voxel grid, Euclidean distance transform to the surface shell,
  sign by exterior flood fill. Stores int8 signed distance (60 mm band)
  + uint8 dominant skin joint per voxel.
  - Rin: 164×170×48 = 1,338,240 voxels, 55,822 inside, 2.68 MB
  - Retsu: 126×158×43 = 856,044 voxels, 36,365 inside, 1.71 MB
  - Assets: `game/assets/liquid/{rin,retsu}-skin-sdf.{bin,json}`
- **Runtime** `game/js/ooze-collision.js`:
  - `SkinSDF.sample/normal/jointAt` — trilinear distance, gradient normal
  - `collide` — positional projection to particle skin offset, inward
    velocity removal (no bounce), viscosity-scaled tangential damping
    (ooze creeps cm/s, blood sheets off), Akinci adhesion pull inside
    the band, tangential gravity so ooze runs down the topology
  - Bone velocity inheritance via per-voxel dominant joint (animated
    fighters: host passes root transform + joint velocities)
  - `WGSL_SDF_COLLIDE` — same solve for the WebGPU DFSPH kernel
  - `makeSkinOoze(fighter, manifest, data)` — HQ sim + game-FX
    strands/decals/pool + skin collision after every substep
  - `loadSkinSDF(fighter)` asset loader
- **Shaders/physics** unchanged HQ stack: DFSPH-class SPH, Akinci
  cohesion/adhesion, SSFR curvature-flow + Beer-Lambert + GGX/clearcoat
  (liquid-hq.js / liquid-gamefx.js). Collision now feeds that sim.

## Proof (CPU sim, labelled — not in-engine capture)
260 particles seeded on the front skin surface per fighter, 1.5 s sim:
- Rin: 13,476 skin contacts, min skin distance +0.001 m (never inside)
- Retsu: 16,543 skin contacts, min skin distance −0.0012 m (1.2 mm
  transient, within voxel approximation)
- Trails cling and flow down head/torso/arms/legs, drip to floor pool.
- `docs/proof/ooze-collision-proof.png`; test `test/ooze-collision.test.mjs` PASS
  (synthetic sphere contact/adhesion/flow + baked asset sanity).

## Honest owed
- In-engine capture 0/1; WebGPU kernel compile 0/1 (WGSL provided).
- Bind-pose SDF: animated deformation approximated by bone-velocity
  inheritance + root transform; per-bone SDF set is the next upgrade for
  extreme poses. Re-bake when Rin/Retsu model changes (one command).
- Voxel 12.5 mm: fingers/teeth-scale detail below grid resolution.
