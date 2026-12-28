# Western Heart lane C arenas — systems wiring + gate, Dec 27, 2026
— Muse Cape

PARTIAL, honest: arena systems are now wired and gated 51/51 in code.
Clean 0/51, Tekken-8 quality 0/51, owner eye owed 51/51, in-engine
recapture 51/51 still owed (docs/ARENA-EYE-DEC27.md). No arena is
claimed finished by this lane.

## What was actually broken
- `game/js/arena-registry.js` was dead code: no importer anywhere,
  and its PBR state was stale pre-#2171 ("procedural canvas floor /
  vertex-bake only on main") after the PBR lanes had landed.
- Liminal Chamber door round states (closed/ajar/open-light) were
  dead data in `arenas-void-grid-liminal.js`, read by nothing.
- Most arenas declare no camera; scene.js silently defaulted
  camDist 7 / camHeight 1.8 with no named profile to gate against.

## What landed
1. `arena-registry.js` rewritten current: denominator 51
   (13 explicit = canon 8 + Cape 2 + Sun Ra + Void Grid + Liminal
   Chamber; + T3 retro 15 + Urban Reign 6 + No Mercy 17; private
   T7 Mishima Dojo outside the 51), per-arena systems row =
   real-asset class, PBR state + PBR floor set, lighting
   (sky/fog/hemi/sun/rim/fill/grade/rig), collision
   (wallDistance/width/depth/halfDepth), spawns + spawn margin
   inside the walls, resolved camera (profile + camDist/camHeight/
   camPos, scene.js defaults named), round evolution (wall break
   via stagebreaks/stage-levels, declared floor/balcony drops,
   Liminal door states, persists whole match / reset new match),
   quality flags (clean false, tekken8 false, ownerEyeOwed true).
2. `stages.js` imports it, attaches `def.systems` to every STAGES
   def, and runs `assertArenaRegistry(public 51)` at load: an arena
   missing collision, in-wall spawns, camera, lighting, a real PBR
   floor set, round evolution, or a real-asset class (procedural/
   partial/unclassified) throws naming the arena + missing system.
   No procedural flat can ship silently.
3. `test/arena-systems-dec27.test.mjs` loads the real STAGES defs
   (THREE/loaders stubbed only) and gates: composition, systems
   51/51, procedural 0, ground circles = [liminal-chamber] only,
   Void Grid practice/no circle, Liminal interim CC-BY Daisie
   china-reskin GLB + door states, Map006 0/9 categories 0 bytes,
   wall-break evolution 51/51, floor/balcony drops exactly
   shrine/plains-of-chi-u/helix-palace, PBR floor map pinned to
   makeFloorTexture, gate fails loud on a planted flat arena and
   on denominator drift.
4. `proof/arena-systems-dec27/manifest.json`: 51 rows generated
   from the shipped defs through the registry (not hand-typed).

## Denominators (measured by the gate, Dec 27)
- Public arenas 51/51 wired; collision 51/51; spawns in-wall 51/51;
  resolved camera 51/51; sky/fog/hemi/sun lighting 51/51;
  real PBR floor set 51/51; round evolution 51/51; procedural 0/51.
- Void Grid = practice (grey grid, no ground circle, no PBR claim).
- Liminal Chamber = interim Sketchfab CC-BY (Daisie) china-dragon
  reskin GLB, ground circle allowed, door round states wired.
  Sparking! ZERO Map006: 9/9 categories identified, 0/9 held,
  0 bytes — needs owner PC install extract (ZenTools/umodel/FModel).
- Tekken 8 arenas held 0. Rin story arenas unmerged 6
  (#2117/#2124 chain). Clean 0/51, T8 quality 0/51, owner eye 51.

## Still owed / blockers
- In-engine recapture 51/51 on merged main + owner eye per arena
  (T3 floor TIM extraction 15, backstage rooms, entrance/crowd
  identity, Canon/Cape dressing, Sun Ra ridge — ARENA-EYE-DEC27).
- Map006 extract: no readable owned PC Sparking! ZERO install.
- T8 arena bytes: 0 held (Xbox encrypted / no PC extract).

0 deletions. [skip netlify] — Muse Cape
