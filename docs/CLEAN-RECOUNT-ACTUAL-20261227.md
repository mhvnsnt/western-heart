# Western Heart — clean recount from actual data/models (2026-12-27)

**Owner question:** "You sure it's still just 19 of 84 clean? Are you just checking
what's on the board or are you checking the actual data and models?"

**Direct answer: the 19 was board-carried. This lane checked the actual data.**

- 19 comes from the 2026-12-22 dynamic gate (`proof/roster-rig-20261222/`,
  commit `c07be23f`, "clean 19/83 at 60Hz"): stance/walk/light sampled
  crush-stretch, ankle/knee/toe twist, handcuff, missing clips. It is not an
  owner-eye verdict and not every move — Deathfang passed that gate and the
  owner later rejected his hands/eye; Retsu passed it on the old 4,694-vert
  model that is still the main model today.
- The Dec 25 verify-clean-all registry says it plainly in its own summary:
  `dynamicCleanProven: "19/83 (prior board; not re-proven this lane)"`, and
  every fighter row reads `dynamicClean: not-proven-in-engine`.
- Denominator moved 83 → 84 when Okashii Gyōza joined; the numerator was
  never re-measured, so "19/84" was arithmetic, not a fresh count.

## What this lane measured (main `fa7b0eeb`, 2026-12-27)

Parsed main `game/js/roster-full.js` + `game/js/assets.js` MODEL_URLS without
executing repo code, range-fetched every fighter GLB header + JSON chunk from
raw main, and checked each model file's commit history since the Dec 22 gate.

- Roster: **85 entries = 84 fighters + Madelyn test rig (excluded)**.
- Structural, actual GLBs: **84/84** parse, skinned, joints ≥20, UV, weights.
  Tangent **0/84**; trailing bytes >0 on **18/84**; no NORMAL on bf-maime;
  Rin main model has 0 images / 20 joints (approved combined Rin is not the
  main model); Retsu main model is still the old 4,694-vert body.
- **Proven clean, model file unchanged since gate: 19/84** — retsu, pantera,
  phantom, skull, sakura, purplerain, nightwolf, negativo, yukihyo,
  mariposa-monarch, pond, tobi, kronos, deathfang, ryuji-rock, buffalo-bill,
  chordz, gashadokuro, aotsuki. Same files the gate passed, so the 19 stands
  for those files — gate-clean only, owner eye still owed.
- **Failed Dec 22, model changed on main since: 19** — rin, kai, chatur,
  ryusan, megami, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-finxsse,
  bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-onyx,
  bf-stick-up, bf-titan, bf-viper. Candidates only: never re-gated, **not**
  claimed clean.
- **New, never gated: 1** — okashii-gyoza.
- **Failed Dec 22, model unchanged on main: 45.** Their fixes, where they
  exist, sit in open PRs (rig-six, Onyx attires, Universal42, cards), not on
  main — that is why the number never moved.

**Honest range today: proven 19/84, ceiling 39/84** if every changed/new
model passes a fresh dynamic gate. Nobody knows the real number inside that
range until the 20 candidates are re-gated moving (stance/walk/light at
minimum, in-engine capture + owner eye to claim clean).

Registry: `game/data/clean-recount-actual-20261227.json` (per-fighter model
path/size/joints/verts/attrs, Dec 22 fails, commits since gate, category) ·
Gate: `game/tests/clean-recount-actual.test.mjs` ·
Proof: `docs/proof/clean-recount-actual/clean-recount-sheet.png`

— Muse Cape
