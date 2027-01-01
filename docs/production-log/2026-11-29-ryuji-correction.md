# Ryuji correction — 2026-11-29

Owner correction 2026-11-29 ~10:49 CST: there is no character named Ryuji in Western Heart. The character
is CORNERSTONE, inspired by Ryuji Yamazaki (KOF / Fatal Fury) + The Rock (WWE, early Attitude Era).
Name locked by the owner 2026-10-21; internal id / moveset key / model key stay `ryuji-rock`.

## What was wrong

The `ryuji` roster entry (`game/js/roster-full.js`: name RYUJI, "The Wicked Heretic", base Ryuji Yamazaki,
moveset `ryuji-rock`, model: null, modelPending) was a stale pre-rename shell. It was flagged for
retirement by the 2026-10-21 fighter-completeness audit ("Stale pre-rename entry; the character's live
build is ryuji-rock (CornerStone). Flagged for retirement/re-point at the CornerStone merge") and by the
WORKLOG ("'ryuji' vs 'ryuji-rock': two slots, distinct concepts — needs owner call"). The God Within
wiring built its counts on the shell: "83 of 85, byou + ryuji unplayable" (gap GW-2).

## What changed

- `game/js/roster-full.js`: the `ryuji` entry deleted (84 entries now, 83 GLB-backed, byou the only
  model-pending fighter). CORNERSTONE (`ryuji-rock`) untouched — GLB-backed, playable.
- `game/js/attires.js`: the `'ryuji'` attire ladder re-keyed to `'ryuji-rock'` — it was CORNERSTONE's
  ladder (Tripo + Steve Fox base) under the wrong key; CORNERSTONE now actually gets both attires.
- `game/js/select-screen.js`: `ryuji` removed from SELECT_HIDDEN (nothing left to hide).
- `game/js/modes.js`, `game/js/godwithin.js`: counts corrected to 83 of 84 (48 of 84 in the
  reincarnation note); GW-2 kept as a RETIRED marker so gap ids stay stable references.
- `game/js/movesets.js`: comment corrected — CORNERSTONE's model landed 2026-10-22, not pending.
- Portraits: `game/assets/portraits/ryuji.png` + `draft1/ryuji.png` deleted (both byte-identical copies
  of CORNERSTONE's card); the `ryuji` entry removed from ALL THREE portraits manifests (root
  `portraits-manifest.json`, the live `game/assets/portraits/portraits-manifest.json`, and
  `game/assets/portraits/draft1/portraits-manifest.json` — all three carried the identical block);
  the duplicate-card group in
  `tools/portraits/KNOWN-PLACEHOLDERS.json` removed (owner ruling #6 resolved).
- `game/data/voices/ryuji.json` renamed to `game/data/voices/ryuji-rock.json` (fighter / displayName /
  direction / select line now CORNERSTONE; source attribution to Ryuji Yamazaki kept).
- Tests updated to the true counts: `test/godwithin.test.mjs` (84; `['byou']`; 83 of 84; CORNERSTONE
  playable asserted), `game/tests/fighter-completeness.test.mjs` (KNOWN_GAPS now holds only
  `madelyn` — the `ryuji` gap retired; madelyn has no moveset file yet and her canon is for the
  owner to write later, so she is documented as the one known gap),
  `game/tests/model-key-guard.test.mjs` (`ryuji` OWNERSHIP entry removed; `rin` reclassified from
  stale `"own": ["rin-body"]` to `"base": "demonio-a1"` — RIN fights in his vessel Demonio's
  canonical body per CANON.md / ROSTER.md / assets.js 2026-11-21 canon fix; the `rin-body` key
  was the retired Steve Fox stand-in. Both fixes surfaced pre-existing failures while verifying
  this correction — neither was caused by it).
- Docs: `docs/GOD-WITHIN.md`, `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md`, `CANON.md` (§CORNERSTONE),
  `RENAME-MAP.md` (CORNERSTONE section), the completeness audit (addendum), the RYUJI anim-gap doc
  (correction header), the ROSTER-100-FIX handoff (ruling #6 resolved), the `ryuji-rock` attire README
  (title now CORNERSTONE).

## What stayed (deliberately)

- Internal id / moveset key / model key `ryuji-rock`, `game/assets/movesets/ryuji.json` (the 103-move KOF
  Yamazaki source set — source data, not a character), all `ryuji-rock` proof / t-pose / portrait files,
  the `ryuji` voice lines' source attribution. Dated proof artifacts (moveset-sweep `ryuji` outputs,
  Oct 23 proof PNGs) were left as historical records of runs made while the entry existed.
- `ROSTER.md` and `game/js/asset-config.js` needed no change (zero `ryuji` references in either;
  MODEL_URLS lives in `game/js/assets.js`, whose `ryuji-rock` lines were already correct).
- Main-only occurrences: none — main's ryuji file list is identical to the branch's last-good tree.

## Verification

All four affected test files were run locally against test roots assembled from the repaired branch
head 2a5b7b0a (small files + real portrait PNG bytes from the tree; empty stand-ins only for the
roster GLBs, which live in B2, not git, and the moveset JSONs — the tests only existence-check
those): `test/godwithin.test.mjs`, `game/tests/fighter-completeness.test.mjs`,
`game/tests/model-key-guard.test.mjs`, `test/portraits.test.mjs`.
Baseline (pre-correction code + tests): 22 pass / 2 fail — both failures pre-existing and
unrelated to Ryuji (`madelyn` has no moveset file; `rin` OWNERSHIP still pointed at the retired
`rin-body` stand-in). Corrected tree: 24 pass / 0 fail + portraits PASS. The two pre-existing
failures were fixed from the fighters' own data in this lane (madelyn documented as the one known
gap; rin reclassified to `"base": "demonio-a1"` per CANON.md / ROSTER.md / assets.js 2026-11-21
canon fix). Ladder proof: `attiresFor(CORNERSTONE)` now returns `["ryuji-rock", "steve-fox"]`
(baseline: `["ryuji-rock"]` only — the ladder lived under the wrong `ryuji` key).

## Push

Branch push was HELD 2026-11-29 ~11:02 CST (branch tip gutted by the push.sh base_tree bug);
hold lifted ~11:20 CST after the repair landed (tip 2a5b7b0a, 42 top-level entries). Pushed
incrementally with base_tree = head tree sha + pre-commit tree verification + post-push blob
read-back (push_batch.py in the lane workdir):
- Batch 1 (core code): 86556619a9a629c50adee764f8e923266938a7ca
- Batch 2 (tests): e286f11b00145850b27feac9c8c3ec790e03c6db
- Batch 3 (portraits + voices): dd53b2cd8e9a9c3ff2462237085f3c4bf64947ea
- Batch 4 (docs): cdaed62036c19d80f34eed7052f2e37630878290
- Batch 5 (this log): this commit
