# Western Heart gate package
Files: `test/roster-cleanliness-gate.mjs`, `test/arena-gate.mjs`,
`.github/workflows/roster-arena-gate.yml`,
`docs/roster-arena-denominators.json`, `docs/board-reconciliation.patch.md`.
Static checks run in CI; dynamic stepped WebGL capture runs only on
Oracle/Colab GPU lane (script refuses CPU fallback) and is
unmeasured/skipped by design on PRs.
Dynamic runs fail loud: no GPU lane exits 2; GPU lane without
WH_TELEMETRY_JSON / WH_STAGE_TELEMETRY_JSON exits 3 INCOMPLETE and
writes no proof. Partial telemetry (not 159 attires / 49 stages)
exits 1. No empty-results artifact can read as a pass.
Denominators: 84 fighters, 165 attire slots, 159 fieldable
(6 unrigged never fielded); arena 49 stages, 44/49 real-asset,
UR textures 0/6, crowd 11 ring arenas, fail-loud 11/11.

— Muse Cape (WH gate-fix lane)
