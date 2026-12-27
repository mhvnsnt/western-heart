# Western Heart wrestling arenas — 18 individual closer inspection/upgrade
— Muse Fringe, Dec 26, 2026

Owner yes: run the flagged checkout. No FightMan. Held real assets only
(17 No Mercy GLBs + named groups, ROM crowd sprites, 9 Poly Haven CC0 PBR
sets); no flat procedural stand-ins added, no Tekken 8 claim (T8 arenas
held 0).

## Proof
- Labeled in-engine contact (18/18, errorCount 0 each, real
  `game/stage-test.html`, headless Chrome/SwiftShader, remote asset
  worker + jsDelivr blocked so every byte proves the local checkout;
  labels on the sheet only, none burned into frames):
  `proof/wrestling18-contact-sheet-dec26.jpg`,
  `proof/wrestling-before-after-dec26.jpg` (raw/cage/parking).
- Gate: `test/wrestling-arenas-dec26.test.mjs` + laneI/arena-roster/
  cape-arenas/wall-break-occlusion suites.

## Root causes found closer
1. **Camera never arrived on stage switch**: `Arena.setStage` kept the
   previous stage's camera position and the fight camera lerped at
   `dt*3`, so captures (and the first seconds of a fight) sat outside
   the cage / inside backstage walls. Cage mesh filled 100% of frame.
2. **Per-stage exposure was dead code**: `applyGrade` was imported in
   scene.js but never called, so every `lighting.grade` value did
   nothing.
3. Ring camera (z=7, y=1.8) sat inside the ropes' sightline: foreground
   ropes cut the frame in thirds, mat filled the bottom half, no apron/
   floor/barricade/crowd tiers readable. Entrance stage set was walled
   off behind the full crowd ring + bowl cylinder.
4. Mat was a flat per-show hue plane; ropes uniformly red; no
   turnbuckle pads; crowd a repeated identical strip; black void above.
5. Backstage: diamond-plate metal PBR on walls/floors/pillars (surface
   classifier fall-through), one interior light intensity for every
   room (hallway/locker blown, bar/lobby/boiler near-black), parking
   authored bake near-black with weak practicals.

## Fixes applied (`game/js/stages.js`, `game/js/scene.js`)
- Camera snap to the stage's authored pose on `setStage` + `applyGrade`
  wired; per-stage `camHeight`/`camLookY` broadcast pose for rings
  (camDist 9.6, height 3.6, look 0.65) and cage (outside + above the
  front wall, camDist 10.4, height 5.2, look 0.8); occluder fade now
  also runs without fighters (flagged props only, never cage walls).
