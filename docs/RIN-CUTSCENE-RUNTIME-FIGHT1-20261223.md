# Rin cutscene runtime — intro → Fight 1 BYOU/Zui (2026-12-23)

Owner: build cutscene runtime today, intro → fight 1, Tekken camera into
fight, dialogue/interaction, Tekken 8 quality from the start.

## Built
- `game/js/rin-cutscene-runtime.js` — pure timeline state machine, 8 beats /
  21.0s: prologue-card (49 DAYS) → face-assembly (eyes/nose/mouth) →
  arrival BYOU liminal chamber → Zui line → Rin line → stance-lock →
  announcer ROUND 1 → FIGHT (control=true).
- Camera: `TekkenCameraDirector` (PR #2112) intro/prefight event shots,
  each blended from live fight framing and easing back into it — cutscene
  camera settles into fight camera, no black/load cut. Measured max
  per-frame camera jump 0.337 units at 30Hz (continuous, no teleport).
- Dialogue canon from RIN-CUTSCENE-INTERACTIONS-20261223.md (PR #2111):
  ZUI "You look like the hangover of a god." / RIN "You are the sickness
  I lived. Drink with me or move."
- Skip lands directly in fight with continuous camera.
- Test `game/tests/rin-cutscene-runtime.test.mjs` PASS locally (phases,
  lines, control handoff, camera continuity, skip).

## Stack / honest owed
- Depends on PR #2111 (canon/data) + PR #2112 (tekken-camera.js); merge
  green-only after those. Runtime imports `./tekken-camera.js`.
- Arena/game-loop hookup (feeding dt + positions, rendering cards/lines,
  announcer audio) not yet wired in game.js — runtime + proof only.
- Proof video is a software composite of the timeline (portraits + liminal
  chamber), labelled not in-engine. In-engine capture owed.
- Voice lines not recorded; subtitles only.

— Muse Cape
