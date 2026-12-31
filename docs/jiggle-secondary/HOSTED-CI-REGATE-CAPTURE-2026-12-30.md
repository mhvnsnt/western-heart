# Western Heart lane B — hosted-CI re-gate + solid jiggle capture route — 2026-12-30

PARTIAL: route landed and dispatchable; no number moves until a run
artifact is eye-checked by the owner. Clean stays 20/84, jiggle driven
41/84, 43/84 no secondary bones (rig authoring owed).
— Muse Fringe

## Verified state (GitHub API, read-only, Dec 30 evening CST)

- Main `04c9b85c` Ryusan exact audit 132/301, throws 0/10.
  Jiggle wiring is on main (`bb61e603`, PR #2259): `game/js/jiggle.js`
  + springbones in `integration.js`, driven 41/84 (soft 37/84, hair
  8/84, tail 3/84, accessory 4/84, cloth 2/84), 43/84 no bones.
- Open drafts: #2263 receiver wiring (checks green, dynamic skipped),
  #2264 Ryusan throws 8/10 rows (instruction-gate + game-unit-tests
  red at last check). Neither is this lane; neither merged here.
- Dynamic re-gate run 52868116536: `dynamic` job cancelled, never
  picked up; `actions/runners` total 0. The oracle-gpu lane is dead
  until a runner registers. `test/roster-cleanliness-gate.mjs
  --dynamic` also refuses without `WH_TELEMETRY_JSON` (harness not
  wired), so that WebGL telemetry gate cannot pass anywhere today.
- Local checkout failed the execution-risk check again this session:
  no repo code was run locally, nothing captured locally, no old
  panel/point-splat proof re-shown (point-splat stays UNUSED as
  owner proof).

## The hosted route (this PR)

`docs/jiggle-secondary/lane-b-regate-jiggle-hosted.workflow.yml`
(template; activation = move to `.github/workflows/` — the agent
token has `repo` scope but no `workflow` scope, API PUT to
`.github/workflows/` returned 404 on Dec 30, so this lane cannot
activate it itself), dispatch only,
ubuntu-latest, sparse blob:none checkout (repo is ~30 GB, full
checkout is not viable hosted):

1. `regate`: sparse code + `tools/anim/ci_sparse_models.mjs` expands
   the checkout to exactly the measured fighters' default + donor
   GLBs, then `tools/anim/roster_dynamic_gate.mjs` measures through
   the game's own `buildFighter` path (stance/walkFwd/light, crush/
   holes/twist/handcuff/facing==velocity). Default fighters
   `ryusan,rin,megami,tobi,star` (Ryusan candidate 21 untouched
   approved, Rin 22, ankle-14 near-miss set is reached with
   `fighters=all` = 84, madelyn test rig excluded by the gate).
   JSON + log uploaded as `lane-b-regate-proof` even on measured
   failure; job goes red on gate failure, never fake green.
   This is CPU skinning math, distinct from the oracle-gpu WebGL
   telemetry gate, which is unchanged.
2. `jiggle-capture`: actual game `game/index.html` in headless
   Chromium/SwiftShader (menu-touch-e2e hosted pattern, Playwright
   1.64.1), `tools/proof-harness/fight.mjs` Megami vs Tobi — both in
   the driven 41/84 set (Megami breast+ears, Tobi breast/butt/hair/
   ears/tail) — solid models, HUD fight scene, no burned-in labels,
   12 frames + console.log/state uploaded as
   `lane-b-jiggle-inengine-proof`. Page errors or missing frames
   fail the job after upload. Jiggle wire test runs first.

## Exact blocker + plain yes

Hosted dispatch needs no local execution and is the route above.
Still blocked without the owner's plain yes: running/processing the
local western-heart checkout on this VM (serve `game/`, stepped
capture, local tests, Blender rig-bone authoring for the 43/84).
Plain yes wording that unblocks it: owner says yes to process/run
the western-heart checkout. Until then, hosted artifacts + owner
eye are the proof path, and clean 20/84 does not move.

## Ranked next

1. Dispatch this workflow (both), eye-check artifacts frame by frame,
   land the measured JSON/frames + board update in a follow-up PR.
2. `fighters=all` re-gate for the full 84 denominator incl. ankle-14.
3. Rig-author secondary bones for the 43/84, closest-done first,
   on owner plain yes for local checkout processing.
— Muse Fringe
