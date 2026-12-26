# Tekken / Tekken 8 camera + missing systems audit — 2026-12-23

Clean-room: behavior from held code + observable Tekken grammar.
No proprietary camera data. Denominator = 24 systems below.

## Camera (this PR adds `game/js/tekken-camera.js` + test)
| System | Before | Now |
|---|---|---|
| Midpoint tracking / span dolly / FOV widen | wired (scene.js + fight-camera-math.js) | kept, mirrored pure |
| Level-follow (floor/balcony break) | wired | kept |
| Wall clamp / wall-break follow / occlusion fade | wired | kept |
| Impact shake | wired (scene shakeOffset) | event shake added |
| Throw close camera | missing | **added** (event shot) |
| Wall-splat camera dip | missing | **added** |
| KO slow-mo + zoom/orbit | partial (rage/V slow-mo only) | **added** KO shot |
| Intro camera | partial (stage-intros path + intro poses) | **added** intro shot |
| Outro/win camera | missing (victory pose only) | **added** outro shot |
| Pre-fight interaction camera | partial (versus-banter data, no camera) | **added** prefight shot, blends into fight framing |
| Replay camera | partial (recorder/player/FreeCam) | **added** deterministic replay cuts incl. slow close cut |
| Cutscene -> fight continuity | missing (video overlay only) | **added** blend-in/ease-out in director |
| Side-switch handling | implicit | explicit side bias, no snap |

Camera denominator: 13 — wired before 5, partial 4, missing 4;
after this PR 13/13 have code, live Arena hookup of the director
(event triggers from throw/wall/KO in game.js) is the owed step —
not claimed done here.

## Other Tekken systems (held/wired/missing, from repo audit)
Wired/held: Heat (Soul Urge rename), Rage + Rage Art slow-mo,
stage breaks (wall/floor/balcony), throws/chains, reversals,
training/punishment/combo trials, replay record/play/analysis,
ghost AI, photo mode, tournament, customization, announcer,
versus banter data, special style, frame-data practice panel.
Missing/partial: rollback netcode (online.js present, rollback
unverified), Heat Smash cinematic camera, KO cinematic beyond
slow-mo zoom, replay auto-highlights, ghost battle matchmaking,
Tekken Ball / side modes, story-mode in-engine cutscene camera
(video overlay only today), win-quote/outro dialogue camera.

— Muse Cape
