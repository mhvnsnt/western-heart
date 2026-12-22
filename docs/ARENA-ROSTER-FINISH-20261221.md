# Arena + roster finish wave — 2026-12-21 (board items 5 + 7)

Base: main `f1c2661` (PR #1949). Owner: board to 100, nothing hostage.
Proof: `proof/arena-roster-finish-20261221/` (video 27.0 s, stills,
`ur-atlas-report.json`, `roster-glb-probe.json`), eye-checked.
Software-render proof only — in-game capture still owed; percentages
below move only on the measured denominators stated.

## Urban Reign textures 6/6 (was 0/6)

Decoder recovered legit: Redux Editor 0.5 zip re-pulled from
Jasonafex/urban-reign-redux release v0.5.0, SHA-256
`883387a9d3b78e7c38270697dfe46ddc72dc4958b062bbdb7e1c86f32cc3f7ef`
— exact match to the held copy recorded in
`teardown/urban-reign/redux/UR-STAGE-MISSION-DECODE.md`. Stage PPKs
from `teardown/urban-reign/ppks/stages/` (hashes match that doc).
Export = Editor `meshes.load` (per-draw sampler + index ranges +
decoded texture PNGs), packed into one atlas per stage, UVs remapped
per draw, OBJ face groups `g draw<N>_tex<sampler>`:

| stage | textures | draws/groups kept | tris kept/total | south-wall cut |
|---|---|---|---|---|
| stage003 | 135 | 909 | 30,559/36,953 | 5,341 |
| stage004 | 103 | 806 | 21,595/22,769 | 1,174 |
| stage028 | 93 | 591 | 15,420/16,117 | 697 |
| stage029 | 98 | 1,350 | 47,050/49,442 | 1,083 |
| stage030 | 52 | 678 | 16,675/20,757 | 2,723 |
| stage031 | 75 | 847 | 25,498/28,017 | 2,350 |

Texture decode errors 0/556. Room clip: far sky shell dropped
(x ±26, z −22..16, y −2..18 centroid clip) plus camera-side south
wall cut (centroid z>4.5, y>0.4, |x|<14) — the flat wall that filled
the fight camera. Fight floor centre measured at origin on all 6
(floor-triangle centroid median ≈ 0,0,0), so no rescale/offset.
Wired: `def.map = assets/stages/ur/<ppk>_atlas.png`, lit standard
material + atlas + vertex-color bake, `alphaTest 0.35` for PS2
alpha pages. Fail-loud atlas path unchanged.

## No Mercy darkness fix

Root cause measured: N64 vertex colors are the final lighting bake;
the lit Standard material re-lit that bake under the dark arena rig
and double-darkened it. Fix: unlit `MeshBasicMaterial`
vertexColors for the arena GLB (ROM presentation, same as the OBJ
path). Software proof on arena_raw: mean luminance 16.1 (lit) →
69.4 (unlit). Crowd: held ROM sprites already wired on ring arenas
(11/17; backstage no crowd by design), shown in proof still.

## Remaining 5 stages (49 = 44 real-asset + 5)

Named exactly: `shrine`, `tong-nou`, `cape-jones-arena`,
`cape-jones-halloween-beach`, `sunra`. Exact real-asset routes,
sources verified held 2026-12-21, none faked as done:

- shrine / tong-nou: canon-original stages (Eastern Mind teardown
  holds 6 lands; shrine/tong-nou are not lands). Route: authored
  pano from held bitmaps — `teardown/eastern-mind/prologue-ending/`
  (Tong-Nou) and `stage-6-octagonal-shrine-par-fang/` (shrine),
  same pano-wh pipeline as the other 5 canon lands.
- cape-jones-arena: `mhvnsnt/cape-jones:3d-assets/living_room.blend`
  verified held (92,000,015 B); route is the documented export in
  `stages/cape-house/STAGE-SPEC.md` (Blender GLB → builder swap,
  recliner empty, palette locked).
- cape-jones-halloween-beach: CC0 beach prop GLBs over the existing
  set (builder comment route); no held beach kit in repo yet.
- sunra: Mars floating-head model from God Molecule held material
  as the sky body; planets/orbits stay authored canon.

Arena denominator now: 49 unique, duplicates 0, fail-loud 11/11,
real-asset 44/49, UR geometry 6/6, UR original textures 6/6,
NM darkness fixed in code, crowd sprites on ring arenas.
Not 100% until the 5 above land real assets + in-game capture.

## Roster

Live GLB probe (Worker/Pages range fetch of GLB JSON, 2026-12-21,
`proof/.../roster-glb-probe.json`): 84/84 default models reachable,
joints ≥15 on 83/84 in the final run (demonio hit Worker 429
rate-limit that run; measured 73 joints / 28,793,068 B bucket copy
in the run before), embedded clips 43/84 (bank stance/walk is the
in-match path for the rest).

- bf-maime: bones 58 measured (3,008,124 B, Pages 200) → manifest
  updated; rigged+stance-proven 81/84 → **82/84**.
- bannon: bones 58 measured (4,203,544 B, Worker 206); bank bound
  `bannon: 'king'` in MOVESET_MAP (same body/bank as bf-bannon;
  Jeffry base has no decoded bank). Stance capture still owed —
  manifest stance stays false, not claimed proven.
- madelyn: bones 170 measured (3,827,096 B, Worker 206), 5 meshes,
  0 embedded clips. No base/moveset by canon design ("her canon is
  the owner's to write later; nothing invented") — stance unproven
  until the owner names her base. Exact blocker, not a code gap.
- Dynamic cleanliness: `tools/anim/roster_dynamic_gate.mjs` landed
  (crush/stretch edge ratio, holes, leg twist via leg_gate,
  handcuff arms, facing==velocity on walkFwd, through
  clay_render.buildFighter = createInstance + bound bank clips).
  **Not yet run for all 84** — no clean % claimed until
  `node tools/anim/roster_dynamic_gate.mjs --all` output lands.
  Roster: selectable 84/84, rigged+stance-proven 82/84,
  dynamic clean unmeasured. Not 100%.

## Byou / demonio stale reconcile (measured)

- byou `roster/byou/attires/attire1/model.glb`: repo = Pages =
  25,878,588 B exact, 79 joints, clips Battle_Idle/Idle/Skill_01/
  Skill_03. Worker (bucket) 404 — bucket copy upload still owed
  (B2 credentials not in this lane; upload exact repo bytes to
  `roster/byou/attires/attire1/model.glb` in western-heart-assets).
  Full-site host loads him local-first today; non-CF hosts do not.
- demonio `roster/demonio/attires/attire1/model.glb`: repo
  28,717,952 B vs bucket 28,793,068 B — bucket is stale by
  +75,116 B and OVER_CAP remote-first serves the stale bytes on
  the full site. Exact fix is bucket re-upload of repo bytes;
  no candidate order can serve exact bytes today (Pages 404 over
  25 MiB cap, jsDelivr 403 over 20 MB). Named, not papered over.

## Ranked next

1. Run dynamic gate --all in a full checkout; fix named fails.
2. Bucket re-uploads: byou (missing) + demonio (stale).
3. Bannon stance capture; owner names Madelyn base.
4. Cape-house GLB export; shrine/tong-nou panos; beach CC0 kit;
   sunra Mars head. Then in-game arena capture for item 5.
