# Lane C proof — Devil Within — 2026-12-21
- Repo census: GitHub connector tree walks at main a736425 (root/docs/game/game-data/proof/teardown/tekken5/banks) — held DW material listed in docs/DEVIL-WITHIN-2026-12-21.md §1.
- JSON validated: python3 -m json.tool game/data/devil-within/devil-within.json -> OK (5 stages).
- JS syntax: node --check game/js/devil-within-mode.js -> OK.
- Rank logic: rankStage({damageTaken:0,retries:0,timeSec:500,force:100000}) -> {rank:'S',forceAwarded:300000}.
- No on-screen gameplay proof claimed (PARTIAL): playable path remains heartmind.js Phase 1; menu hook documented for Lane B.
