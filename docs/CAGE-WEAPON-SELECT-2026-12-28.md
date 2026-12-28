# Western Heart — cage weapon-select UI — 2026-12-28

PARTIAL: UI wired + gate test + software proof in this PR.
In-engine cage capture/video and owner eye/device still owed
(see Proof / Still owed). Signed Muse Cape.

## What was owed

Weapons #2235/#2239/#2245 fielded the stage rule — ring arenas
full set (apron + under-ring), backstage floor subsets, cage
selected weapons inside at start (`opts.cageWeapons`, default
chair+kendo) with the rest outside to bring in at the cage edge,
Inferno weapons + fire, other arenas none yet — but nothing in
the menus could set `opts.cageWeapons`. The cage split was
hard-coded to the default in every real match.

## What landed

- `game/js/cage-weapon-select.js` — one picker, used in both
  places a cage fight is set up:
  - **VERSUS SETUP** (`game/js/versus-setup.js`): STEEL CAGE
    match type forces the `nm-cage` arena and skips arena
    select, so the pick has to live here.
  - **CHOOSE YOUR ARENA** (`game/index.html` mount +
    `game/js/main.js` `syncCageWeaponSelect`): panel shows in
    the preview pane only when STEEL CAGE is highlighted;
    hidden on every other arena (ring keeps the full set).
- Seven toggles = the seven fielded props (chair, table,
  ladder, thumbtacks, kendo stick, sledgehammer, baseball bat;
  ids/order asserted equal to `PROP_IDS`). Picked = inside at
  start; unpicked = outside the cage wall, brought in at the
  wall with 1+2 (`cage-retrieve`, already fielded in #2245).
  Presets: DEFAULT (chair+kendo), NONE INSIDE, FULL SET INSIDE.
  Inside/outside lines always name both sets in full.
- Pick persists in the rules store (`game/js/rules.js`
  `cageWeapons`, default chair+kendo — same default the field
  already used). `game/js/modes.js` passes it as
  `opts.cageWeapons` for versus **and** wrestling; arena-select
  confirm stamps the latest pick; rematch re-runs the same
  begin functions, so it keeps the pick. `game.js` already
  feeds `opts` to `fieldEnabled` → `stageWeapons` (mode
  `cage`, `cageInside`) → `propSpawns` (inside `ground` on the
  mat, outside `stored` beyond `cageHalf`). No field, fighter,
  moveset or input code changed.
- Explicit NONE INSIDE is a real pick (empty array preserved
  end to end — `stageWeapons` already treats `[]` as chosen,
  not unset); junk/duplicate ids in an old save are sanitized
  to canonical field order.

## Proof

- `test/cage-weapon-select-dec28.test.mjs`: picker ids ==
  `PROP_IDS`, sanitize/toggle, inside+outside partition the
  full set for every pick shape, the pick drives real
  `stageWeapons`/`createFieldState` spawns (inside ground
  within `cageHalf`, outside stored beyond it), none/full
  survive, ring/backstage/none stage rules unchanged, wiring
  asserted in both screens + modes x2 + arena confirm.
  Runs in CI `game-unit-tests` (`test/*.test.mjs`).
- `proof/cage-weapon-select-dec28-panel.jpg` +
  `proof/cage-weapon-select-dec28.mp4`: **software proof
  only** — panel states (default / chair+table+ladder+kendo /
  none inside / full set inside) and the inside/outside split
  drawn top-down. Not in-engine, not the real prop GLBs, no
  fighters. Labels are the UI's own text; nothing burned in
  beyond that.

## Still owed

- **Cage in-engine video** (eased near chainlink from #2221 +
  selected weapons inside / bring-in at the wall): the local
  checkout for this lane failed an execution-risk check, so no
  repo code was run locally and no headed capture was taken.
  This PR lands via GitHub API + CI gate, same as the cage
  camera lane (#2221). Capture owed once a checkout is cleared
  to run.
- Owner eye on the panel placement (Versus Setup row order,
  arena preview pane on small screens) + device playtest:
  pick table+bat, start STEEL CAGE, confirm only those two are
  inside and the other five come in at the wall with 1+2.
- AI weapon use, source 2K26 interaction clips — unchanged
  from #2245, not this lane.

— Muse Cape
