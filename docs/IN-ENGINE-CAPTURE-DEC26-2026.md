# In-engine capture Dec 26 2026 — Muse Fringe

PARTIAL: stepped stills + state log, not a frame-captured match video.
Software GL (SwiftShader) with Megami 316,278 tris + Okashii 353,434 tris
(scene 671,663) measured 12–329 s per screenshot and ~10 s per fight step,
so per-frame video capture of this pairing is impractical on this VM.
Existing smooth match video (Pantera vs Tobi) remains the movement proof;
device/GPU capture of Megami vs Okashii is still owed.

Owner instruction Dec 26 11:52 CST: "Go ahead man why do I have to say go
ahead and do something? Why do I have to tell you to do your job?" — run
the western-heart checkout/game, capture fixes in-engine Megami / Okashii /
arena / roster, proof, merge no-tap.

## Method

Real game (`game/index.html?demo=1&skipTitle=1&roster=all`), stage-test,
review-stage and deep-customization page in headless Chromium/SwiftShader,
virtual-clock stepped (`tools/proof-harness/vtime.js`), seeded RNG.
Remote asset worker + jsDelivr blocked, so every model/stage byte proves
the local main checkout, not a stale bucket. Capture-only renderer patch:
shadows off, pixelRatio 0.4, direct render. Labels live in this doc and
the arena contact sheet only, never burned into game frames.

Proof: `proof/in-engine-dec26/` (menu, VS, fight stance, review Megami,
review Okashii, editor character, editor moveset, arena contact sheet,
51 arena stills, capture-meta.json).

## What the capture proved

- Menu loads, roster=all, game object ready (`01-menu.png`).
- Megami vs Okashii Gyoza, BACKSTAGE: BOILER ROOM: VS cards correct —
  Megami So Real default (Flora hair, A2 outfit, gauntlets), Okashii
  baked monk (sash, blue dragon/cloud pants, wraps)
  (`02-vs-megami-okashii.png`).
- Fight runs: intro → fight, timeline chunks 0–4, Megami attacking
  `d/f+1,2` then `d/b+1+2`, Okashii sidestep → walk, HP 180/180 at
  chunk 4 (no contact yet in the stepped window).
- Second pairing run on OCTAGONAL SHRINE PAR-FANG: fighters visible,
  Megami `1+3` throw executing on Okashii (throwing/thrown →
  throwExec/thrownExec), hit spark visible
  (`02b-vs-octagonal.png`, `03b-fight-octagonal.png`).
- Review stage stance: Megami Jun stance, hair seated down back, A2
  fitted, no visible twist (`review-megami.png`); Okashii Feng stance
  clean, sash/pants/wraps seated, no holes visible
  (`review-okashii-gyoza.png`). OrbitControls now vendored (below), so
  review-stage boots instead of 404ing.
- Arenas: 51/51 stages load with 0 stage errors in stage-test
  (`arenas-contact-sheet.jpg` + `arenas/*.jpg`). Denominator is 51, not
  the older 49 (void-grid + liminal-chamber added since).
- Deep customization editor mounts in-engine: Create-A-Fighter 75 slots
  and Create/Edit Moveset 50 slots render, effects picker mounts,
  FightMan shelf heading reads "429 moves/animations selectable
  (shelved, not playable)", status ready
  (`deep-custom-character.png`, `deep-custom-moveset.png`).

## Defects found by running the game, fixed in this PR

1. `Game._tickHooks` was never initialized; ReplayRecorder/training
   attach threw "Cannot read properties of undefined (reading 'push')"
   in-engine. Fixed: constructor initializes `this._tickHooks = []`,
   `Game._update` fires hooks, replay/training consumers guard with
   `??= []`. Gate: `test/in-engine-capture-dec26.test.mjs`.
2. `game/review-stage.html` imported
   `three/addons/controls/OrbitControls.js` but
   `game/vendor/addons/controls/` did not exist — review stage dead.
   Fixed: vendored OrbitControls from three@0.160.0 (matches vendored
   three r160, MIT) at the importmap path.
3. Deep customization editors (75 + 50 slots, PR #2185) had no UI
   mount. Fixed: `game/deep-customization.html` renders both editors,
   mounts the hit/aura picker on both surfaces, lists FightMan shelf
   entries, saves profile; menu DEEP CUSTOMIZATION entry + route;
   `game/ui_sources.json` screen registered with teardown sources.
   Registry fetch is async so tabs/status/ready never block on it
   (character tab timed out before this fix).

## Defects found, NOT fixed here (named, on the board)

- Boiler Room fight camera sits inside stage geometry: fighters hidden
  behind diamond-plate walls in `03-fight-stance.png` (HUD/timer/names
  correct). No Mercy backstage stages need fight-camera/spawn framing
  per stage dims. Arena still itself loads fine in stage-test.
- Arena eye defects on contact sheet: liminal-chamber blown white,
  nm-cage camera inside mesh, nm-parking-lot near-black, T3 retro
  panoramas flat colour floors, Urban Reign stages camera inside
  geometry, cape-jones-arena sparse. None is Tekken 8 quality; T8
  arenas held 0.
- Pantera review capture failed locally: `roster/pantera/attires/
  leomon/model.glb` not in this sparse checkout and remote blocked by
  design. Model exists on main; not a game defect. Recapture with the
  roster path checked out or bucket allowed.
- Fight step cost in software GL is pathological (~10 s/step at
  671k scene tris). Real-device GPU performance unmeasured; Megami
  316k + Okashii 353k tris is the load to budget against.
- Known 404 noise, by design or named: versus-banter dynamic import of
  absent `intro-interactions.js` (caught fallback), optional T3 clip
  files absent per bank (walk_fwd replaced by embedded MegamiWalk),
  customization profiles absent.

## Percentages, with denominators

- Arena load: 51/51 = 100% load, 0 errors (eye quality separate, above).
- Editor slots mounted: character 75/75, moveset 50/50 rendered.
- FightMan selectable in editor: 429/429 heading verified in-engine.
- Roster clean unchanged: dynamic 19/83 = 22.9%, structural 83/83,
  selectable 85. This capture does not move clean; re-gate + owner eye
  still owed.
- Tekken wired 50/50 (PR #2181), T8/SF6 meshes/clips/arenas held 0.

— Muse Fringe
