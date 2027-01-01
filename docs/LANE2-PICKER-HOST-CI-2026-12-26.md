# Western Heart lane 2 — picker UI + FightMan host proof + CI sparse (Dec 26, 2026)

PARTIAL: picker/host landed; in-match visual proof and CI sparse landing still owed (named below).

Muse Fringe. Owner Dec 26: get all unfinished done, proof, merge
gate-green only, [skip netlify].

## Landed in this lane
- `game/js/creation-effects-picker.js` — ONE picker binding both surfaces:
  Character Creation and Moveset Creation render identical Tekken 8-style
  Effects slots (Hit Effect / Aura / Trail / K.O. Effect) from
  `hit-effects-actual.js`; `mountEffectsPicker(root,...)` builds labeled
  selects in browser, change persists per character
  (`wh_hit_effects_actual_v1`) and fires onChange.
- Was-unused now selectable + labeled "(was unused, now selectable)":
  Arrow1, ToonWater, AlphaBlendTexture01, Curve01 (.efkefc already in
  files) + nebula dust. Aura library parts labeled playable:false.
  No new/procedural effects; PR #2162 stays UNUSED_DO_NOT_USE.
- Registry `game/data/customization/hit-effects-selectable-registry.json`.
- Bug fixed: picker Hit Effect change was silently overridden by stale
  legacy `effekseerLayer` in validateSelection; creation slot now wins.
  Regression covered in `test/creation-effects-picker.test.mjs`.
- FightMan host proof: `fightManPickerModel`/`applyFightManPick` —
  429 selectable (11 attacks/75 states/68 reactions/154 commands/
  121 animations), host must be a Western Heart character, FightMan as
  host rejected (shelved, playable:false, rosterSelectable:false).
- Gates: `node test/creation-effects-picker.test.mjs` PASS,
  `node test/hit-effects-selectable.test.mjs` PASS.

## Honest held / owed
- Tekken 8 effect assets held: 0 (Xbox encrypted; frame data only).
  Slots ready; assets slot in by id when held. No buy without money word.
- In-match visual proof of was-unused effects + in-menu mount in the
  running game + owner eye: still owed. This lane's panel/video is
  picker/host proof (render model + persistence + contact resolution),
  NOT in-engine match footage, and is labeled as such.
- CI sparse: patch staged `wh-ci-sparse-dec25-patch/` (budgets/static/
  speed-quality sparse/blobless, ~19min full checkout -> guard-job
  seconds pattern, no gate weakened). NOT landed: gh token has no
  `workflow` scope and the Muse GitHub App push failed 403
  "Resource not accessible by integration" on workflow files
  (proven Dec 25, branch lane/ci-sparse-dec25-20261225 exists at old
  main). Exact unblock: owner/parent runs
  `gh auth refresh -h github.com -s workflow` (device approval) then
  pushes the 4 staged files, or pastes them in github.com web editor
  on that branch; PR [skip netlify], merge only gate-green, and check
  budgets log duration/report count (continue-on-error: green alone
  is not proof).

— Muse Fringe
