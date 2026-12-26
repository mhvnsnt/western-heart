# Story / Opening runtime hookup — 2026-12-25

Lane: STORY/OPENING only. Stacked on `opening-fight-scene-20261224`
(PR #2141 merged into that stack, **not on main**).

## Reconciled stack (measured 2026-12-25)
- Opening stack: #2127 → #2131 → #2133 → #2137 → #2138 → #2141
  (merged into #2138's branch; checks SUCCESS 10 / SKIPPED 1) →
  #2164 Void Grid/Liminal (open, instruction-gate + verify-deliverables
  failing). Opening branch is ahead 57 / behind 51 vs main — merge to
  main is a reconcile job, green-only, not done here.
- Story stack: #2111 Rin canon/story (→main; instruction-gate +
  budgets failing), #2112 camera (→main; instruction-gate failing) →
  #2116 runtime → #2122 cutscene systems → #2126 fix (each
  instruction-gate failing). Arenas #2117 → #2124 unmerged.
- Gap found: opening/cutscene runtime existed but **nothing in fight
  flow consumed it** — `modes.js` never imported it.

## This change
- `game/js/story-opening-runtime.js`: one seam joining Opening Fight
  Scene + Tekken cutscene system + Rin story flow.
  - Bespoke next batch REGISTERED (13, story order): pantera, sakura,
    kinpo, awapop, kingtyrant, star, phantom, skull, zen, gyou,
    demonio, diablo, dio. Actions derived only from held
    `game/data/voices/<id>.json` direction/base + held stance-idle;
    line candidates quote held intro-01 verbatim with status
    (placeholder-subtitle-only / teardown-unverified / Pantera
    verified grunts, no spoken line). Candidates never enter spoken
    beats. No invented canon lines.
  - `planOpening()` / `planStoryFight()` / `attachStoryOpening()`.
- `game/js/modes.js`: `_beginVersus` and `_storyFight` now attach
  `opts.openingFightScene` / `opts.storyCutscene` before
  `startFight(...)`. Pure data; renderer consumption still owed.
- `game/tests/story-opening-runtime.test.mjs` gate.
- Proof: `docs/proof/story-opening-runtime/` timeline PNG + 7s MP4 +
  audit.json — **diagram only, not in-engine**, no model/card/splat.
  Actual rigged-model proof remains `docs/proof/opening-fight-scene/`
  under the 13.833s timing/camera lock (untouched).

## Denominators (honest)
- Universal opening stance basis: **83/83**.
- Bespoke intro DONE: **2/83** (Rin, Zui). Registered next batch: 13.
  Bespoke owed after batch: **68/83** (acting + line verdict + voice).
- Rin story: chapters **11** (0–10); fight slots **25** measured from
  #2111 data (13 first-half bouts incl. Sha×3/Kai×2/Assembled +
  12 expanded second-part fights); cutscene slots **22**
  (prologue + pre/post ×10 + ending); built **1/22** (Fight 1
  BYOU/Zui). Note: this measured count differs from the "20 fights"
  shorthand in lane context — data wins, owner can re-scope.
- RIN Mouth Slime + locked aura: exact, runtime-only, untouched here.
- Void Grid arena placeholder: #2164, untouched here.

## Blockers
- Voice: **owed for every line, never TTS** (owner recordings /
  approved real voices; placeholder text is not canon).
- Owner line verdicts for the 13 candidates.
- In-engine renderer consumption of the plan + realtime capture
  (actual rigged models, clean mesh PBR) — not claimed here.
- Stack merge to main: green-only; instruction-gate/budgets failures
  on the story stack and 51-commit behind-main drift owed reconcile.

— Muse Cape
