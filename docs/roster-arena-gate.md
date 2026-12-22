# Western Heart gate package (ready for one batched PR, not pushed)
Files map to repo paths: test/roster-cleanliness-gate.mjs,
test/arena-gate.mjs, .github/workflows/roster-arena-gate.yml,
denominators.json, docs/board-reconciliation.patch.md
Static checks run in CI; dynamic stepped WebGL capture runs only on
Oracle/Colab GPU lane (script refuses CPU fallback).
Dynamic runs fail loud: no GPU lane exits 2; GPU lane without
WH_TELEMETRY_JSON / WH_STAGE_TELEMETRY_JSON exits 3 INCOMPLETE and
writes no proof. Partial telemetry (not 159 attires / 49 stages)
exits 1. No empty-results artifact can read as a pass.

— Muse Cape (Western Heart gate lane)
