# Inferno specialty arena — fire system upgrade — Muse Fringe, Dec 27 2026

Owner rules: not literal WWE; our systems/mechanics; fire: bigger
impact = bigger flame, smaller impact = smaller flame; try better
fire visual/physics; Tekken-style inputs/controls.

## Audit: current merged PR #2222 (main 5c8eacb, via GitHub API read)
`game/js/tekken-presentation.js` Inferno section, exact:
- `infernoAdd(temp, moveClass)`: discrete table light 1, medium 3,
  heavy 7, launcher 10, throw 12, dive 14, signature 33,
  finisher 100 (one move = instant full meter — literal-WWE shape).
- `infernoFlameHeight`: linear 0.8 + temp/100*1.7 m, one global value.
- `infernoFinishReady`: temp>=100 AND nearFlame AND grabbed only.
- `hazardDamage('inferno-flame') = 999`.
- Gaps vs owner rules: no impact magnitude (damage/speed/fall),
  no local flame, no burst/decay/wind, no visual/physics contract,
  no Tekken throw-break/struggle/escape, and per PR body it is
  pure-logic only — not fielded in a match (no stage/loop wiring).

## Staged improvement (this pack, own code, tests run)
- `game/js/inferno-fire.js` — continuous `impactEnergy(damage,
  speed, fallHeight, wallSplat, floorSlam)`; 16 local segments
  with spring burst (surge/overshoot/settle, neighbours share);
  global heat rises slowly and DECAYS unfed; sqrt heat curve;
  `flameVisualParams` renderer contract (instanced particle rate,
  buoyancy rise, curl turbulence, sparks, light intensity/colour
  temp, smoke, heat haze, wind lean, white-hot core) all scaled
  by the same height as gameplay — visual == truth.
- Tekken inputs only: any hit feeds fire by impact size; 1+2 near
  flame = flame throw, f/b+1+2 directional, defender breaks with
  matching 1 / 2 / 1+2 (Tekken throw-break); escape = b,b / sidestep
  out of burn radius. No new buttons, no mash minigame.
- Outcome: hazard KO only thrown through a segment actually
  roaring (height >= 2.15 m AND heat >= 62, throw not broken);
  otherwise burn DoT scaled by height; normal HP KO unchanged.
- Proof (own sim): energies jab 3.4 / heavy 12.5 / launcher+fall
  32.2 / dive+wall 58; single-impact peak flame jab 0.70 m vs
  dive+wall 1.56 m; test `test/inferno-fire-dec27.test.mjs` PASS.
  Panel: proof/western-heart-inferno-fire-dec27-panel.png
  (diagram of sim numbers, NOT in-engine footage — labelled so).

## Exact held / not done
- NOT merged, NOT pushed: staged files only (no checkout code run;
  audit via GitHub API/docs). Landing = copy staged `game/js/`,
  `test/`, `docs/` into repo on a lane branch, PR, merge gate.
- In-engine still owed: Inferno stage mesh + flame shader/particle
  renderer consuming `flameVisualParams`, game-loop wiring
  (hit events -> infernoImpact with real damage/speed/fall,
  per-frame infernoStep), throw/burn state in match logic,
  camera inferno shots already in PR #2222, in-engine video proof.
- Tuning numbers are first-pass, owner eye on in-engine video decides.
- Legacy PR #2222 functions left untouched until replacement lands.

— Muse Fringe
