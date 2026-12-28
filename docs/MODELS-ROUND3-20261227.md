PARTIAL — round-3 weight fixes for 5 still-failing bf models; dynamic-clean stays 19/84 until game-clip gate + owner eye. Stacked on PR #2242 (stacked on #2238).

# Western Heart models round 3 — next batch (2026-12-27)

Denominators (actual data, PR #2237 recount): fighters 84, proven clean
19/84, candidates 20 (ceiling 39/84), failed-unchanged 45. PR #2238 covered
all 65 non-clean once (20 GLBs fixed); PR #2242 round-2 fixed the 5 remaining
stress-fail candidates. This round takes the models still measured worst after
round 2 — bf-jager (mean crush 3.01%), bf-cody (2.25%), bf-finxsse (1.65%),
bf-titan (1.50%), bf-hollow (1.65% in #2238) — plus bf-bannon tested and
rejected (below). Slice/Dio/Cipher/Deathfang-eye/Charger/Diablo locks,
Dorowani, Rin, Onyx (attire1 spiked / attire2 corset / attire3 straightjacket
main, attire4 street UNUSED, Eliza base), bf-maime: untouched, none in diff.

## Method (automated, weights-only, clean source)

Lane-B industry method (PR #2238, 12/12 measured wins there) applied to this
batch: segment-distance weight field + anatomical gates + mesh diffusion,
forbidden-assignment strip + constrained harmonic diffusion, island coherence
+ arm-chain field, region classification with incompatible-mass zeroing.
Five variants measured per fighter; chosen by score (tris>1.5x strain +
200·crush-edge% + 0.25·seam>1cm + 25·island-stretch over
guard/stance/extreme/arms-up/elbow/leg/kick software poses, same gate as
lane B). Hand/finger-dominant verts keep original weights exact; bf-cody and
bf-finxsse also got a measured hand-zone reassignment (bind-pose hands near
hips were region-classified as torso — detached hands in proof; zone radius
swept, best measured kept; applied to those two only, it measured worse on
bf-titan/bf-jager and was reverted there).

Shipped GLBs are byte-patched originals: only JOINTS_0 / WEIGHTS_0 payloads
replaced (meshopt re-encode; bf-jager plain in-place). After decode,
POSITION/NORMAL/TEXCOORD_0/indices/nodes/skins/images are hash-identical to
the round-2 base for all 5; bind pose unchanged (max diff ≤6.9e-7). No
decimation, no geometry/UV/texture/skeleton change, no hand-tooling.

## Measured (before = round-2/#2238 weights; re-read verified)

| fighter | variant | score | guard tris>1.5x | stance tris>1.5x | bleed mass |
|---|---|---:|---:|---:|---:|
| bf-jager | stage123+cleanup2 | 11237.5 → 2709.2 | 1191 → 198 | 2077 → 340 | 2392 → 0 |
| bf-cody | stage123+cleanup2 + hand-zone | 9052.6 → 1857.2 | 1088 → 113 | 1679 → 122 | 1644 → 0 |
| bf-finxsse | stage123+cleanup2 + hand-zone | 7103.4 → 1194.0 | 977 → 79 | 1289 → 83 | 1279 → 0 |
| bf-titan | cleanup2 | 7008.7 → 1840.0 | 961 → 39 | 1132 → 122 | 720 → 0 |
| bf-hollow | stage123+cleanup | 7717.8 → 1501.3 | 924 → 92 | 1344 → 101 | 1003 → 0 |

Proof: docs/proof/models-round3-20261227/models-round3-sheet.png
(bind after | guard before | guard after | stance after | kick after;
bf-jager clay — its texture atlas does not decode in the proof renderer,
judge shape) + manifest.json. Honest read of the sheet: shirt/suit cape and
arm slabs gone on all 5; remaining defects named — bf-cody/bf-finxsse small
hand fragments still at hips in guard (much reduced, not zero), bf-titan
singlet side flaps stretch in guard/stance, bf-jager holster pieces float at
hips (hip-weighted gear, arms raised). Seam trade as lane B: coincident
cross-island seam pairs separate more in stance (islands move coherently
instead of tearing); numbers in registry JSON. None claimed clean.

## Rejected, not shipped

bf-bannon second cleanup: score 1533.5 → 1511.3 but guard tris>1.5x
174 → 179 and stance 178 → 189 — mixed/marginal, his #2238 cleanup already
took the win. Not in this diff.

## Blockers / next

1. Game-clip gate `tools/anim/roster_dynamic_gate.mjs --all` + owner eye per
   fighter is the only thing that moves 19/84. Not run here.
2. PR #2238 `game-unit-tests` fail (waterfall clip + 560 rows) still owed in
   that stack; Rin approved-base restore and Onyx merge (#2206/#2210) owed.
3. Lane-D six (cainelias 7.6%, rave, dxmmii, samura1, thor, byou) still need
   retarget/ankle lanes — weights there measured worse, do not blind-smooth.
   Koreshi cherry-pick and Demonio/DocFrank re-quantize per lane-D plan.
   Zen/vainabel stay UNMAPPED explicit.

Registry: game/data/models-round3-20261227.json.
Test: game/tests/models-round3-20261227.test.mjs.

— Muse Cape
