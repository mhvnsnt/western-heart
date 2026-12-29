# Western Heart fight list audit — none 100% — 2026-12-28
— Muse Fringe

Owner verdict accepted: wired is not complete, none of the 21 is
100%. Complete = source data per move/character + visible/audible
in actual game proof video + owner eye/device. By that bar:
complete 0/21, owner-eye/device 0/21.

## Proof shown (real footage only)
- Fight-systems panel from real frames: visible 7 / partial 3 /
  no proof yet 11 of 21 in existing videos. Knockdown-audit video
  is stick-figure schematic, excluded, not proof.
- Presentation video replaced: actual in-engine footage only
  (menus, ROUND/FIGHT, ring/weapons, Inferno). Tekken intro / VS /
  crowd / cage segment: NO footage exists, owed fresh capture.
  WWE-picture panel struck as proof.
- Hit effects: real Pantera vs Tobi match video, sparks/KO visible.
- Megami vs Okashii fight video: does not exist, owed. Walk/moves
  video shown labeled no-fight.
- Customization editor video: does not exist; picker text slides
  only, editor capture owed.
- Arenas 51 individually shown named with verdicts (Dec 26 capture,
  pre-fix): 0/51 clean then; T3/wrestling/rest fixes merged after,
  recapture 51 owed before any clean claim.

## Exact gaps found
- Tracking/homing: engine wired, data empty. 62,316 moves:
  homing key 1, tracking 0, weakSide 0. T8 held 43/6,676 with
  homing icon 354, tracksLeft 196, tracksRight 198. Source-exact
  patch prepared 630 moves/54 files (homing 442, tracking 188).
  After patch homing 443/62,316, tracking 188/62,316, weakSide 0.
- Sound: zero combat-bus subscribers; tier names dead air;
  block/guard_break/throw/throw_break/wakeup never emitted;
  hit_launch unreachable (post-hit state). Patch prepared mapping
  13 names + emits. Guard-break state, paired-throw slam, AI
  whoosh still open after patch.
- Tech/wakeup: single invuln = strike+throw, tech roll
  unthrowable 16f (Tekken: throwable). Patch splits strike/throw
  invuln. Roll frames unenforced, rise kicks unselected, CPU
  never techs, ground-stance overrides tech.
- Weapons animations: defect proven on video — table/ladder float
  front, setup/climb statue, arms down, no grip. Root: prop-only
  animation, fighter never posed, carried pinned 0.85m floating.
  Verified carry/setup/ladder-climb source rows 0/183 (13 verified
  = rope climb + table lean only). Patch prepared: clip slots,
  held-bank pose scrub + IK hands on prop, seat at hands, busy
  blocks act. Apply + render gate owed.
- Remaining 16 systems: code paths exist, per-move/per-character
  source completeness and in-engine proof not established; no
  percentage claimed beyond wired.

## Inferno fire LOCKED
Owner approved current fire Dec 28: bake/lock approved default,
upgrade later optional only, never regress.
inferno-fire-renderer.js blob 2cc441512b45 (12,207 B),
inferno-fire.js blob fe2aeb959428 (7,603 B).

## Board movement
- Fight list: claimed 21/21 wired -> complete 0/21, proof visible
  7/partial 3/none 11, owner eye 0/21. Number corrected down.
- Tracking data 1/62,316 homing -> patch ready 443, not applied.
- Weapons anim statue defect named, patch ready, not applied.
- Arena clean 0/51 (Dec 26 capture), recapture owed.
- Roster clean 20/84 (Cape merge), candidates ceiling 24/84.

## Owed, ranked
1. Apply tracking/sound-tech/weapons-anim patches, CI, in-engine
   proof video per system (continuous match, contact readable).
2. Fresh capture: Tekken intro/VS/crowd/cage, Megami vs Okashii
   fight, customization editor, arenas 51 recapture individual.
3. Owner eye/device per system; percentages move only then.
Checkout execution-risk: no repo code run locally this lane;
audit via API text + existing footage. Plain owner yes to
process/run checkout unblocks local capture/render.

— Muse Fringe
