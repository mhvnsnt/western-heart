# Lane 1 handoff — playtest readiness — 2026-12-21

Owner order: "Do all of them" (all three progress-board next steps).
Lane 1 = board item 2 (playable match 8/9 → rematch intro) + item 1
announcer vocal-chain A/B ear verdict package + phone playtest taps.
Tekken base law applied: default match = Tekken KO/rounds/health;
pin/submission are match-rule/match-type only, never the default;
all Western Heart systems on top of Tekken stay intact.

## Done

1. **Rematch intro proven headless (9/9).** Root cause was a routing
   bug, not load time: versus REMATCH carried no stage, so
   `startFightViaStage` parked it on arena select. Fix in
   `game/js/modes.js` only (carry `game._stageId` through the resume
   path; team rematch + elimination step-in same arena). Proof:
   `proof/rematch-intro-20261221.mp4` + `.md` (measured state log:
   REMATCH clicked t=508.2 → rematch fight running t=548.1, round 1,
   wins 0-0, HP 180/180, same arena, no arena-select screen).
   Regression test `test/rematch-intro.test.mjs` all ok.
2. **Announcer A/B verdict package prepared** (not in repo; for chat):
   same line both ways, "This is gonna be a match to remember —
   fight!" (`match-to-remember-01`), source WAV hashes verified exact
   against `game/data/voices/announcer.json` (plain sha256
   2feefdc5…, chain 3bd5cc65…). Plain is default; chain toggle
   OPTIONS → Settings → ANNOUNCER VOCAL CHAIN, default OFF.
3. **Phone playtest taps** written in game terms (Tekken-default flow
   incl. REMATCH + A/B judging + what to report).

## Still owed (named, not hidden)

- Owner phone playtest + ear verdict (device proof; headless is
  slow-motion milestone frames, no frame-rate claim).
- Demonio attire1 404 on pages.dev (arena/roster lane).
- DOUBLE K.O. result reads YOU LOSE (playerWon=false path).