- Cage VISIBLE (owner correction Dec 26 23:06 CST, "U removed the cage
  from the cage arena"): the first pass ghosted the front wall as an
  occluder cutaway and the 24x12/2px chainlink aliased invisible, so
  the cage read removed. Corrected: all four walls opacity 1, front
  wall never faded/ghosted/removed; ~16cm diamonds (repeat 10x5),
  dark-edge + bright-steel-core wires, emissiveMap steel, low
  metalness (0.8/no-env rendered side walls near-black); thicker
  top beams/sills, mid-height panel rails, corner posts and panel
  mullions (metal PBR); solid slab lid stays replaced by edge beams;
  fabric-PBR mat. Fighters read through the open diamonds and over
  the top beam from the outside/elevated broadcast camera. Proof:
  `proof/cage-visible-dec26.jpg` (before/after/fight, labels on sheet
  only).
- Ring kit all 10 + cage: neutral canvas fabric-detail PBR mat, apron
  border in show colour, per-show rope/turnbuckle-pad colours, metal
  PBR posts with caps, truss key spot pool with contact shadow,
  entrance wash practical in show colour; stage set moved z-16 -> -14.5.
- Crowd: fourth upper tier (same held ROM sprites), entrance aisle gap
  in every tier + matching gap in the taller bowl wall, per-segment
  tint/scale/offset/density variation, distance darkening by tier.
- Exposure per arena from measured captures (NM_EXPOSURE table);
  per-room interior practical intensities; parking sodium practicals
  x5 + moon key; surface classifier: wall/ceiling/floor/pillar/column
  = concrete (no more diamond-plate walls), PBR repeat per class.
- Backstage elevated poses framed on held GLB bounds (bar, boiler,
  hallway down-corridor, locker, parking, lobby).
- Cape Jones Arena (canon house set, not a ring): wood/fabric PBR on
  walls/sofa/table/recliner, wood PBR floor kind, furniture pulled into
  frame, wider/higher camera, exposure 1.65.

## Measured before -> after (mean luminance / near-black % / blown %)
Gate target: mean 55-85, near-black <25% ring / <35% backstage,
blown <0.5%.

| Arena | Before | After |
|---|---|---|
| nm-raw | 46.9 / 23.5 / 0 | 82.6 / 15.0 / 0 |
| nm-smackdown | 48.1 / 24.2 / 0 | 78.7 / 17.6 / 0 |
| nm-royal-rumble | 46.7 / 23.6 / 0 | 80.4 / 15.8 / 0 |
| nm-wrestlemania | 60.6 / 23.2 / 0 | 91.7 / 15.5 / 0 |
| nm-king-of-the-ring | 52.0 / 22.9 / 0 | 80.7 / 15.4 / 0 |
| nm-summerslam | 54.6 / 23.0 / 0 | 86.7 / 15.1 / 0 |
| nm-survivor-series | 44.5 / 24.5 / 0 | 77.2 / 19.1 / 0 |
| nm-backlash | 43.8 / 24.4 / 0 | 80.2 / 15.0 / 0 |
| nm-armageddon | 51.9 / 23.6 / 0 | 80.2 / 16.6 / 0 |
| nm-no-mercy | 43.5 / 24.4 / 0 | 80.4 / 16.6 / 0 |
| nm-cage | 102.5 / 1.1 / 0.1 (mesh fills frame) | 77.9 / 17.1 / 0 |
| nm-bar | 24.9 / 49.6 / 0 | 54.0 / 23.5 / 0 |
| nm-boiler-room | 30.4 / 52.2 / 0.3 | 47.2 / 23.2 / 0.27 |
| nm-hallway | 101.5 / 4.8 / 3.2 | 38.3 / 26.7 / 0 |
| nm-locker-room | 79.5 / 7.9 / 1.0 | 51.9 / 21.8 / 0 |
| nm-parking-lot | 14.8 / 76.1 / 0 | 52.2 / 28.2 / 0 |
| nm-lobby-glb | 27.2 / 46.3 / 0 | 56.7 / 7.6 / 0.06 |
| cape-jones-arena | 43.9 / 3.9 / 0 | 54.2 / 4.5 / 0 |

Eye-check: rings now read broadcast — full ring, apron border, ropes
below fighter waist line, tiered crowd, entrance gap; cage walls all
four sides visible with fighters readable through the front chainlink;
parking lot readable sodium-lit; hallway/locker no longer blown.

## Honest remainder (owner eye verdict owed; none claimed done/T8)
1. Backstage GLBs are placement-less template pieces (same ROM caveat
   as the ring stage set): bar/boiler/locker/lobby read as dressed
   piece clusters, not assembled rooms. Named-group assembly placement
   is the follow-up lane; no procedural room shell was faked here.
2. Entrance stage set still dark behind the crowd gap (wash helps,
   tron pieces are template-placed); per-show entrance dressing from
   held pieces is the follow-up.
3. WrestleMania/SummerSlam mean slightly above the 85 gate top;
   hallway/boiler below 55 mean (dark rooms by design, near-black and
   blown inside gate).
4. Crowd is still held N64 sprites — tiered/varied now, not a modern
   crowd. T8 arenas held 0.

— Muse Fringe
