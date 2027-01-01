# Lane I — Arenas finished + looking good (2026-12-21)

PARTIAL headline, shortfalls first:
1. **Procedural 4 + SunRa partial still procedural** (shrine, tong-nou,
   cape-jones-arena, cape-jones-halloween-beach, sunra). No held
   geometry/pano for them exists in the repo (checked
   `game/assets/stages/eastern-mind/` — 6 panos, none for shrine/tong-nou;
   `stages/cape-house/` — spec only, living-room GLB pending in the
   cape-jones repo). Exact solved route: land cape-jones
   `living_room.blend` export as `stages/cape-house/living-room.glb`
   (spec already names it), beach prop pack GLBs, and Eastern Mind
   shrine/tong-nou backdrop art through the same pano pipeline as the
   other 6 canon lands. No substitute art was shipped.
2. **No in-match browser proof this lane** (no live browser). Proof is a
   49/49 screenshot sweep from an own software renderer replicating
   builder placement, every shot viewed
   (`proof/laneI-arenas-20261221/shots/` + census). Clean 16,
   clean-textured 6 (UR), partial 22 (T3 15 patchwork read, cage walls
   solid in sweep render only, backstage 6 interior not proven),
   unproven 5 (procedural sets not replicated by the sweep renderer).
3. **No Mercy stage sets are vertex-colour only** (ROM texture pairing
   not in the data, teardown ARENAS.md caveat 4) — curtains/trons read
   as flat slabs behind the crowd. Ring, mat, ropes, crowd are clean.
4. Landing order: this `game/js/stages.js` builds on lane E's staged
   stages.js (census table, crowd fit, UR wiring hooks) which is not on
   main yet (main = lane 2 merge #1944 + handoff #1946, checked
   2026-12-21). Land lane E first or land this stages.js as its
   successor; lane E's match-rules/rules/wrestling-systems are not in
   this stage and must not be overwritten.

## Fixed this lane

### Urban Reign textures 0/6 -> 6/6 (the lane E blocker, solved)
- GitHub rate limit cleared: fetched the 6 held PPKs via connector/raw
  (sizes match lane E record). Lane E's TIM2 decoder correctly found
  0 TIM2 — the PPKs hold none (held PPK-FORMAT.md already said so).
- Real format is GS upload/TEX0 descriptors, proven for char PPKs by
  held `teardown/urban-reign/tools/ur_tex_extract.py`. New
  `tools/ur-stage-textures/build_ur_atlas.py` extends it: per-draw
  TEX0 from `teardown/urban-reign/stages/stageNNN.vmd.json` draw table
  (OBJ vertex order == draw order, verified), CLAMP-register texture
  dims (TW/TH are 10/10 sentinels), own-upload VRAM sample (handles
  narrow TBW 1-2 buffers), PSMCT32 direct textures, shared-pool
  uploads to multiple DBPs, PS2 alpha 0..128 normalized, shelf-packed
  atlas + cells JSON. Result: stage003 119 cells/1040 draws,
  stage004 102/832, stage028 89/611, stage029 95/1402,
  stage030 52/745, stage031 75/901 — **unmapped draws 0 on all 6**.
- Builder: `texturesReady=true`, atlas + cells fetched fail-loud,
  per-vertex `aCell` attribute (new `srcIndex` in OBJ parser),
  shader samples `fract(uv)` inside the cell (UVs tile past 0..1),
  `alphaTest 0.5` so chain-link/sign transparency cuts correctly.
  Viewed: train car, gravel, chain-link, signs, lockers, tire —
  real textures on the shells.

### No Mercy ring arenas: shards / no mat / floating crowd -> clean
Measured causes, all fixed in `assembleNoMercyRing` + builder:
- Stage set stored at ring origin overlapping the ring (RAW curtain
  at z=1.4) -> stage pieces z-=16 (behind crowd bowl), ramp z-=9.5.
- `_Barricades` group is world-frame in some arenas, a stage curtain
  slab in others (SmackDown white wall through the ring, viewed) ->
  kept only when ring-scale by bounding box, else stage placement.
- Ring_Mat polygon top covers only ~8.6 of 53 m2 (apron frame, open
  centre = shard floor) -> clean mat surface at y=0.012, colour
  sampled from held mat vertex colours, same runtime-furniture family
  as ropes/posts.
- Barricade template polygons + scaffolding/rafter pieces stored at
  mat level -> hidden (world barricades already ring the apron).
- Crowd rows r15-19/y3.1-6.3 floating over void -> seated tiers
  r10.5/12.3/14.1, y1.55/2.75/3.95, sprite repeat 5->9 (human scale),
  dark bowl wall at r15.6 in the stage's own fog colour.
- No sky/lighting/colour values changed anywhere.

### Census after lane I
49 public stages: real-backed 44/49 (UR now real-obj-atlas 6/6),
procedural 4, partial 1 (sunra), crowd 11/49 (11/11 ring arenas),
lighting 49/49, UR textures 6/6.

## Files staged
- `game/js/stages.js` — NM assembly placement, clean mat, crowd
  seating + bowl, UR atlas-cell shader wiring, srcIndex OBJ attribute
- `game/assets/stages/ur/stageNNN_atlas.png` + `_atlas.json` (x6)
- `tools/ur-stage-textures/build_ur_atlas.py` — GS atlas builder
- `test/laneI-arenas.test.mjs` — gate, 3/3 pass
- `proof/laneI-arenas-20261221/` — 49 shots + census + test log
