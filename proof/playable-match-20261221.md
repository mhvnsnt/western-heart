# Playable match proof — 2026-12-21 (lane A, items 2+6)

Video: `proof/playable-match-20261221.mp4` (4:45, 960x540, sha256
06c320c5e2ed89cd081b1ce700e0372a5d5e359485a5153fce4496f284ad42d3).
Also delivered to the owner as
`~/workspace/your_files/western-heart-playable-match-20261221.mp4`.

## What the video shows (one match, start to finish)

Versus 1V1, demo CPU both sides (`?demo=1`), P1 PANTERA vs P2 DEMONIO,
Shrine of the Blade, first to 2 rounds, 60s rounds. Chapter labels are
burned in. Video times (approx): title/main menu 0:03, versus submenu
0:24, versus setup/rules 0:25, character select 0:44, P1 picks Pantera
0:49, P2 picks Demonio 1:14, arena select 1:33, VS screen ~1:45-3:00
(loading), ROUND 1 / FIGHT ~3:03, DOUBLE K.O. round 1 ~3:33, final
round, DOUBLE K.O. 2-2, result YOU LOSE ~4:01, REMATCH clicked 4:04.

State log (capture clock): menu t=180.6, character-select t=250.1,
stage-select t=412.8, fight-intro t=706.5 (pantera:180 vs demonio:180,
banner ROUND 1), FIGHT t=716.9, round 1 DOUBLE K.O. t=834.3 (wins 1-1),
round 2 FIGHT t=847.4 (both match point, sudden-death announcer),
round 2 DOUBLE K.O. t=1384.1 (wins 2-2), result screen YOU LOSE
t=1566.7, REMATCH clicked t=1576.4.

Announcer clips heard/logged playing (owner recordings, no fake voice):
gettin-groovy, here-they-come, round-1, fight, times-up, sudden-death.
To-record slots (final-round, game-over, champion, character-select,
stage-select, versus, match-point) are wired and silent until recorded.

## Method (exact)

Headless Chrome for Testing + CDP screencast against a localhost mirror
of the live build (https://western-heart.pages.dev) with this branch's
edited files overlaid (announcer/game/main/menus/modes + manifest), so
the video proves the branch code on the real models/arena/HUD. Boot is
sped x20; frozen loading gaps are capped at 4s per frame so the video
is watchable; audio is the real game audio, sliced proportionally to
the capped timeline (sync is approximate, not sample-exact).

## Defects named (not hidden)

- Headless software rendering under heavy shared-VM load: fight frames
  are sparse/slideshow-like in stretches; this is capture starvation,
  not a claim about real-device frame rate. Owner play-test is the check.
- Fight load took ~283s headless (throw-pairs phase); rematch load did
  not reach intro within 420s headless, so the video ends on the rematch
  loading screen. Rematch itself is wired (button + flow), not proven
  to intro in this capture.
- Both rounds ended DOUBLE K.O. on the wall timer with both at 0 HP;
  result reads YOU LOSE on a 2-2 draw (playerWon=false path).
- you-lose/continue/continue-count clips 502'd through the capture
  mirror at that moment (verified 200 on pages.dev after); those lines
  are silent in this video. Placeholder log lines, no fake voice.
- One pageerror in capture: jukebox wrapper called unbound
  `music.pickTrack` on victory (this.library). Fixed in this branch
  (`prevPick = origPick`, bound) + regression test.
- Demonio attire1 model 404s on pages.dev (game/-only publish); the
  workers.dev/github.io fallback served it. Named for the arena/roster
  lane; not fixed here.
- Audio sync approximate (see Method); chapter label for fight-intro
  lands on a loading frame due to frame starvation.

## Tests

`node test/match-flow-menus.test.mjs` — all ok (7 to-record slots
silent/no fake voice, recorded fight call plays, wiring, arcade
CONTINUE?/GAME OVER, no double announcer, jukebox bound-pick).
`node test/announcer-pack.test.mjs` — all ok.
