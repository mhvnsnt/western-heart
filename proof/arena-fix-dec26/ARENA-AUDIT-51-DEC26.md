# Western Heart arena lane A — EVERY arena individually, Dec 26, 2026
— Muse Fringe

## Verdict first
51/51 in-engine captures eye-checked zoomed (9 zoom sheets, 6 arenas each,
from the 960x540 individual frames in `wh-capture-dec26/out2/arenas/`, same
frames as `your_files/western-heart-arenas51-dec26-contact.jpg`, md5
f4ddf1a8c40b25237ea63eadaa1447b2). **0/51 clean, 0/51 Tekken 8 quality.**
Every arena has at least one named visible defect below. The green "OK"
label burned into each capture only means the stage loaded — it is not a
quality pass, and several "OK" frames are plainly broken (liminal-chamber
is an asset-missing white void and does not even carry the OK label).

Denominator: 51 = Canon Lands 8 + Cape Jones 2 + Tekken Retro T3 15 +
Urban Reign 6 + Sun Ra boss 1 + WWF No Mercy 17 + void-grid + liminal-chamber
(the last 2 are beyond the old 49 count). No code was run from any flagged
clone in this lane; captures/audits were read only. Owner standing go-ahead
to run the checkout/game is noted for the fix lane.

## Root causes by family (fix once per family, verify per arena)
- **T3 (15) + Sun Ra background:** jumbled square puzzle background —
  atlas tiles are misplaced/shuffled, many black/blank squares, image
  fragments in wrong cells. This is an atlas UV/index mapping defect, not
  art. Fix: correct tile index/UV mapping from source atlas layout (or
  replace with a correctly assembled pano), then re-check each arena —
  tile order differs per arena, so no blanket pass.
- **Colored floor (nearly all):** flat single-color tinted floor disc/plane
  (green/purple/red/brown/blue) with at most a generic crack/PBR texture
  that does not match the arena. Fix: per-arena real floor material from
  held source/PBR set matched to the stage, correct color space, no tint
  wash from stage lighting.
- **UR (6):** camera inside/against geometry; props (truck, cart, gate,
  pillar) fill the frame, textures smeared/stretched, pieces floating or
  clipped. Fix: stage scale/origin + fight-camera placement per arena,
  correct atlas mapping, remove/relocate blocking props from fight space.
- **NM rings (10):** identical builder ring, only mat color changes;
  crowd is smeared stretched sprites, no entrance/set/lighting identity
  per PPV. Fix: per-show set dressing/entrance/lighting from held assets,
  real mat/apron textures, crowd fix.
- **NM backstage (7 incl. bar/cage):** diamond-plate texture pasted on
  walls/floor/props alike, blown white lights or near-black, camera in
  walls/geometry, floating slabs. Fix: per-surface texture pairing via
  named groups (Dec 25 exporter-fix route), exposure rebalance, camera
  placement inside the room, not inside a wall.
- **Canon/Cape (10):** sparse pano + flat floor + primitive props
  (spheres, boxes, cones, flat slabs). Fix: real-asset set dressing,
  pano upgrade, floor matched to scene; remove primitive stand-ins.
- **liminal-chamber:** GLB missing at runtime
  (`assets/stages/liminal-chamber/liminal-chamber-china-reskin.glb`,
  fetch + fallback failed, capture-arenas2.log). Fix: land/point to the
  real asset, gate on load error = fail, recapture.

Severity: S1 = broken/unplayable-looking (missing, camera in geometry,
jumbled tiles) · S2 = plainly wrong (colored floor, untextured, blown/
near-black, sparse primitives) · S3 = usable shape, quality far below
target. No arena rates better than S2 except the NM rings' basic shape.

