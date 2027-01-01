# Pantera Wave 1 — weights + positioning: PROOF

**Date:** 2026-11-29. **Branch:** `godwithin/wiring-20261126` (proof commit on top of
`68ce78a7`, the Wave 1 file pull). **Model source:** the APPROVED files from main
(`54cf05f4`) — `pantera-weights-v2.glb` + the 4 rigged attires. **NOT** the pre-repair
`pantera.glb` (the model-identity audit lane proved that file is the pre-repair skin).

**Proof video:** `pantera-wave1-proof.mp4` — 960x720, 24 fps, 48 s. The lane watched it
whole (11 spot-checks across the timeline) and watched every key still with its own eyes.

**Method:** the game's own loader (`game/poselab.html`, T7 King bank), headless Chromium,
6 attires x 5 poses (idle/walk/punch/kick/hit) at yaw 0/90 + a 12-angle turntable for
Classic idle and kick. A BEFORE run was done against the pre-fix files in a staging copy
only (staging `assets.js` was pointed back at the old files, then restored).

## Verdict table

| Attire | Weights | Position / facing | Evidence |
|---|---|---|---|
| A1 Leo Man (`pantera-leoman`) | PASS — stretch 4.0–6.8 | PASS — feet on ground, facing +Z | 30/30 measures identical to Nov 27 |
| A2 Leopard King (`-cdn`) | PASS — stretch 9.15–9.31 | PASS — facing +Z, feet on ground | idle 0.022 / knees 127.9/110.6 |
| A3 Classic (`pantera-weights-v2`) | PASS — kick stretch 51.8 -> 19.4, idle 40.6 -> 10.0 | PASS — facing +Z, feet on ground | tear + strap shards GONE (own eyes) |
| A4 Snow Leopard (reweighted) | PASS — idle 22.2 -> 10.0, kick 41.3 -> 19.4; feet 20 cm under floor -> on floor | PASS — facing +Z (no facing-table entry; renders facing right anyway) | blade-arms + floating gloves GONE (own eyes) |
| A5 Crimson Rage (rigged) | PASS — was ZERO skinned meshes, invisible | PASS — renders, measures clean | retarget failed on every pose BEFORE; clean AFTER |
| A6 P2 (rigged) | PASS — was ZERO skinned meshes, invisible | PASS — renders, measures clean | same as A5 |

**All 30/30 AFTER measures reproduce the Nov 27 validation (`after/results.json`) exactly**
— every minY, knee angle, stretch value, and bank (`t7_king`).

## What the BEFORE run proved (pre-fix files, staging only)

- A3 Classic kick: trousers tear open over the thigh, boot straps fly off the shin as
  red shards (stretch p99.9 51.78).
- A4 Snow Leopard idle: arms stretched into long black blades to the floor, gloves and
  armbands floating detached, boots detached (stretch 22.15; punch minY -0.203).
- A5/A6: `createInstance: ZERO skinned meshes — fighter will be invisible!` and
  `retarget failed` on every pose. They could not fight at all.
- A2 BEFORE file (`model-refit.glb`, 32.6 MB) could not be staged locally (proxy
  truncates + quota wall); its before-state is in the pushed Nov 27 before sheets
  (`docs/proof/2026-11-27/pantera-attires/before/`).

## Known honest limits (carried, not hidden)

- A3–A6 stretch p99.9 is 7.6–19.4 in kick (trousers) vs the 2.5 gate — no visible tear.
- Foot/ToeBase/Spine2/Shoulder carry no weight (boot does not flex at ankle).
- `fingers_symmetric` Thumb3 validate FAIL (inherited skeleton).
- Feet dip 3–4 cm under floor in punch/kick/hit (game grounding, not skin).
- A5/A6 tail rigid to Hips. Throws not checked.
- Idle head turn: the T7 stance leaves the head turned ~30 deg to the figure's left in
  idle (in the bind pose too, per the identity lane). That is the clip/pose, not the
  weights — if Idle itself must face dead forward, that is Wave 2 posing territory.
- Back views are dark (front-only lighting in poselab). Not a model defect.
- Snow Leopard has NO facing-table entry in `model-facing.json` (falls back to the feet
  cue) — it renders facing right anyway.

## DEFECT 1 (Wave 2 dependency, recorded per the 12:04 CST fold-in)

The brawler sim never runs: `Brawler.begin()` calls `resetFightState()`, which sets
`paused=true + running=false`, and nothing in the brawler path ever unpauses — Pantera's
pos freezes at spawn, no enemies spawn, timer stuck at 60, screen a black void (HUD
only). The one-line fix (`paused=false` in `Brawler.begin()` at `state='play'`) is on the
branch as commit `cf85799a`; a dedicated fix lane is verifying it + tracing the black
void. Wave 1 scope is unchanged; the Wave 2 fight proof depends on that fix lane.

## Files

- `pantera-wave1-proof.mp4` — 48 s proof video (sha256
  `904458c69b9e0cd4d71754e9de210e13f558dc554ac4a2b71ae89421984bcf6e`)
- `results-after.json` — 30 measured rows, bank `t7_king`, 0 errors on rows
- `results-before.json` — BEFORE run (A2 skipped: file not staged; A5/A6 retarget fail)
- `frames/` — key stills: before/after pairs (Classic kick, Snow Leopard idle) + the
  six-attire AFTER montage + Classic idle/kick turntables
- Full frame sets (60 after + 30 before stills, 44 + 32 turntable frames) and the
  driver/video script live in the lane workdir
  `~/workspace/_wh-core-finish-pantera-20261129/proof/`.
