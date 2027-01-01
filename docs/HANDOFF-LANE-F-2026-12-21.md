# Handoff — Lane F (Western Heart shortfalls) — 2026-12-21

## Ordered
Boss addendum 2026-12-21 14:06 CST: solve every honest
limit/shortfall/blocker 100%, not left noted; research every blocker
same motion, top free route, community decrypted/decoded/extracted
sources; only his decision/money/voice may remain, named exactly.
Lane F items: (1) Julia throws empty, (2) Armor King + Kuma throws not
held, (3) 9 reconciliation files missing, (4) ungated contact pair
rotsm_843|rotsm_844, (5) count-out + wrestling pose clips if not
covered by lanes B/E. Stage under wh-laneF/stage preserving repo
paths; flag movesets/t7 + anim/t7 overlap "land after lane3 merge,
rebase on its versions". No live browser/repo writes by lane.
Boss order 2026-12-21 14:10 CST: all documents/work pushed to repo so
other agents pick up seamlessly; handoff doc inside stage/docs/;
nothing local-only. Parent lands each staging tree as it completes.

## Delivered (all inside stage/, repo paths preserved)
- docs/LANE-F-SHORTFALLS-2026-12-21.md — full per-item solution record.
- docs/HANDOFF-LANE-F-2026-12-21.md — this file.
- teardown/.../Julia/Julia-throws.csv (17 rows, was 0),
  Armor-King/Armor-King-throws.csv (39 rows, was not held),
  Kuma/Kuma-throws.csv (10 rows, was not held).
- game/assets/movesets/t7/ — 12 overlays: julia 168, armor-king 164,
  kuma 197 (throws appended), asuka 139, bob 174, bryan 173,
  devil-jin 141, heihachi 124, jin 146, king 158, shaheen 100,
  yoshimitsu 378 (9 reconciliation built), INDEX.json (50 fighters,
  8,215 moves, built on lane 3's staged INDEX).
  OVERLAP: land after lane3 merge, rebase on its versions.
- tools/anim/t7_throw_release_gate.py — release-segment gate, PASS
  (contacts 85/86 + release-verified 1/86 = 86/86).
- game/js/wrestling-systems.js — CountOut system added (v1.1.0-laneF).
- test/wrestling-countout.test.mjs — 11 checks PASS.
- game/assets/anim/t7/wrestling-pose-clips.json — exact held-clip pose
  map (57 submission-lock pairs, pin-cover down-throw pairs).
  OVERLAP: anim/t7 path, land after lane3 merge.
- proof/laneF-20261221/ — release-seam-sheet.png (viewed),
  release-gate.json.txt, countout-test.txt.
- PR-BODY.md at wh-laneF/PR-BODY.md (gate format) + MANIFEST with
  SHA-256 per staged file at wh-laneF/MANIFEST-laneF.txt.

## Verified how
- Throws: geppopotamus.info T7 frame data Ver.5.00/5.01 fetched and
  read 2026-12-21 (Julia/Armor King/Kuma throws tables), command/
  escape cross-checked vs T7 movelist tables; stale conflicts named
  and resolved to the newer version in the lane doc.
- Reconciliation: TheBigTuna upstream frames-json fetched via GitHub
  connector read (9 files + akuma calibration); conversion reproduces
  held akuma overlay exactly (150 raw -> 120, sequence identical);
  own validator pass over staged overlays: 12 files, 2,062 moves,
  0 hard failures; CSV column check pass.
- Release pair: own FK measurement on held clips (skeleton QA sheet
  viewed: grip -> last contact f196 -> flight); gate tool PASS with
  seam deltas 0.005/0.116 m, segment min gap 0.509 m separating.
- Count-out: unit test run PASS (ticks 1..10, reset, single, double,
  determinism, announcer slot). Lane B/E staging checked first —
  neither covered count-out, no duplication.
- Baker: absent from every staged file (name check in manifest step).

## Shortfalls and disposition
- None of the five items remains open. Remaining, owner-only:
  to-record-count-out voice line; owner device playtest.
- Landing order is the only sequencing constraint: movesets/t7 and
  anim/t7 paths land after lane 3 merge, INDEX rebased on lane 3's
  landed version (this tree's INDEX already includes lane 3's staged
  counts as its base).
- Game.js count-out hook is specified exactly in the lane doc but not
  applied to game.js in this tree (game.js is another lane's surface;
  hook is 3 small insertions named there). WrestlingMatch/CountOut
  module + test are complete and landable as-is.

## Next steps
1. Parent lands this staging tree (after lane 3 for overlap paths).
2. Landing lane applies the game.js count-out hook per lane doc.
3. Owner records to-record-count-out (+15 named lines), device
   playtest; board item 3 contacts -> 86/86 gated, item 4 count-out
   slot -> system, overlays 41 -> 50 fighters / 8,215 moves.
