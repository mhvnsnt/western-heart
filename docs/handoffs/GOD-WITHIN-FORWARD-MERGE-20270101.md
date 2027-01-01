# God Within forward-merge — lane record (2027-01-01)

PARTIAL RECORD — merge is the owner's call; this branch ends mergeable,
proven playing, one yes from landing. Nothing here claims the merge.

Owner order 2027-01-01: "Bring God Within current and prove it plays."
Branch godwithin/wiring-20261126 sat dirty since 2026-11-30 (head
5d0ec8e7, heartmind defect 3 fixed, PR #1861 draft). Main moved 1141
commits past the merge-base (dc28ffaf) through December.

## What landed on the branch

- 57ef2b52 merge: forward-merge main@377921a6. 22 overlap files resolved
  keeping both sides (fighter.js: December T7 throw-escape branch plus
  the branch no-break-data fallback; mainmenu.js: December card set plus
  branch card thumbs; rolypolys-hub.js: branch el() wrapper fix kept;
  portraits manifest + select-screen + KNOWN-PLACEHOLDERS: December
  truth, byou/zen unhidden, ryuji placeholders retired). Deletions named
  in the commit: game/assets/portraits/ryuji.png,
  game/assets/portraits/draft1/ryuji.png, game/data/voices/ryuji.json
  (renamed to ryuji-rock.json, already on main).
- 1261366a test: December title screen (PRESS START) boot tap in
  godwithin/heartmind e2e mirroring menu-touch; godwithin unit fixture
  current (85 roster entries, none model-pending, byou playable).
- 63ff1bc9 test: same boot tap in menu-art e2e.
- 58f9c0fa docs: SHA-256 verification manifest for the 53 Nov 29
  pantera-wave1 proof frames; PARTIAL declarations on the three God
  Within design docs (right-first-time).

## Proof it plays (CI, this branch)

- godwithin-e2e SUCCESS: menu -> STORY -> GOD WITHIN card -> select ->
  rung intro -> fight -> death -> LSD dream (+20 shards) -> reincarnate
  -> Banabana hub -> sail -> vessel pick -> reborn rung. Frames viewed:
  GOD WITHIN card in the STORY rail, Pantera vs Tou at Shrine of the
  Blade, DEATH IS NOT THE END reincarnate screen.
- heartmind-e2e SUCCESS on 63ff1bc9 (game code identical to later
  heads; later commits are docs/test only): Pantera kill proven
  21:43Z, Tou kill proven 21:57Z, player inFrustum throughout, PASS.
  One later run flaked: Pantera player died with zero kills on a slow
  runner (screenshot timeouts throughout); Tou kill proven again.
- game-unit-tests, menu-touch-e2e, menu-art-e2e, rig-guard,
  material-gate SUCCESS; canon-names SUCCESS (November infra failure
  gone); instruction-gate, clobber-guard, deletion-guard, coverage,
  ui-sources, pr-safety, pr-status-board SUCCESS.
- right-first-time SUCCESS after the manifest + PARTIAL fix.

## Owner-hand items

- no-deletion-guard fails until the owner adds the approved-deletion
  label (the three deletions above). Owner-only by design.
- The merge of PR #1861 itself, and un-drafting it.
