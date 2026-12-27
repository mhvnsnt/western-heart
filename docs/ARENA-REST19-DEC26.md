# Western Heart rest arenas 19 — individual closer, Dec 26, 2026
— Muse Fringe

PARTIAL declaration (verify-deliverables): 19/19 arenas individually
fixed and recaptured in-engine with 0 page errors and 0 stage-asset
errors; NOT claimed clean, NOT Tekken 8 quality (T8 arenas held 0),
owner eye verdict owed per arena. Scope: Urban Reign 6, Canon 8,
Cape Jones 2, liminal-chamber, void-grid, sunra. Audit source:
51-arena eye-check Dec 26 (0/51 clean). Owner yes: run flagged
checkout. No FightMan touched.

## Root causes found and fixed
1. **Liminal asset-missing white void**: the shipped GLB requires
   KHR_draco_mesh_compression; the game loader has no DRACOLoader
   vendored, so every candidate failed parse. Decoded with held
   Blender to a plain GLB at the same path (36 meshes, 1 image,
   18 materials preserved); Draco original kept as
   `liminal-chamber-china-reskin.draco-UNUSED.glb`. Chamber pushed
   behind the fight plane (camera was inside the building),
   exposure calmed. Hourglasses/building now read in frame.
2. **Canon pano smear**: pano cylinder r30/h10 repeat-3 stretched
   the held art 2.2x horizontally. Now r19/h13 at authored aspect.
   Shrine + Tong-Nou held Eastern Mind panos were unwired — wired.
3. **Cape GLBs held unwired**: living-room set + 5 beach prop GLBs
   sat in repo while builders used box/cone/sphere stand-ins. Now
   wired fail-loud; stand-ins removed. Beach locked sky/fog/grade
   untouched (set fill only).
4. **UR camera-in-geometry**: decoded brawler rooms sit on the fight
   plane. Per-stage `urView` [scale, shellZ, exposureTint] scales
   and pushes the real shell behind the fight plane; camera-side
   floor triangles clipped (tall props stay whole); blown 030/031
   vertex bake tinted down, dark 004 lifted; fog pushed out.
5. **Sun Ra jumbled squares**: T3 ridge shell was unflipped (PSX
   Y-down, same root as T3 lane) and sampled main's broken-exporter
   atlas. Shell flipped; atlas map not sampled until the T3 lane's
   regenerated atlases merge (vertex-color ridge silhouette,
   named in code). Mars head lowered into the fight frame; floor
   disc emissive-readable; totems real PBR marble.
6. **Procedural dressing removed** where held art carries the set:
   shrine cone mountains, tree sphere canopy/dunes, helix sphere
   pods + pano clash (real club GLB is the set, classed real-glB),
   dreaming slab walls, marketplace cone eyes/box stalls, cape
   box sofa/table/recliner/boards/castle/dunes/palms. Remaining
   set pieces re-materialed with held real PBR sets (wood/concrete/
   rock/marble). Tinted platform disc removed on Canon/Cape/void
   (PBR ground is the floor); floor tint lift raised so stage color
   grades the real diffuse instead of crushing it.
7. **Exposure per arena**: helix blown lights calmed, octagonal/
   cape-house near-black lifted, dreaming/plains pano tint,
   tong-nou/plains light desaturated, void-grid grid contrast.

## Proof
`proof/arena-rest19-dec26/` — labelled final contact sheet +
before/after pairs (labels on sheets only, none burned into game
frames) + capture-meta.json (19/19, errorCount 0, assetErrors []).
Harness: real `game/stage-test.html`, headless Chromium/SwiftShader,
virtual-clock stepped, remote asset worker + jsDelivr blocked so
frames prove local checkout bytes. Individual frames in the lane
work dir (`wh-arena-fix-rest-dec26/proof/final/`).

## Honest remainder
- Tong-Nou/Plains floors still strongly green/red from their light
  identity; Cape house furniture reads small at the back wall;
  UR foreground is plain PBR fight plane by design; tree trunk is
  a PBR cylinder, not a sculpted tree. Owner eye per arena owed.
- Sun Ra ridge atlas restore owed when T3 regenerated atlases merge.
- No arena moves to Tekken 8 quality; T8 arenas held 0.

## Tests
`test/arena-rest19.test.mjs` (new, 6) + updated exact-state
assertions in `test/cape-arenas.test.mjs` and
`test/arena-roster-gate.test.mjs` (GLBs wired, no pending claim).
0 deletions. [skip netlify]

— Muse Fringe
