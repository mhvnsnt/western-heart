PARTIAL — measured fixes/wiring in this lane; dynamic-clean count does not move until game-clip gate + owner eye.

# Western Heart lane D — large crush/stretch + open-PR reconcile (2026-12-27)

Main checked live: `fa7b0eeb887ddc831386a5a0059698e2cc264bf7` (same as registry).
Gate: crush/stretch fails when >2.0% sampled edges outside 0.35–2.6× bind
(`tools/anim/roster_dynamic_gate.mjs` LIMITS). No push/PR/merge done.

## Honest counts (13 fighters)

- **4 fixed in open PR #2187** (locked / verdict-owed): Dio R1 approved,
  Charger + Diablo baked locked, Dorowani good-enough/see-moving.
- **1 candidate blob in open PRs**: Koreshi in #2010/#2012, dynamic unproven.
- **2 local staged clean-source, NOT in any PR**: Demonio, DocFrank
  (universal42 lane A stage; PR #2201 contains 0 GLBs).
- **6 truly still broken, no GLB fix found in any open PR**: Byou, Samura1,
  Dxmmii-Patchwork, Rave, CainElias, Thor.
- **Dynamic-clean claimed: 0/13.** PR #2187 dynamic check was SKIPPED;
  nobody in this set has a fresh stance/walk/light gate pass on record.

## Per fighter (main blob → fix blob)

| fighter | crush max | main blob | status / fix |
|---|---|---|---|
| dio | 8.3% | `e8f6baa4` | #2187 R1 locked `0742cccd` sha256 `1ba6b98e…` |
| charger | 6.0% + handcuff | `ca22aec8` | #2187 baked locked `a417df7c` sha256 `c33cbe8f…` 35,222,508 B |
| diablo | 2.5% | `16601f9a` | #2187 baked locked `03014498` sha256 `9899af02…` 27,178,972 B |
| dorowani | 4.0% | `43feeea8` | #2187 `25a61b68` sha256 `848203a7…` 40,640,684 B, moving verdict owed |
| koreshi | 4.5% | `5b9919e3` | candidate `aa7654de` in #2010+#2012 (axis re-rig), gate owed |
| demonio | 2.4% + ankles | `5bfb96e6` | local staged sha256 `10ecd061…` 57,228,320 B, not in PR |
| docfrank | 3.6% | `b4f313a0` | local staged sha256 `f926f20d…` 46,570,316 B, not in PR |
| byou | 2.5% + ankles 50/56° | `47ea4ce3` | no fix; #1972 loader-only, CONFLICTING |
| samura1 | 2.8% + ankles | `fdfb0ce2` | no fix; #2061 bank-only, 0 GLB |
| dxmmii-patchwork | 2.9% + ankles | `6cdc9271` | no fix found |
| rave | 5.9% + toes back | `ece763a5` | no fix found |
| cainelias | 7.6% | `5df2af9b` | no fix found — worst remaining |
| thor | 2.7% | `f62c2c2a` | no fix found |

Full paths/hashes/actions: `patches/reconcile-plan.json`.

## Open PRs checked (mergeability / checks)

- **#2187** MERGEABLE/UNSTABLE, 191 files, 6 GLBs. Only
  `verify-deliverables` FAIL; dynamic SKIPPED; everything else pass.
  Merge-ready once that one check is fixed + owner moving verdicts.
  Carries exactly Dio/Charger/Diablo/Dorowani of lane D (+Deathfang/Slice,
  not lane D — Slice untouched by this lane).
- **#2201** MERGEABLE/BLOCKED (instruction-gate + verify-deliverables FAIL),
  16 files, **0 GLBs** — docs/proof/cards only. Fixes zero lane-D models.
- **#2193** MERGEABLE/BLOCKED (instruction + verify + unit FAIL), 28 files,
  **0 GLBs** — cards/audit only. Fixes zero lane-D models.
- **#2010** MERGEABLE/UNSTABLE (budgets CANCELLED, rest pass), 32 GLBs incl.
  Koreshi `aa7654de`, but also Charger `7acaae2c`/Diablo `d1ae80dc` —
  whole-PR merge after #2187 regresses the locks. Cherry-pick Koreshi only.
- **#2012** MERGEABLE/BLOCKED (7 checks cancelled), superseded for
  Dio/Charger/Diablo by #2187; same Koreshi blob. Do not merge whole.
- #2038/#2030 proof/card only (0 GLB, BLOCKED). #1972/#2003/#908/#875
  CONFLICTING/DIRTY — #908 face-cone diff too large for API file list
  (HTTP 422), unverified for lane-D paths, do not merge. #2061 bank-only,
  #2063 Dio Akuma-source variant superseded by R1 lock.

## Actual measurement on the 9 unfixed main GLBs (downloaded, decoded)

`proof/metrics9.json`: all 9 weight sums exact, 0 zero-weight verts,
edge weight discontinuity already low (L1 mean 0.006–0.015). 8/9 quantized
positions with dequant hidden in IBM (D scale 0.88–0.90, or uint16-raw
D=0.0001 for Thor/Dxmmii/CainElias); Koreshi float. Dead joints 1–85
(DocFrank 178 joints/85 dead). Thor skeleton Y-span 1.368 m vs bind
height 1.8 m — pivot/scale audit owed before any weight work.

**Weights-only fix tested and rejected honestly:** on Byou, synthetic
50° single-joint stress (28 joints × 3 axes, gate-style sampled edges)
baseline bad-edge mean 0.15%; far-bone prune 0.20%, Laplacian weight
smoothing 1/2/4 iters 0.16/0.17/0.17% — all worse. Weights are already
smooth; the gate crush comes from retargeted bank poses (ankle twist
50–58° on Byou/Demonio/Samura1/Dxmmii), not weight bleed. Blind
smoothing would be a shortcut that regresses. No fake GLBs staged.
Script: `patches/stress-test.py`.

## Merge-ready reconcile plan (exact order)

1. Fix `verify-deliverables` on #2187 → green → merge. Then run
   `roster_dynamic_gate` on Dio/Charger/Diablo/Dorowani (dynamic was
   SKIPPED); claim nothing until it passes + owner sees them moving.
2. Cherry-pick **only** Koreshi `roster/koreshi/attires/attire1/model-rigged.glb`
   blob `aa7654de45823f1d98a36d9a7403d8a9262ba426` onto post-#2187 main,
   own PR, dynamic gate + owner eye (main stance arm-slab named).
3. Demonio/DocFrank from local staged clean-source (hashes above):
   re-quantize preserving dequant D or accept +84–99% size, dynamic
   gate + owner eye, own PR. Merging #2201/#2193 changes no model.
4. New rig/retarget lanes for the six no-fix fighters, CainElias first
   (7.6%), then Rave (5.9% + toes), Dxmmii, Samura1, Thor (scale audit),
   Byou. Ankle/toe orientation and dequant-clean-source first,
   weights last.
5. Close/supersede whole-PR #2010/#2012 after steps 1–2; never merge
   #908/#875/#1972/#2003 (conflicting) or #2063 Dio variant (lock).

Proof: `proof/lane-d-crush-reconcile.png`, `proof/metrics9.json`.
Plan: `patches/reconcile-plan.json`.

— Muse Cape (lane D)