## Per-arena table (capture order 1–51)
| # | id / name | family | visible defect (eye-checked) | fix needed | sev |
|---|---|---|---|---|---|
|1|shrine / SHRINE OF THE BLADE|Canon pano|sparse dark room, plain mauve floor, floating orange diamond/slab props, blown lamp squares, bare walls|real shrine set dressing, matched floor, lamp fixtures not blown squares|S2|
|2|tong-nou / TONG-NOU|Canon pano|near-black background, flat bright-green colored floor, nothing else visible|sparse: restore pano/set, floor color/material fix|S1|
|3|tree-of-life / TREE OF LIFE|Canon pano|smeared stretched pano band, giant plain brown cylinder trunk left, flat tan floor fills half frame|pano undistort/upgrade, real tree, matched ground|S2|
|4|plains-of-chi-u / PLAINS OF CHI-U|Canon pano|red cobble colored floor, swirled smeared pano, black pillar with flat orange slabs right|floor/pano fix, remove slab pillar or real prop|S2|
|5|octagonal-shrine / OCTAGONAL SHRINE PAR-FANG|Canon pano|near-black floor/disc, dark pillars, galaxy pano band only|sparse+near-black: lighting, floor material, set dressing|S2|
|6|helix-palace / HELIX PALACE|Canon pano|blown white lights, floating colored spheres, purple primitive chairs, garish pink/green swirl floor, tilted picture slabs|remove primitives, exposure fix, real palace set/floor|S2|
|7|palace-of-dreaming / PALACE OF DREAMING|Canon pano|translucent blue box slabs floating, stretched blue pano, pale checker floor, blown highlight|remove slabs, pano/floor fix|S2|
|8|phantom-marketplace / PHANTOM MARKETPLACE|Canon pano|flat purple-brown floor, giant yellow umbrella cone, striped primitive stalls, dark sparse bg|real market set, floor fix|S2|
|9|cape-jones-arena / CAPE JONES ARENA|Cape Jones|near-black sparse room, cracked brown floor, floating purple TV slab, red box left, purple line across top|real house set (builder geometry replaced), lighting|S1|
|10|cape-jones-halloween-beach / HALLOWEEN BEACH|Cape Jones|primitive colored slabs/cones/spheres on brown floor, glowing orange ball, purple ring line, no beach|real beach set, remove primitives|S1|
|11|t3-a / T3 RETRO: PAUL / BRYAN|T3 atlas|jumbled square puzzle bg (city fragments + black squares), flat brown colored floor|atlas tile mapping fix + floor|S1|
|12|t3-b / T3 RETRO: LAW / KUMA / PANDA|T3 atlas|jumbled grey/purple puzzle tiles + black squares, flat purple floor|atlas fix + floor|S1|
|13|t3-c / T3 RETRO: YOSHIMITSU / MOKUJIN|T3 atlas|jumbled green/black puzzle tiles, flat green floor|atlas fix + floor|S1|
|14|t3-d / T3 RETRO: XIAOYU|T3 atlas|jumbled neon puzzle tiles incl. solid green/purple squares, flat mauve floor|atlas fix + floor|S1|
|15|t3-e / T3 RETRO: HWOARANG|T3 atlas|jumbled sepia puzzle tiles, flat orange slabs in bg row, red cobble colored floor|atlas fix + floor|S1|
|16|t3-f / T3 RETRO: LEI|T3 atlas|repeated/jumbled teal puzzle tiles, flat green floor|atlas fix + floor|S1|
|17|t3-g / T3 RETRO: OGRE|T3 atlas|near-black, sparse jumbled red fragments, flat dark-red floor|atlas fix + lighting + floor|S1|
|18|t3-i / T3 RETRO: JIN|T3 atlas|jumbled tiles + big black/grey blank squares, flat blue-grey floor|atlas fix + floor|S1|
|19|t3-j / T3 RETRO: NINA / ANNA / GUN JACK|T3 atlas|near-black jumbled blue fragments, flat purple floor|atlas fix + lighting + floor|S1|
|20|t3-k / T3 RETRO: EDDY / TIGER|T3 atlas|jumbled blue/green puzzle tiles (sky fragments in wall), flat tan floor|atlas fix + floor|S1|
|21|t3-l / T3 RETRO: KING|T3 atlas|worst T3: mostly black bands, scattered cloud fragments, flat brown floor|atlas fix + floor|S1|
|22|t3-m / T3 RETRO: JULIA / HEIHACHI|T3 atlas|near-black jumbled green fragments, flat green floor|atlas fix + lighting + floor|S1|
|23|t3-n / T3 RETRO: XIAOYU / JIN|T3 atlas|jumbled mauve puzzle tiles + black rectangle hole center, flat purple floor|atlas fix + floor|S1|
|24|t3-t / T3 RETRO: GON|T3 atlas|jumbled teal/blue puzzle tiles (clouds in wall), flat olive-green floor|atlas fix + floor|S1|
|25|t3-u / T3 RETRO: DOCTOR B.|T3 atlas|near-black jumbled fragments, black diamond-plate floor|atlas fix + lighting + floor|S1|
|26|ur-stage003 / UR Arena 003|Urban Reign|camera in geometry: giant truck front fills frame, clipped/floating pieces, smeared textures|scale/origin/camera fix, atlas fix, clear fight space|S1|
|27|ur-stage004 / UR Arena 004|Urban Reign|camera in geometry: dark box room, floating slabs, near-black floor, jumbled props center|camera/scale fix, lighting, atlas fix|S1|
|28|ur-stage028 / UR Arena 028|Urban Reign|jumbled shelf/prop stack center, flat blue/black floor slabs, floating black boxes, bare walls|camera/prop placement, floor/wall materials|S1|
|29|ur-stage029 / UR Arena 029|Urban Reign|jumbled cart/machine prop center with bull skull, stretched curtain textures, plain brown floor|prop placement/scale, atlas fix, floor|S1|
|30|ur-stage030 / UR Arena 030|Urban Reign|blown pink/white floor, green boxes + confetti-textured prop center, gate/fence clipped at edges|exposure, atlas/prop fix, camera|S1|
|31|ur-stage031 / UR Arena 031|Urban Reign|blown white smeared floor, striped cylinder pillar center, jumbled shopfront fragments, black floor patches|atlas/floor fix, exposure, prop placement|S1|
|32|sunra / SUN RA — THE STARING SKY|Sun Ra boss|jumbled square puzzle bg, near-black purple floor with red glyph circle (circle itself reads intentional)|atlas/pano fix, floor lighting|S1|
|33|nm-raw / RAW IS WAR|No Mercy ring|red colored mat/floor, smeared stretched crowd, black void above, no Raw set/entrance|per-show set, mat texture, crowd fix|S2|
|34|nm-smackdown / SMACKDOWN|No Mercy ring|blue-grey colored mat, same smeared crowd, no set|same as 33, SmackDown identity|S2|
|35|nm-royal-rumble / ROYAL RUMBLE|No Mercy ring|purple colored mat, same crowd, no set|same, Rumble identity|S2|
|36|nm-wrestlemania / WRESTLEMANIA|No Mercy ring|brown/tan colored mat, same crowd, no set|same, Mania identity|S2|
|37|nm-king-of-the-ring / KING OF THE RING|No Mercy ring|brown-red colored mat, same crowd, no set|same, KOTR identity|S2|
|38|nm-summerslam / SUMMERSLAM|No Mercy ring|brown colored mat, same crowd, no set|same, SummerSlam identity|S2|
|39|nm-survivor-series / SURVIVOR SERIES|No Mercy ring|dark blue colored mat, same crowd, no set|same, Survivor identity|S2|
|40|nm-backlash / BACKLASH|No Mercy ring|dark red colored mat, same crowd, no set|same, Backlash identity|S2|
|41|nm-armageddon / ARMAGEDDON|No Mercy ring|olive colored mat, same crowd, no set|same, Armageddon identity|S2|
|42|nm-no-mercy / NO MERCY|No Mercy ring|purple colored mat, same crowd, no set|same, No Mercy identity|S2|
|43|nm-cage / STEEL CAGE|No Mercy|camera against cage mesh: diamond mesh fills whole frame, ring barely visible through it, blue mat|camera outside/inside placement fix, cage material scale|S1|
|44|nm-bar / BACKSTAGE: BAR|No Mercy backstage|dark sparse slab furniture on brown floor in black void, floating wall slab center, untextured|room shell + bar set, textures, lighting|S1|
|45|nm-boiler-room / BACKSTAGE: BOILER ROOM|No Mercy backstage|diamond-plate on every surface, blown lamps, near-black corners, floating slabs|camera in geometry check, per-surface textures, exposure|S2|
|46|nm-hallway / BACKSTAGE: HALLWAY|No Mercy backstage|blown white/yellow wash, diamond-plate walls, washed-out floor, geometry clipped right|exposure fix, per-surface textures, camera|S2|
|47|nm-locker-room / BACKSTAGE: LOCKER ROOM|No Mercy backstage|camera in wall/geometry right half, blown lamps center, diamond-plate floor, no lockers readable|camera placement, textures, exposure|S1|
|48|nm-parking-lot / BACKSTAGE: PARKING LOT|No Mercy backstage|near-black diamond-plate slabs, white platform slab, no cars/lines/lot readable|lighting (authored bake near-black), textures, set|S1|
|49|nm-lobby-glb / LOBBY|No Mercy backstage|camera in geometry: wall fills left half, jumbled diamond-plate slabs/stairs right, near-black|camera placement, textures, lighting|S1|
|50|void-grid / VOID GRID|extra|empty grey cracked floor to black horizon, grid lines, nothing else|sparse: intentional void or not, needs set/identity or label as test stage|S2|
|51|liminal-chamber / (no name label)|extra|ASSET MISSING banner, blown white void, faint ring only — stage did not load|land/fix GLB path, load-error gate, recapture|S1|

