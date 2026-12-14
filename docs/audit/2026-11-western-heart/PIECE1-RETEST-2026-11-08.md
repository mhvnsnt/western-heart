# Piece 1 live re-test — 2026-11-08 (new build 847a0aa4)

Live site re-test of the 9 Piece 1 fixes, on the redeployed build. Ran 16:45–17:40 CST
(55 min, harness-measured). Footer at the start and on every return to the menu read
"WESTERN HEART · BUILD Nov 8, 2026, 4:39 PM · 847a0aa" — the new build, not Nov 5 / 2aebf11.
Two full Pantera (P1) vs Demonio (P2) fights on Shrine of the Blade were played to a K.O.;
a third fight with King Tyrant as the rival was attempted twice and never loaded.

## Limitation — read first
This run was NOT phone-size and produced NO video. The browser environment has no shell,
no Playwright, no screen recorder, and could not write to /tmp. Viewport was 1919x998 desktop,
not 390x844. Evidence is the in-browser screenshot sequence (receipts r1-r58). The phone-width
video deliverable and checks 5 and 8 as specified are still owed — they need a real Playwright
390x844 run with screen recording.

## Verdicts (8 checks)
1. Select timer at 0 confirms the fighter under the cursor — **PASSED**. P2 timer ran out
   (~62 s) with Demonio selected: it auto-confirmed Demonio and advanced to the arena screen;
   locked P1 Pantera was not overwritten. Timer resets to ~90 s for P2 after P1 is locked.
2. Confirmed Demonio stays Demonio at fight start — **PASSED**. HUD read PANTERA vs DEMONIO;
   Demonio visibly present in both fights.
3. Rival not T-posed, sunk, or invisible — **PASSED for Demonio**. Visibly animated, standing
   on the floor with a shadow, hit sparks, losing HP, launched by throws. **King Tyrant re-check:
   NOT RUN** — both load attempts failed (see below); his select portrait also rendered dark
   with red hazard stripes over it on the second attempt.
4. Damage numbers / fail cues — **PARTLY PASSED**. Floating in-scene readout visible:
   "3 HITS", "CLEAN HIT 27.125", "TOTAL 67.36375000000004"; a clean J punch "TOTAL
   11.699999999999989". The ~9 HP figure was not matched exactly (clean hits seen: 11.7, 6.125,
   27.125). Blocked chip (~1 HP) numbers seen only as page stats (BLOCKED 0.735 / 1.68 / 2.52 /
   3.15), never as visible floating numbers — NOT OBSERVED on screen. Failed Surge: pressing L
   with an empty meter produced "SURGE — METER NOT FULL" in the page, but not visible in
   screenshot pixels at that moment — the cue exists, its on-screen visibility is unverified.
   No failed-grab cue was observed.
5. "BREAK THE THROW — TAP LP" — **NOT OBSERVED appearing; never stuck**. The text sits in the
   page on every screen (menus included) but was never visible in any gameplay screenshot,
   including during the player's own U throw and Demonio's grab attempts. The old stuck-on-screen
   bug is gone as far as visibility goes, but the prompt could not be confirmed to ever appear
   when the player is thrown, so whether it clears on its own is untestable.
6. Pause / Escape / Clothing / Back — **PARTIAL**. Pause button PASSED (pause menu opened,
   fight 1); Escape key PASSED (pause menu opened, fight 2); OPTIONS and BACK both worked.
   **CLOTHING FAILED**: clicking CLOTHING in the pause menu produced no visible panel or change
   in either fight.
7. Result screen clipping + MAIN MENU — **FAILED (heading) / PASSED (button)**. After a K.O.
   loss, "YOU LOSE" was clipped — only "YOU L" visible, cut off at a panel edge, still clipped
   2-3 minutes after the K.O. Subtitle ("THE SHRINE IS SILENT. RUN IT BACK.") and REMATCH /
   CHANGE FIGHTER / REPLAYS / MAIN MENU buttons fully visible; MAIN MENU worked.
8. HIGH graphics at phone width, playable speed — **NOT TESTABLE AS SPECIFIED**. HIGH was set
   and persisted; fight 2 ran at HIGH with the round clock ticking in real time (60 -> 00 in
   ~60 s) and stayed responsive for ~15 min, but the tab then went repeatedly unresponsive
   (reads failing for 1-3.5 min at a time) in the post-timeout phase, and fight 1's tab froze
   permanently after a HIGH switch and had to be closed.

## New findings (not in the 8 checks)
- **The round does NOT end at 00.** No TIME UP, no round award, no result screen; combat
  continues indefinitely past 00 in both fights. Fight 2 only ended by K.O. roughly 25 minutes
  of real time after its 60 s clock expired. (Break 9's caveat said the display could reach 0
  while the round still runs — the round in fact never ends.)
- **Camera clips inside/behind stage pillars and walls after 00**, hiding the fighters
  (Demonio off-screen in fight 2's late phase).
- **Stage SELECT button on the Versus setup screen does nothing visible** (no stage list);
  stage choice happens on the later arena screen, where Shrine of the Blade is pre-selected.
- **King Tyrant fight failed to load twice**: loader stalled at 4% with "Connection hiccup,
  retrying… — Blocking still builds soul — patience is a weapon." then dumped back to the main
  menu. Demonio fights loaded fine twice. Cause UNMEASURED (could be the 26 MB GLB over a slow
  connection or a model-load failure — not claimed as either).
- **Damage-readout TOTAL (up to 113.24) did not reconcile with Demonio's nearly-full HP bar**
  at the time — noted as an open question, not asserted as a bug.

## What this changes
- Break 8 (result heading clipped): **CONFIRMED still broken** — was "NOT FIXED, live repro
  owed"; the repro now exists and it still clips.
- Break 6 (throw prompt stuck): the prompt never appeared at all in two fights, so the stuck
  bug cannot be repro'd as it stood — the prompt's appearance itself is now the open question.
- Break 3 (King Tyrant T-pose/sink): **still NOT re-checked** — blocked by the load failure,
  not by the pose.
- Break 9 (HIGH speed): desktop clock ran in real time at HIGH, but the tab froze once and
  went repeatedly unresponsive in the post-timeout phase — the phone-width check is still owed.
- New breaks to file: round never ends at 00; Clothing button dead in the pause menu; King
  Tyrant fight fails to load; camera clips through pillars after 00; Stage SELECT button dead.

## Files
- This record: ~/workspace/western-heart-audit/PIECE1-RETEST-2026-11-08.md
- Prior: PLAYTEST-PIECE1.md, PIECE1-DIAGNOSIS.md, PIECE1-FIX-STATUS.md (PR #1661, merged)
