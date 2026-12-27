# Western Heart arena eye/upgrades — Dec 27, 2026
— Muse Fringe

PARTIAL declaration (verify-deliverables): rest-19 landed on current
main + Sun Ra atlas restore + T3 per-stage floor grading, gated by
tests in CI. NOT claimed clean, NOT Tekken 8 quality (0/51 clean,
0/51 T8; T8 arenas held 0), owner eye verdict owed per arena. No
new in-engine capture this lane: the fresh checkout failed the
runtime execution-risk check and no plain owner yes for THIS
checkout was relayed, so captures were read/eye-checked only
(labelled contact sheets, labels on sheets only, none burned into
game frames). Recapture owed after merge.

## What landed
1. **Rest-19 (PR #2218) 3-way merged onto main** (base 12cf769,
   main 5c8eacb incl. wrestling-18 #2219, T3 exporter #2217, cage
   camera #2221, Tekken presentation #2222). PR #2218 was
   CONFLICTING and 21 behind; landing it raw would have regressed
   wrestling exposure/camera/cage work. 5 conflicts in stages.js,
   all resolved to the rest-19 side (real living-room GLB set +
   eye-checked captures beat main's intermediate PBR tinting of
   box sofa/table/recliner stand-ins; floor tintLift 0.84 +
   brick/fabric floor kinds). Wrestling NM_EXPOSURE, broadcast
   camera, all-four-cage-walls, crowd tiers, T3 hidePlatform all
   preserved — asserted in test/arena-eye-dec27.test.mjs.
   Scope: UR6, Canon8, Cape2, liminal, void, sunra (see
   docs/ARENA-REST19-DEC26.md, proof/arena-rest19-dec26/).
2. **Sun Ra atlas restore**: ridge shell samples the regenerated
   stg_n atlas again (fixed exporter merged #2217; broken exporter
   UNUSED, arenas NOT unused), same unlit PSX modulation as T3,
   fever tint/opacity kept, fail-loud + silhouette fallback.
3. **T3 per-stage floors**: floor graded by each stage's floorTint
   over its own PBR kind, repeat 26 -> 14 so real PBR features
   read at fight scale. Interim until per-stage floor TIM is
   extracted from the stage ARC (panorama packets carry no floor
   texture) — still named, not claimed source-exact.

## Eye-check (labelled sheets only)
- proof/arena-fix-dec26/t3-arenas-contact-sheet.jpg: 15/15 T3
  backdrops correct (no jumbled squares); floors still flat
  colored planes — the defect item 3 attacks; recapture owed.
- proof/arena-rest19-dec26/rest19-final-contact.jpg: 19/19 load,
  fight plane clear; named remainder stands (tong-nou green
  floor, cape house set small at back wall, UR plain foreground,
  liminal small, sunra ridge near-invisible pre-atlas-restore).

## UNFINISHED board (arenas, 51)
- Clean 0/51, Tekken 8 quality 0/51. Owner eye per arena owed.
- Recapture 51/51 in-engine on merged main (labels on sheets
  only) + proof video; needs owner plain yes to run checkout.
- T3 floor TIM extraction per stage (15) from stage ARC.
- Backstage assembled rooms closer individually (bar/boiler/
  hallway/locker/parking/lobby): per-surface textures, camera
  inside room, exposure — wrestling lane staged, eye owed.
- Entrance/crowd dressing Tekken way: crowd tiers + entrance
  gap landed; per-show set/entrance identity still owed (10).
- Canon/Cape real set dressing remainder; UR foreground dressing.
- Sun Ra ridge eye-check after atlas restore.

0 deletions. [skip netlify] — Muse Fringe
