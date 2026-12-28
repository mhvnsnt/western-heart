PARTIAL — round-2 weight fixes for the 5 remaining stress-fail bf candidates; dynamic-clean stays 19/84 until game-clip gate + owner eye. Stacked on PR #2238 (65/84 covered there).

# Western Heart Lane A round 2 — remaining candidates (2026-12-27)

Denominators (actual data, PR #2237 recount): fighters 84, proven clean
19/84, candidates 20 (ceiling 39/84), failed-unchanged 45. PR #2238 covered
all 65 non-clean once, 20 GLBs fixed. This round takes the lane-A candidates
that were still stress-fail or excluded there: bf-cody, bf-jager,
bf-stick-up, bf-finxsse (2nd pass), bf-titan (2nd pass). bf-maime already
stress-pass in #2238 (15 prims, 13,679 verts) — untouched. Rin untouched
(main model is not the approved jaw-crack base). Cipher untouched (owner
lock, PR #2203). Onyx untouched: order is attire1 spiked / attire2 corset /
attire3 straightjacket main, attire4 street UNUSED (Eliza base, PR #2206/#2210
carry it; main still has only street attire1 — merge those, do not duplicate).
Slice/Dio/Deathfang-eye/Charger/Diablo locks untouched; Dorowani good enough,
moving next per owner — none in this diff.

## Method (own tool, no repo code, no hand-tooling)
Weights-only. Geometry/UV/texture/skeleton byte-preserved; only JOINTS_0 /
WEIGHTS_0 payloads replaced (meshopt re-encode; jager plain in-place size).
Bind pose unchanged (max bind vertex diff ≤2.4e-6). Gate: own skinning stress
(bind + stance/walk/light/deep standardized joint poses, sampled tri edges
outside 0.35–2.6x bind, same crush limits as roster gate). This ranks/fixes;
it does not prove clean.

- bf-cody / bf-stick-up / bf-finxsse: prune arm/forearm/hand/shoulder
  influence on verts >0.10 m from that bone segment (shirt-cape bleed),
  renormalize, Laplacian weight smoothing alpha 0.7 x6, top-4.
- bf-titan: smoothing alpha 0.5 x6 only (prune measured worse — big body,
  arm distance is legit).
- bf-jager: current weights were rigid segmentation (hips dominant 5,830
  verts, mean crush 13.10%) — bone-segment-distance auto-weights
  (1/(d+0.05)^2), head/neck/hand-dominated verts keep current weights exact,
  limb prune >0.10 m, smoothing alpha 0.5 x3, top-4.

## Measured (mean crush % stance/walk/light/deep; re-read verified)
| fighter | before | after | stance/walk/light/deep after |
|---|---:|---:|---|
| bf-cody | 3.35 | 2.25 | 0.42/1.37/2.84/4.36 |
| bf-stick-up | 2.29 | 0.79 | 0.04/0.38/0.87/1.88 |
| bf-finxsse | 2.97 | 1.65 | 0.50/1.34/1.71/3.04 |
| bf-titan | 2.43 | 1.50 | 0.28/0.78/1.81/3.14 |
| bf-jager | 13.10 | 3.01 | 1.59/2.30/3.24/4.89 |

Proof: docs/proof/lane-a-round2-20261227/lane-a-round2-sheet.png
(bind | light before | light after | deep after, clay) + manifest.json
(hashes/bytes/plans). Honest read of the sheet: stick-up shirt cape mostly
gone; jager head/shoulder clean now, legs still stretchy in deep; cody and
finxsse cape reduced, not gone (hem sits near the arm). None claimed clean.

## Blockers / next
1. Game-clip gate `tools/anim/roster_dynamic_gate.mjs --all` + owner eye per
   fighter is the only thing that moves 19/84. Not run here.
2. PR #2238 check `game-unit-tests` FAILS (2 tests): waterfall `3: no clip`
   and 560 referenced rows not baked into rows.pack.json (lane-C bank wiring
   without row bake). Fix = bake rows for the newly bound banks; not in this
   diff (anim banks not in this sparse lane) — named so it is not lost.
3. Rin approved-base restore and Onyx attire merge (#2206/#2210) still owed.

Registry: game/data/lane-a-round2-20261227.json.
Test: game/tests/lane-a-round2-20261227.test.mjs.

— Muse Cape
