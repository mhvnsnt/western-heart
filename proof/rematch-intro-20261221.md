# Rematch intro proof — 2026-12-21 (Lane 1, playable match stage 9/9)

Video: `proof/rematch-intro-20261221.mp4` (20s, 960x540, sha256
9d972ee5b3aba40a302a9de340e18edc9a7fee1b8011d77f3be6b96cd685f8bc).
Milestone frames from one headless run, viewed before claiming:
menu → VERSUS SETUP (Tekken GAME OPTION, fight count 1, round time 30s)
→ character select → arena select (Shrine of the Blade) → fight →
result (YOU LOSE, REMATCH) → rematch fight running fresh.

## The bug (why stage 9 was unproven)

Versus REMATCH called `_beginVersus(p1, p2)` with no stage.
`startFightViaStage` routes mode `versus` without `skipStage` to the
arena-select screen, so REMATCH parked the player on CHOOSE YOUR ARENA
and the rematch intro never played on its own. That is the screen the
2026-12-21 playable-match capture ended on — not a load timeout.

## The fix (`game/js/modes.js` only)

Rematch carries the arena just played (`game._stageId`) through the
existing resume path (`stage` + `skipStage`): same fighters, same
arena, straight to ROUND 1 — the Tekken rematch rule. Team-battle
rematch and the elimination next-fighter step-in carry the same arena
the same way. First-time versus still picks an arena; no model, bone,
sky, lighting, or colour changes; no WH system removed.

## Measured run (headless Chrome, localhost mirror of the live build
with the fixed `modes.js` overlaid; demo CPU both sides, Pantera vs
Demonio, Shrine of the Blade, Tekken-default KO rules, 1 round / 30s)

- t=63.0 arena select, lastVersus [pantera, demonio]
- t=181.1 fight running, stage shrine, HP 180/180
- t=433.0 banner FIGHT! (ROUND 1 intro), timer 30
- t=477.5 result YOU LOSE, DOUBLE K.O., wins 1-1, HP 0/0
- t=508.2 REMATCH clicked on result screen
- t=548.1 rematch fight running: round 1, wins 0-0, HP 180/180,
  timer 30, stage shrine — arena-select screen never appeared

Playable match: 9/9 stages proven headless with this fix. Owner phone
playtest remains the device check (frame rate, feel, announcer ear).

## Defects named

- Headless software rendering is slow-motion under shared-VM load;
  milestone frames, not real-time capture. No device frame-rate claim.
- Both fighters ended DOUBLE K.O. at 0 HP; result reads YOU LOSE
  (playerWon=false path), same as the earlier capture.
- Demonio attire1 404s on pages.dev; the workers.dev fallback served
  it through the mirror. Named for arena/roster lane, not fixed here.

## Tests

`node test/rematch-intro.test.mjs` — all ok (9 assertions).
