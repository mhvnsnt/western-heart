PARTIAL — measured fixes/wiring in this lane; dynamic-clean count does not move until game-clip gate + owner eye.

# Western Heart lane C — missing clips + ankle/toe/knee families (2026-12-27)

Base: main `fa7b0eeb` (clean-recount registry mainSha). **Not pushed, no PR.**
Staged under `stage/` mirroring repo paths; working copy in `work/repo`
(hardlink copy of lane A clone, edited files link-broken; lane A untouched).

## Root cause (missing stance/walk/light)

`bankIdFor` (game/js/fighter.js) returns null when the moveset index
`t3_source` names a base with no `SOURCE_TO_BANK` entry and no active
own-slot bank — `_bindT3` then returns early and stance/walkFwd/light are
all missing, even though the fighter's own bank/graph clips are on disk.
That was kinpo (Asuka), waterfall (Josie), scimitar (Shaheen),
cyborgx (Alisa), michiko (Katarina), bruno (Miguel), slice (Dragunov).
Burger/menajerii bound a bank that lacked only `t3_light.json`.
Zen (VF5 Dural, private bank only) and vainabel (DOA Bass, release-only
GTA-ped bank, no number→move mapping) have no in-repo bytes: UNMAPPED.

## Wiring staged (own-bank/graph only, no generic fallback)

| fighter | bank bound | stance | walkFwd | light |
|---|---|---|---|---|
| kinpo | asuka (TTT2, on disk) | bank neutral row 479 | bank row 1406 | bank row 1521 |
| cyborgx | alisa (TTT2, on disk) | bank neutral row 477 | bank row 1422 | bank row 1539 |
| bruno | miguel (TTT2, on disk) | bank neutral row 1383 | bank row 1462 | own jab row 1573 Mt_lp00 via BANK_ROW_SLOTS |
| slice | dragunov (TTT2) + own-slot t7_dra | Dragunov T7 kamae (dra stance.json bake) | graph sWALK_00F rotsm_203 bake | bank Cn_lp00 row 1515 |
| waterfall | t7_mut (new slot bake) | Josie T7 kamae | graph Ba_sWALKF rotsm_204 | graph Mu_lp00 rotsm_310 |
| scimitar | t7_arb (new slot bake) | Shaheen T7 kamae | graph Ab_sWALKF rotsm_200 | graph Ab_lp00F rotsm_318 |
| michiko | t7_ltn (new slot bake) | Katarina T7 kamae | graph Jn_sWALKF rotsm_193 | graph Ln_lp00 rotsm_292 |
| burger | t7_bob (already) | — | — | already present on main (bob-graph Ft_lp00 bake); Dec 22 missing is stale |
| menajerii | roger (already) | — | — | own jab row 1508 Ak_lp00 via BANK_ROW_SLOTS |
| zen | **UNMAPPED explicit** (null) | private Dural bank only | — | — |
| vainabel | **UNMAPPED explicit** (null, new) | DOA Bass bytes release-only | — | — |

- New bank dirs `game/assets/anim/t3/t7_mut|t7_arb|t7_ltn|t7_dra/`
  (skeleton + t3_neutral/t3_walk_fwd/t3_light; t7_dra stance+walk only).
  Frames verbatim from `game/assets/anim/t7/<code>/stance.json` and
  graph-clips shards; provenance in each file's `source_note`
  (t7_bob-light / akuma-bank precedent). No frames authored.
- `game/js/fighter.js`: FIGHTER_BANK entries above + vainabel:null;
  OWN_SLOT_BANKS slice:'t7_dra'. Slice model untouched (owner-perfect
  lock) — clip wiring only.
- `game/js/t3anims.js`: T3_BANKS + SOURCE_TO_BANK entries;
  BANK_ROW_SLOTS gap-fill in loadT3Clips; T7_REST_POSES/T7_MOVES bank
  keys updated to the bound banks (their own T7 move packs were dead
  while bank was null / mismatched).
- Nov 7 forward-pitch judgement on Fill 3 candidates predates the
  Dec 22–23 knee-hinge/ankle-roll/spine/arm normalization layers.
  Owner eye still owed on the newly bound stances (esp. cyborgx: owner
  had kept her stance vs the T7 asa swap; she previously had no bank).

## Ankle/toe/knee families

Fighters: tou, gyou (paul/t7_paul), zui (jin), kingtyrant (eddy),
awapop (nina), star (eddy), torch (anna; toes-back too),
baek-master-white (hwoarang; own Baek TTT2 bank `baek_doo_san` is on
disk unregistered — flagged, not switched in an ankle lane),
silvertongue (xiaoyu), menajerii (roger; ankle 71–105°, toes-back,
knee-back 44° — 450-joint non-humanoid rig, may not be a transport fix).

Existing source-exact transport layers already on main: knee-hinge roll
+ ankle roll (A(Foot) onto bank knee hinge, Dec 22), ankle hinge remap
(opt-in, regressed in A/B), profile opt-ins `legFrameCorr` /
`ankleFrameCorr` / `ankleHingeOnly` (Megami/Ryusan only today).
Staged code fix: `legFrameCorr` now exempts T7-data skeletons like the
arm layer — a profile must never roll a fighter's own T7 stance/moves,
only the T3/TTT2 bank clips it was measured on. This makes per-fighter
`legFrameCorr` profiles safe to A/B for the ankle family.

**Measurement blocked, not skipped:** model sparse-checkout was
downloading (20 GLBs) when an execution-risk check flagged the tool
result and instructed not to run/check out the downloaded content
without asking the owner in plain words. Wiring above was verified
before that point (bank resolution + slot presence + 5/5 tests, below).
Gate A/B (baseline vs legFrameCorr profile per ankle fighter, keep
only winners with no crush/handcuff/facing/shin/knee/toe regression)
is ready to run: `work/run_gate.sh <label> <fighter...>` in work/repo.
Owner Dec 26 plain yes to download/run the gate was relayed by parent;
confirming that yes covers running it on these downloaded models is
the one tap needed to finish measurement + profile selection.

## Proof so far

- bankIdFor/ownSlotBankFor for all 20 lane fighters: as table above
  (zen/vainabel null).
- loadT3Clips slot check: asuka/alisa/miguel/t7_mut/t7_arb/t7_ltn/
  roger/t7_bob all stance+walkFwd+light present; dragunov light +
  t7_dra stance/walkFwd present; miguel light = row1573, roger
  light = row1508.
- `node --test game/tests/lane-c-clips-ankles.test.mjs`: 5/5 pass
  (staged at stage/game/tests/).
- Dynamic gate / leg gate numbers: **not yet measured** (blocked above).
  Dec 22 registry fails remain the baseline of record until then.
  Nobody should claim these fighters clean from this lane yet.

## Files staged

- stage/game/js/fighter.js, stage/game/js/t3anims.js (full files)
- stage/game/assets/anim/t3/t7_mut|t7_arb|t7_ltn|t7_dra/* (14 files)
- stage/game/tests/lane-c-clips-ankles.test.mjs
- work/bake_banks.py (slot bake script), work/patch1.py, work/run_gate.sh
- work/graph/* (graph/commands/index/join evidence used for clip picks)

— Muse Cape (lane C)
