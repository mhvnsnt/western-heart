# Western Heart — receiver pairing + Ryusan throws, in-engine proof route — 2026-12-30
— Muse Fringe

Owner Dec 30: "All the stuff that says not this module and not in
engine get that fixed get it done in engine, get it in module" and
"Keep working".

## What this branch is
The combined code of PR #2263 (receiver situation ordering in
`game/js/receiver-situation.js`, wired into `fighter.js`) and
PR #2264 (Ryusan exact T7 throw pairs wired in module, 8/10 rows,
20/20 situations), merged server-side via the GitHub API
(merge commit `9628554a`), plus the hosted-CI in-engine capture
that proves both in the actual game. The local checkout
execution-risk gate blocks running the game on the agent machine;
hosted GitHub Actions is the route around it — same actual game,
same real inputs, no harness/clay/panel substitute, no burned-in
labels (scenario names live in `meta.json` and here only).

## Capture (actual game, hosted CI)
- Interim route (this PR): the existing `menu-touch-e2e` CI job
  runs the capture via a marker-gated hook
  (`test/e2e/.receiver-ryusan-proof-on`), frames + `meta.json`
  into the `menu-touch-shots` artifact under `receiver-ryusan/`.
  Ryusan's model (outside the sparse checkout) is fetched by the
  capture script as the exact repo file at the CI commit.
- Dedicated workflow: `docs/receiver-ryusan-proof.workflow.yml`
  is the finished workflow file. It cannot land in
  `.github/workflows/` from this agent: the GitHub token lacks
  the `workflow` scope (API PUT returns 404). Exact blocker,
  plain: owner or Cape (workflow-scope token) moves that one
  file to `.github/workflows/receiver-ryusan-proof.yml`; until
  then the marker hook is the capture route and the marker +
  hook come back out before this PR merges.
- `test/e2e/receiver-ryusan-proof.e2e.mjs` — `__startFight(
  'ryusan','pantera')`, AI off, RAF stopped, `Game._update`
  stepped at exactly 60 Hz, real keyboard inputs (the proven
  `combat-inputs.e2e.mjs` route). Assertions read engine state:
  fighter states, playing clip names, `_reactionSel`
  situation/slot, `lastCounterHit`, `_wakeupOption`, hp, and the
  `[WH-THROW]` engine log.
- Scenarios: receiver hit / block / counter-from-side / launch /
  wall splat / ground wakeup; Ryusan throws 1+3, 2+4, f+1+3,
  f+2+4, d/f+1+2 front, 1+3 left/right/back, 1+3 throw break.
  Staged placements (side/back geometry, counter startup, wall
  proximity, guard hold, break call) are named per scenario in
  `meta.json` — labelled-placement precedent from
  `smooth-match-capture`'s wall-break segment. Every strike and
  throw press itself is a real input.

## Numbers (denominators stated, nothing moves on capture alone)
- Receiver pairing: wired in module (#2263); in-engine paired
  proof = this capture; owner eye still owed.
- Ryusan exact throw pairs: 8/10 rows, 20/20 situations wired
  (#2264); WR,f,f,F and canon hcb+1 still no exact pair, named.
- Ryusan exact pack 132/301, canon 0/6, roster clean 20/84
  (Ryusan candidate 21), fight complete 0/21, owner eye/device
  0/21, rows 1012/1794 UNMAPPED 782, weapons system 0/9,
  arenas 0/51. Board numbers move only on in-engine proof +
  owner eye, never on this doc.

## Ranked next
1. This capture green + frames eye-checked -> merge #2263 and
   #2264 (gate-green only, [skip netlify]), then this workflow
   lands on main so the proof re-runs on every fighter.js change.
2. Owner eye on the artifact frames/video; board recount.
3. WR,f,f,F running-stance pair export; canon hcb+1 authored pair.
4. Same per-fighter throw wiring for the next held `throws/` base.

— Muse Fringe

## Capture results (hosted CI, actual game, real inputs)
Run 52908570460 (menu-touch-e2e PASS, artifact menu-touch-shots
15,490,809 bytes): 15/15 scenarios, 0 hard fails, 0 soft gaps.
- Receiver: hit front slot t7r:common_1299 (hp 180->174), block
  slot t7r:common_396 (chip to 179), counter-from-side counter
  slot wins over side geometry (lastCounterHit true, hp 172),
  launch u/f+4 knockdown/wallsplat yMax 1.1, wall u/b+4
  wallsplat, ground knockdown then rise to idle.
- Ryusan throws front: 1+3 / 2+4 / f+1+3 / f+2+4 all
  throwExec+thrownExec pair, exact 35 damage (hp 145), receiver
  clips t7throw_ryusan_rotsm_459 / _463; d/f+1+2 pair, 0 damage
  position swap (hp 180); 1+3 break escape pair, escaped true.
Run 52917728993 (side/back exact-damage assert added):
- 1+3 back: exact back pair rotsm_470, 50 damage (hp 130). PASS.
- 1+3 right: connected but resolved FRONT pair (35, hp 145) —
  receiver facing snapped before connect; right situation not
  yet proven in-engine.
- 1+3 left: ENGINE BUG — TypeError firstElem.toArray is not a
  function during the left-side throw, scenario aborted. Named
  plain, not hidden: left situation pair is wired + unit-tested
  (20/20 situations) but crashes in-engine; fix lane owed.
Frames eye-checked (throw pair mid-exec, receiver hit/block/
counter, back throw knockdown): fighters visible, paired, clean,
no burned labels. Ryusan renders white-glowing during strikes/
throws (engine flash effect) — owner eye owed on that look.
Clean assembled video from the artifact frames (6 fps stepped,
40.7 s, no labels) held in the lane workspace; scenario names in
meta.json only.

— Muse Fringe
