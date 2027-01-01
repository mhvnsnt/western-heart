# Western Heart lane 4 — arena exporter fix land + all-49 PBR/lighting — Dec 25, 2026
PARTIAL: captures are software-labelled, not in-engine; in-engine recapture 49/49 and owner verdict still owed; Tekken 8 arenas held 0. Last-5 PBR first, all-49 floor PBR applied. — Muse Cape

— Muse Fringe

## UNFINISHED board (Western Heart)
1. Announcer 100% — ear verdict chain on/off owed.
2. Full match — smooth proof direction approved; owner device playtest owed.
3. Tekken moves — Pantera throws APPROVED PERFECT; wiring 50/50 in PR #2050, not main.
4. Wrestling systems — in match; device playtest owed.
5. Arena — 49 arenas, NONE Tekken 8 quality (T8 arenas held 0, honest).
   This lane lands the exporter/builder root fix + real PBR/lighting
   below. In-engine labeled recapture 49/49 + owner verdict owed before
   any arena counts as finished.
6. Menus/modes — wired; real-screen proof owed.
7. Roster/models clean — selectable 84/84, clean 19/83 = 22.9% main.
   Okashii bake #2158 blocked. Megami/Dio/Chatur/Charger/Burger open.

## Root cause (measured, both bugs)
1. Builder (`game/js/stages.js` buildNoMercy): unlit
   `MeshBasicMaterial({vertexColors:true})` (`nmMat`) created but NEVER
   ASSIGNED. Meshes kept the GLTF lit Standard material; interior
   PointLights re-lit the authored vertex bake into blown beige.
2. Exporter (`tools/stage-arena-pull/convert_nomercy.py`): `.vc` bytes
   are sRGB display values written raw as `byte/255` into glTF
   `COLOR_0`, which is linear. Every color washed beige under the sRGB
   output transform. Docstring falsely claimed "linear".
3. Missing half: all 17 No Mercy GLBs shipped 0 images / 0 textures.
   Vertex color alone can never look finished. Named node groups
   (lockers, tank, curtain, ramp...) and tiling UVs survive — that is
   the texture-pairing route used here. No flat procedural shapes.

## Landed this lane [skip netlify]
- Exporter sRGB->linear fix + all 17 No Mercy GLBs re-exported
  (COLOR_0 fixed in place; geometry/UVs/names untouched). Last-5 first:
  Boiler Room, Hallway, Locker Room, Parking Lot, Lobby — fixed hashes
  match the Dec 25 morning lane exactly, then rolled to the other 12.
- Builder assigns material per named piece: real PBR detail set
  (detail diffuse + normal + roughness, Poly Haven CC0 1k) by surface
  class — concrete / brick / metal / wood / fabric / asphalt — over
  the authored vertex bake (bake carries albedo, detail carries
  surface). Arena-prefix tokens stripped before classifying, or every
  boiler-room piece reads "boiler" and every parking piece "asphalt".
- All-49 floor/platform: procedural canvas floor replaced with real
  PBR sets per floor kind (stone=concrete, sand=sand, scorched=rock,
  metal=metal plate, dream=marble, dark=asphalt), stage tint lifted
  toward white so it grades the diffuse instead of crushing it.
  Shared sets live once in `game/assets/stages/pbr/` (9 sets x
  diffuse/detail/normal/roughness).
- Lighting rebalance: interior points 7->4, parking streetlights
  30->18 (they were blowing out the bake; PBR needs shape, not glare).
- White ground-ring edge markers removed (T3 Retro, No Mercy,
  Urban Reign builders). Canon set-piece rings (Shrine trim, Par-fang
  sigil ring) are dressing, kept.

## 49-arena treatment table
- Canon Lands 8 (Shrine, Tong-Nou, Tree of Life, Plains of Chi-U,
  Octagonal Shrine Par-fang, Helix Palace, Palace of Dreaming,
  Phantom Marketplace): PBR floor/platform + existing pano/set
  dressing. Pano upgrade + in-engine capture owed.
- Cape Jones 2 (Cape Jones Arena, Halloween Beach): PBR floor;
  house/beach set dressing is still builder geometry — real-asset
  replacement owed, not claimed done.
- Tekken Retro T3 15: PBR floor, ground ring removed, decoded atlas
  shell unchanged. Atlas upgrade + capture owed.
- Urban Reign 6: PBR floor, ground ring removed, atlas shell
  unchanged. Capture owed.
- Sun Ra boss 1: PBR floor. Capture owed.
- WWF No Mercy 17: exporter fix + named-group PBR + light rebalance
  + ground ring removed. Software captures in
  `proof/arena-lane4-dec25/` (last-5 panel + all-17 panel).
  In-engine recapture owed.
- Private-only T7 Mishima Dojo is extra, not in the 49, untouched.

## Proof (honest limits)
- `proof/arena-lane4-dec25/last5-panel.jpg` — Boiler/Hallway/Locker/
  Parking/Lobby after fix+PBR, labeled.
- `proof/arena-lane4-dec25/nomercy17-panel.jpg` — all 17 labeled.
- `proof/arena-lane4-dec25/pbr-sets.jpg` — the 9 real diffuse sets.
- Captures are software renders of the held GLBs with the landed
  detail sets + lambert approximation. They are NOT in-engine and NOT
  Tekken 8 quality. Ring-arena captures omit builder ropes/crowd/
  clean mat; Steel Cage GLB is one post polygon (builder cage adds
  the walls). Parking Lot bake is near-black authored; PBR detail
  cannot invent light the ROM did not bake.
- No repo code was run from a checkout in this lane (fresh clone
  failed the execution-risk check); edits were made as text against
  origin/main and syntax-checked, GLBs fixed with lane tooling,
  landed via GitHub API. In-engine proof is therefore still owed.

## Ranked next
1. In-engine labeled recapture 49/49 (last-5 first), owner eye verdict.
2. Cape house/beach real-asset set replacement; Canon pano upgrade;
   T3/UR atlas upgrade — same PBR method, captures per arena.
3. PR #2124/#2117 (Cape arena v2) overlap this lane's floor/PBR work:
   rebase onto this, keep only what captures prove, do not merge blind.
4. T8 arenas held 0 (Xbox encrypted); SF6 frame data only. No buy
   without owner money word.

— Muse Fringe
