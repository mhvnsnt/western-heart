# Opening Fight Scene — universal pre-fight basis (2026-12-24)

Owner naming: the Rin/Zui scene is an **Opening Fight Scene** — the
Tekken/Tekken 8-style pre-fight interaction right before a fight, universal
basis for every fighter — **not** a story movie cutscene. Story movie
cutscenes are realtime-rendered scenes built separately.

## Render law (owner)
Actual rigged 3D models, clean solid mesh + PBR like the source rigs.
No point-splat/molecule floating proof, no select-card image, no static
T-pose, never both facing screen — fighters face each other.

## System
- `game/js/opening-fight-scene.js`: shot grammar (establishing dolly,
  over-the-shoulder both ways, close-ups, low-angle crane, orbit, ease into
  fight framing), beats establishing → p2 intro → p1 intro → face-off →
  stance-lock → ROUND 1 → FIGHT control handoff, skippable to round 1.
- Fight flow: after versus-setup, before round-1 control; all 12 modes
  (arcade, versus, wrestling, story, training, survival, timeattack,
  treasure, team, qombat, surge, trader).
- Registry denominator: **83/83 fighters** universal stance-idle opening
  wired (84 roster ids minus Madelyn test rig); **bespoke intro
  action/line 2/83** (Rin, Zui — done template); bespoke owed 81/83.
- Held: T8 frame 43/43; T8 cutscene/pre-fight clip bytes 0 — clean-room
  Tekken grammar + held T7 stance clips, nothing proprietary claimed.

## Proof
Clean solid-triangle mesh render of locked Rin (Kunimitsu stance + creepy
smile idle) vs actual Zui Tripo (T7 Steve stance retarget, facing Rin):
`docs/proof/opening-fight-scene/` posters + mp4 + audit.json. Proof mesh
decimated for raster only; source GLB topology untouched. Software triangle
raster, labelled **not in-engine** — in-engine realtime capture owed, plus
bespoke intros 81/83 and voice lines (never TTS).

## Timing/camera audit + lock (owner question 2026-12-24)
Owner: why did the clean-mesh video speed to 2s and change camera angles
vs the last 13s video? Root cause was the **proof script only**: swapping
point-splat for solid mesh, it rendered 18 static-cut frames at 9fps
(2.000s, 960x540, establishing/otsP1/otsP2/fight only, no camera
interpolation, cuP1/cuP2/lowAngle/orbit dropped) instead of restoring the
approved beat list. **Game JS timing/camera did not change**: beats total
14.0s (2.4 establishing->otsP1, 2.6 otsP1->cuP2, 3.0 otsP2->cuP1,
2.0 lowAngle->orbit, 1.6 orbit->fight, 1.2 ROUND 1, 1.2 FIGHT), same 8
shot endpoints, smoothstep interpolation, step-in 10.0-11.6s.
Restored clean-mesh proof: 166 frames at 12fps = **13.833s**, 1280x720,
exact prior beats/angles/cards/dialogue/QTE/step-in (166 not 168:
per-beat int(dur*12) truncation, identical to the approved proof).
**Lock:** `TIMING_CAMERA_LOCK` in game JS + exact-beats test assertion.
No silent timing/camera change in game or proof; change only on explicit
owner instruction.

— Muse Cape

## Quality drop diagnosis + quality lock (owner 2026-12-24)
Owner: why did their quality drop? How does Tekken quality never drop, how
keep it from happening, restore source quality, never drop, lock, bake?
**Cause (proof script only):** the clean-mesh proof vertex-cluster decimated
Rin 4,972,983 -> 32,180 tris (0.65%) and Zui 1,992,010 -> 28,272 (1.42%),
downscaled 4096 textures to 1024 and sampled them per-vertex, flat
per-triangle colour/normal, normal+ORM maps ignored, no mip/AA, flat
ambient. Source GLBs and game code were unchanged — the models never
dropped, the proof render did.
**How Tekken never drops:** fixed baked LOD chain per character (LOD0
source topology, lower LODs baked once with measured error), full-res
textures + mip chains streamed, LOD selected by screen size so projected
error stays sub-pixel, and build budgets gated — quality is a pipeline
floor, not a per-proof choice.
**Lock implemented:** `game/js/quality-lock.js` QUALITY_FLOOR +
`assertQuality()` gate (proof >=350k tris/fighter close-up, 4096
base/normal/ORM, mip chain, per-pixel interpolation, SSAA>=2, no
point-splat/card) + LOD_CHAIN + bake registry; test
`game/tests/quality-lock.test.mjs` PASS and fails on the exact degraded
32,180-tri/1024px proof. Proof script enforces the same floor and exits
FAIL below it. Floor changes need explicit owner instruction.
**Bake:** LOD chain + quality manifest/hash gate baked into the approved
model package only — Rin (approved candidate)
`roster/rin/source/rin-quality-manifest.json` (source sha256 7c463ee8...,
approved GLB byte-identical, additive package). Zui is not an approved
bake candidate: `roster/zui/source/zui-quality-manifest.json`
manifest/runtime-lock only, no model bake. Runtime ooze/aura never baked.
**Restored proof:** per-pixel perspective-correct PBR, full 4096
base/normal/ORM + mips bilinear, TBN normal mapping, GGX/fresnel/ACES,
SSAA 2x, Rin 396,061 / Zui 385,516 proof tris, same timing/camera lock
166f/12fps/13.833s. Software raster labelled not in-engine; in-engine GPU
capture remains owed and is the runtime route in the lock.

— Muse Cape
