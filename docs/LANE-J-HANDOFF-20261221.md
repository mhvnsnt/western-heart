# Lane J handoff — menus 6/6 + roster gate close (2026-12-21)

PARTIAL headline: menus gate 6/6 proven and roster selectable 84/84
verified on main; two named items remain outside this lane's trees —
(1) dynamic cleanliness (crush/twist/handcuff/holes, facing==velocity)
is lane D's running lane: 10/84 sampled in wh-laneD staging at read
time, not duplicated here; (2) moveset field 83/84, named gap
`madelyn` (model present), lane D models lane. Nothing else missing
in lane J scope.

## Ordered
Boss 2026-12-21 14:20 CST: menus all done, wired, proven — close
5/6 to 6/6. Roster last two landed 84/84 selectable (byou/zen,
PR #1944) — verify against main, close any remaining gate. Tekken
base, visual cards joystick+A/B/X/Y no text dumps, proof viewed,
PARTIAL shortfalls first, solve 100%. Avoid B/D/G/lane-3 trees.

## The unproven 6th, identified
Board item 6 (`docs/PROGRESS-BOARD-2026-12-21.md`): "6/6 wired, 5/6
proven; 7/7 menu announcer slots silent, to-record; the 6th mode
proven only when its slot/owner check lands." Denominator = Lane A
assignment (PR #1939): character select, choose fighter/style,
versus, ladder, continue/game over, announcer trigger slots. The
6th is announcer trigger slots. Lane B's staged 26/26 Tekken flow
(wh-laneB/stage) and open PR #1948 (DRAW/countdown/pickup code,
proof video still in progress, self-check unticked) were read and
not duplicated: lane J touches none of their files.

## Delivered (additive only)
- `game/js/menu-gate-j.js` — 6-surface census, 7 silent-slot check
  (silence with no pool = no fake voice/TTS; recorded clip picks up
  through the same trigger, in-memory, pools restored), visible
  CONTINUE countdown stepper 10..0 → GAME OVER, visual-card +
  joystick/A/B/X/Y renderer.
- `game/menu-gate-j.html` — on-screen gate page wiring the module to
  the real `AnnouncerDirector`; cards tappable, slot pickup and
  countdown shown live.
- `test/menu-gate-j.test.mjs` — 27 checks: routes real in shipped
  game, slots wired in announcer table, silence+pickup, gate 6/6,
  roster 84/84 unique, byou/zen in and not SELECT_HIDDEN, model
  84/84, moveset 83/84 named `madelyn`, Baker absent.
- `proof/laneJ-menus6-roster84-20261221/` — 3 screenshots + test
  output.

## Verified how
Main read via connector: HEAD `1a8013f` (#1946), roster #1944 merged
`a736425`, rematch #1943 merged. `game/js/select-screen.js` on main:
SELECT_HIDDEN = {jin_soul, doc-frank-machine-shop} only — byou/zen
selectable. Test run on overlay of main announcer/select + held
roster/index/modes: all ok (27 checks, output staged). Headless
Chromium screenshots viewed: 6 PROVEN cards + pad; slots silent →
pickup 7/7 chips; CONTINUE? 7 ticking. First test run caught a real
defect (slot cooldown blocked re-check) — fixed with cooldownMs:0
in the gate check, re-run green.

## Roster gate counts
Selectable 84/84 (main, #1944 proof + this recount); ids unique
84/84; model 84/84; moveset field 83/84 (`madelyn` named, lane D);
dynamic cleanliness 10/84 sampled by lane D (byou/zen rows clean:
faceDot 0.99–1.0, nan 0, feet bbMinY 0; retsu faceDot negative and
phantom/gyou/pantera/demonio <0.8 in D's sample — D's fixes, not
claimed here). Board item 7 selectable line can move 82/84 → 84/84;
clean-proven stays unmeasured until D's gate completes.

## Next steps
Land stage tree (additive, 0 deletions); coordinator reconciles with
PR #1948 before merge (same 6th-surface proof, different files);
lane D finishes dynamic gate + madelyn moveset; lane G records the
7 slots — pickup already proven, no code change needed.