Counts: S1 30/51, S2 21/51, S3 0/51, clean 0/51.
Jumbled puzzle background: 16 (15 T3 + Sun Ra). Camera in/against
geometry: 11 (UR 6, cage, bar slab, locker, lobby, + boiler partial).
Colored/flat floor: 41+. Blown: helix, palace, hallway, locker,
ur-030/031, liminal. Near-black: tong-nou, octagonal, cape arena,
t3-g/j/m/u, parking, lobby, sunra floor.

## Evidence
- `audit/contact-51-original.jpg` (copy of Dec 26 contact sheet)
- `audit/zoom-01..09-*.jpg` — zoom sheets eye-checked for this table
- `audit/panel-51.jpg` + `your_files/western-heart-arenas51-dec26-every-panel.jpg`
- Individual frames: `wh-capture-dec26/out2/arenas/*.jpg` (51, 960x540);
  load log `wh-capture-dec26/capture-arenas2.log` (51 shots, liminal fetch fail)
- Prior audits read: arena-clean-dec25, exporter-fix-dec25,
  arena-lane3-dec26-verification, arena-merge-dec24 (your_files)

## Ranked fix order
1. liminal-chamber asset (only non-loading arena) + load-error gate.
2. T3/Sun Ra atlas tile mapping (16 arenas, one root cause) + per-arena floor.
3. UR camera/scale/origin (6) so fight space is visible at all.
4. NM backstage camera + per-surface textures + exposure (7), parking first.
5. NM ring per-show identity + crowd (10) — shape works, identity missing.
6. Canon/Cape real set dressing replacing primitives (10) + void-grid call.
Recapture 51/51 in-engine after each family fix; owner eye verdict per arena.
None of this moves any arena to Tekken 8 quality by itself — T8 arenas held 0.

— Muse Fringe
