# WWE 2K26 → Western Heart, Tekken-style scope — Muse Fringe, Dec 27 2026

PARTIAL: presentation systems module + camera wiring + tests landed;
in-engine video of new shot states and weapons/Inferno gameplay
integration still owed (weapons/Inferno are designed + pure-logic
wired, not yet fielded in a match).

## Owner scope lock (Dec 27, verbatim intent)
- Western Heart is Tekken-style. Not everything WWE 2K26 — only
  things helping a Tekken-style game: camera/presentation, arena,
  wrestling modes. Style/gameplay/controls do not change.
- No WWE entrances. Fight start = Tekken start animation /
  character interaction, from Tekken.
- Crowd Tekken way, almost no crowd. Not WWE crowd.
- Lighting WWE. Rope physics WWE. Other helpful WWE stuff,
  Tekken-style, no style/control change.
- Inferno match stage: similar mechanics as Tekken-style arena hazard.
- Chairs/weapons/ladders/diving attacks on Tekken inputs.
- All WWE 2K26 weapons behaviour: climb ladder, stand/fight on
  top, dive, slam through table, thumbtacks, chairs etc.

## Held / missing exact
- WWE 2K26 code/files held: **0**. Owner copy is Xbox (encrypted),
  no readable PC copy, no buy made. Nothing copied.
- Community extraction route (for a future owned PC copy):
  CAK archives via CakeTools / Aurora Forge CAK Explorer (free
  2-Series), TheLab (arena/texture tools, needs Steam copy),
  entrance/victory camera+lighting profile editors, CLIPS/ADEFS
  animation editors. Route filed, not run — no PC copy to run on.
- Behaviour research held: 2K26 patch 1.07 presentation notes
  (broadcast camera selection, steel-cage camera collision,
  entrance framing, high-fall vertical tracking, interior
  camera, highlight-reel invisible-target fix), camera settings
  surface (cuts/dynamic/shake/replay), Inferno match rules
  (shared temperature meter, impactful moves raise it, carry to
  ropes + elimination struggle at full), Tekken 8 special
  introductions (paired dialogue/brief exchange, return to marks).

## Wired now (`game/js/tekken-presentation.js`, scene.js)
- Broadcast shot selection: tekken-wide default, broadcast-wide
  (wrestling ring, wide span), cage-broadcast-outside /
  cage-close-inside, inferno outside/inside, interior
  (backstage), high-fall-track, tekken-intro, replay-close.
  `Arena._broadcastShot` updated per frame in scene.js.
- Camera cuts gated: presentation events only, min shot age,
  never mid-exchange (Tekken readability).
- High-fall vertical tracking wired into fight camera Y.
- Camera shake-low default wired into `Arena.shake`.
- Interior camera clamp (backstage bounds + clearance).
- Replay/highlight target: invisible fighters never selected.
- Tekken intro plan: special-interaction vs intro-poses,
  no entrance, skippable, round-start marks.
- Crowd profile: Tekken minimal (0 canon/backstage, 0.15
  sparse distant wrestling ring). Existing No Mercy sprite
  crowd remains only where already held; not the default look.
- WWE lighting profile values (key/fill/rim/truss/canvas
  evenness/surround darken) for wrestling/cage/Inferno arenas.
- Rope physics spring (deflect/store/rebound/damped settle).
- Inferno hazard logic: shared temperature, move-class gains
  (light 1 … signature 33, finisher 100), flame height,
  finish-ready at full + near flame + grabbed.
- Weapons on Tekken inputs (1/2/3/4): 1+2 context interact
  (pickup chair/weapon, climb ladder, set table, pour
  thumbtacks), holding 1 swing / 2 overhead / f+1 thrust /
  3 throw / 4 drop, ladder u/d move, 1/2 strike on ladder,
  1+2 top grapple, f+3/f+4 ladder dive + top-rope/barricade/
  apron diving attacks, b,b dismount, table-slam and
  thumbtack-slam hazard damage.
- Tests: `test/tekken-presentation-dec27.test.mjs` pass local.

## Still owed (board)
1. In-engine video: broadcast shots, cage near-wall ease in
   motion, high-fall track, Tekken intro interaction.
2. Field weapons/Inferno in match: prop meshes (real assets,
   no procedural stand-ins), ladder/table/tacks state in
   game loop, Inferno arena stage + flame wall, announcer
   calls. Animations from held Tekken/wrestling banks first.
3. Apply WWE lighting profile + rope spring to wrestling
   arena builders; crowd density reduction pass.
4. Tekken special-intro pairs authored per rival pair.

Sources: support.wwe2k.com patch 1.07; DualShockers/Operation
Sports Inferno guides; TheGamer Tekken 8 special interactions;
Aurora Forge / TheLab modding tool listings.

— Muse Fringe
