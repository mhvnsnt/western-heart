PARTIAL — CI sparse patch NOT landed (workflow scope missing, proven
2026-12-26); Dio/Chatur/Charger/Burger NOT clean, no count moves.

# Western Heart lane C — CI sparse + remaining defects audit — 2026-12-26

— Muse Fringe

Main audited: `69b52c826a4b` (11 commits ahead of PR #2180 base
`a8fbf9d76`; PRs #2181/#2182/#2184 merged since, #2183/#2185 open).
None of #2181/#2182/#2185 touch Dio/Chatur/Charger/Burger/workflow
files; #2184 touches only `test/chatur-retarget.test.mjs`. PR #2180
audit therefore still stands; this doc updates it to current main.

## CI sparse-checkout: exact blocker, proven today

- Staged patch (4 files, synthetic proof identical counts/sizes/exit):
  `.github/workflows/wh-speed-quality.yml`,
  `.github/workflows/roster-arena-gate.yml`,
  `.github/workflows/asset-pipeline.yml`,
  `tools/asset-pipeline/check-budgets.py` (new `--git-tree` mode).
  Budgets/static/speed-quality sparse/blobless, gates not weakened.
- `gh auth status` 2026-12-26: account mhvnsnt, token scopes
  `gist`, `read:org`, `repo` — no `workflow` scope.
- Landing attempt 2026-12-26 via gh API PUT of
  `wh-speed-quality.yml` onto existing branch
  `lane/ci-sparse-dec25-20261225` (head `34f716d1`): HTTP 403
  "refusing to allow an OAuth App to create or update workflow
  `.github/workflows/wh-speed-quality.yml` without `workflow` scope".
  Same token would be rejected on local-git push for the same reason;
  Dec 25 Muse GitHub App route also 403 (App lacks workflows
  permission). Nothing half-landed; branch head unchanged.
- Exact fix, one of: (1) `gh auth refresh -h github.com -s workflow`
  (device-code approval in signed-in browser — browser step for
  parent/owner), then push the 4 staged files to
  `lane/ci-sparse-dec25-20261225`, PR `[skip netlify]`, merge only
  gate-green (check budgets duration/report count, job is
  continue-on-error); or (2) github.com web editor on that branch,
  paste the 4 files. No approval-card spam, no buy.

## Remaining defects: held / missing, denominators

Dynamic clean stays **19/83**; selectable 84/84; structural 83/83.
No percentage moves without in-engine recapture + owner eye.

- **Dio robe residual — NOT clean, not fixable from held alone.**
  Akuma T7 source merged PR #2135; 40 moves/26 clips wired.
  Robe slab / arms buried in hair; robe dominant UpLeg/Leg, torso
  dominant Hips, hair dominant Spine2. Held reweight candidate
  improved stretch 1.23%->1.04% / 1.66%->1.52% but eye still sees
  slab, correctly not landed as default. Owed: robe garment split /
  Attire 2 Classic Akuma comparison / proportion pass, in-engine
  recapture + owner eye. PR #2063 still open gate-red, not merged.
- **Chatur ankle residual — NOT clean.** Penetration 0.1909 m -> 0
  (light 0.158->0, heavy 0.127->0, Ryusan untouched 0->0) merged
  PR #2129/#2135. Residual R ankle/foot spike 56-60 deg in source
  light/heavy clip; solver never rotates foot bone by design.
  Owed: source-clip ankle/foot-roll fix, 83-rig attach audit +
  gate penetration column, recapture + owner eye.
- **Charger SF6 clips 0 — NOT clean, nothing held to fix with.**
  Held (PR #2181 recheck): SF6 frame data 32 chars / 2,442 moves,
  Blanka animation names 475, Charger spec hex IDs
  (`game/assets/anim/sf6/CHARGER-SF6-SPEC.json`, 5LP=ATK_5LP=0600).
  Meshes 0, clips 0, arenas 0, audio 0. No legitimate decoded clip
  route without owned readable PC copy; SF6 $19.99 sale noted
  Dec 26, purchase needs owner money word — not bought. Owed:
  Blanka clip decode on money word, rig, stance recapture, eye.
  PR #2038 deep-refit still open gate-red, not merged.
- **Burger attires 2-7 — NOT clean.** Gate-clean light/arm only;
  attires 2-7 (6 attires) unrigged; Kusaregedo must retarget onto
  Burger body (Demon form), bridge mesh rejected stays rejected;
  Bob stance ok, not all moves wired. Owed: attire rigging from
  source, retarget, recapture + owner eye. No held rigged attire
  material found on main to land today.

## Why no model fix landed in this lane

Each residual needs either material not held (Charger clips 0,
Burger attire rigs), a source-clip/garment edit plus in-engine
recapture and owner eye (Dio robe, Chatur ankle), or both. Landing
the held Dio reweight candidate as default would regress against
the eye verdict already recorded. A fresh clone also failed the
execution-risk check in prior lanes (#2161/#2168/#2174/#2180), so
no repo code was run/rendered from a checkout here; this audit is
GitHub-API read-only plus the proven CI push attempt above.

Merge gate-green only, [skip netlify].

— Muse Fringe
