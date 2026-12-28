# Cage weapon-select proof verification — 2026-12-28

PARTIAL: software proof + CI gate; in-engine cage capture,
owner eye and device playtest still owed.

- Panel: `proof/cage-weapon-select-dec28-panel.jpg` (1280x720) —
  four panel states: default chair+kendo inside; chair+table+
  ladder+kendo inside; none inside; full set inside. Each with
  the inside/outside split drawn top-down (gold inside, grey
  outside the cage wall).
- Video: `proof/cage-weapon-select-dec28.mp4` (1280x720,
  7.5 s, 12 fps) — same states plus table+bat inside.
- **Software proof only.** Drawn panel/map, not in-engine, not
  the real prop GLBs, no fighters. The local checkout failed
  an execution-risk check, so no repo code was run locally and
  no headed capture was taken; the in-engine cage video (eased
  near chainlink #2221 + selected-inside / bring-in at wall)
  is still owed once a checkout is cleared to run.
- Gate: `test/cage-weapon-select-dec28.test.mjs` in CI
  `game-unit-tests` — picker ids == field `PROP_IDS`,
  inside/outside partition, real `stageWeapons` /
  `createFieldState` spawns for the pick, ring/backstage/none
  unchanged, wiring in Versus Setup + arena select + modes.
- Panel SHA-256: `acb0abe96892989e8e24d64bf5eda442aab905bc09acc3078cc9c52512bc996c`
- Video SHA-256: `8738b54d3dc2dd22b3450eac761eeded90cd533a2db1291cd06de86b4f99a81f`

— Muse Cape
