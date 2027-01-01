PARTIAL — measured fixes/wiring in this lane; dynamic-clean count does not move until game-clip gate + owner eye.

# Western Heart Lane A — candidates re-gate + fix (2026-12-27)

Stage only. No push, no PR. Models measured are current main `fa7b0eeb887ddc831386a5a0059698e2cc264bf7` candidate GLBs (20/20 downloaded, sizes matched registry).

## Honest headline

- Proven clean stays **19/84**. Nothing here moves that number.
- Game-clip gate (`tools/anim/roster_dynamic_gate.mjs`, stance/walkFwd/light bank clips + leg twist/handcuff/facing) was **NOT run**: the copied repo content in this lane failed an execution-risk check, and running that copied code needs V's plain yes first. Parent: ask V in plain words, then run it — that is the only gate that can promote candidates.
- What did run: my own Node/three.js (npm three + meshoptimizer, no repo code) skinning stress gate on all 20 — bind + standardized stance/walk/light/deep joint poses, sampled triangle edges outside 0.35–2.6x bind (same crush limits as the roster gate; >2.00% = fail line), plus structural counts. This ranks and fixes; it does not prove clean.
- Stress-pass* (stance+walk+light all ≤2.00%): **12/20** — kai, okashii-gyoza, chatur, ryusan, megami, bf-brutus, bf-cipher, bf-echo, bf-hall-nighter, bf-kobra, bf-maime, bf-viper. Still not clean until game-clip gate + leg checks pass.
- Weights-only fixes staged for **8** small bf models; mean crush improved on all 8, bind pose unchanged (max bind vertex diff ≤4.3e-7). Owner eye + game gate still owed before any merge.

## Re-gate table (crush % of sampled edges outside 0.35–2.6x)

| fighter | bones | verts | stance | walk | light | deep | deg bind tris | seam mismatch/groups | verdict |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| rin | 20 | 243159 | 3.15 | 2.87 | 3.74 | 4.09 | 10232 | 0/27726 | stress-fail |
| kai | 22 | 26421 | 0.00 | 0.00 | 0.00 | 0.00 | 0 | 76/5956 | stress-pass* |
| okashii-gyoza | 54 | 187552 | 0.02 | 0.06 | 0.05 | 0.13 | 20 | 13/16243 | stress-pass* |
| chatur | 264 | 46943 | 0.73 | 0.92 | 1.11 | 1.26 | 10 | 198/7239 | stress-pass* |
| ryusan | 521 | 26764 | 0.08 | 0.15 | 0.55 | 0.80 | 0 | 0/2519 | stress-pass* |
| megami | 493 | 258865 | 0.27 | 1.43 | 0.61 | 2.34 | 4812 | 290/6580 | stress-pass* |
| bf-brutus | 58 | 13508 | 1.13 | 1.49 | 1.64 | 3.16 | 0 | 103/4677 | stress-pass* |
| bf-cipher | 58 | 11703 | 0.69 | 0.84 | 0.88 | 1.79 | 0 | 54/2703 | stress-pass* |
| bf-cody | 58 | 12054 | 2.16 | 2.92 | 3.05 | 4.52 | 0 | 93/3051 | stress-fail |
| bf-echo | 58 | 12819 | 1.05 | 1.19 | 1.96 | 2.69 | 0 | 52/3840 | stress-pass* |
| bf-finxsse | 58 | 12453 | 1.90 | 2.74 | 2.98 | 4.34 | 0 | 27/3469 | stress-fail |
| bf-hall-nighter | 58 | 12168 | 0.73 | 1.15 | 1.37 | 2.28 | 0 | 10/3215 | stress-pass* |
| bf-hollow | 58 | 12580 | 1.85 | 2.04 | 2.41 | 3.96 | 0 | 95/3614 | stress-fail |
| bf-jager | 58 | 33917 | 1.18 | 2.01 | 1.91 | 3.20 | 0 | 125/16632 | stress-fail |
| bf-kobra | 58 | 11816 | 0.83 | 1.24 | 1.37 | 2.52 | 0 | 53/2834 | stress-pass* |
| bf-maime | 58 | 13679 | 1.31 | 1.80 | 1.67 | 3.10 | 0 | 57/3381 | stress-pass* |
| bf-onyx | 58 | 12567 | 3.35 | 4.80 | 4.55 | 6.79 | 0 | 87/3604 | stress-fail |
| bf-stick-up | 58 | 12633 | 1.22 | 1.74 | 2.07 | 3.05 | 0 | 25/3685 | stress-fail |
| bf-titan | 58 | 11469 | 2.55 | 2.54 | 3.02 | 4.74 | 0 | 73/2470 | stress-fail |
| bf-viper | 58 | 12037 | 0.50 | 0.93 | 1.10 | 2.01 | 0 | 32/3055 | stress-pass* |

Structural: weight-sum bad 0/20 models, zero-weight verts 0, joint-index OOB 0, NaN 0. Tiny influences (<0.01) are common (rin 53,925; okashii 64,376; megami 45,011) but prune-only testing barely moved crush — not the root cause. Seam weight mismatch is small everywhere (worst chatur 198/7,239); seam-unify averaging made crush worse in testing, so it was not applied.

## Fixes staged (weights only, geometry/UV/texture untouched)

Method: Laplacian weight smoothing (alpha 0.5, 2 iterations) in full 58-joint space over mesh edges, top-4 influences, renormalized; only JOINTS_0/WEIGHTS_0 meshopt payloads replaced in the GLB (meshoptimizer re-encode), everything else byte-preserved. No decimation, no flat-fill. Cipher and Onyx deliberately excluded (owner locks, PR #2203/#2206). Cody excluded: smoothing did not help (hips/up-leg crush; needs targeted hip-field work). Jager/maime excluded: smoothing made jager worse, maime gain marginal. Stick-up gain marginal.

| fighter | mean crush before % | after % | bind max diff | bytes | sha256[:12] |
|---|---:|---:|---:|---:|---|
| bf-brutus | 1.86 | 1.03 | 2.4e-07 | 623224->640292 | 7bf2d6505e01 |
| bf-echo | 1.72 | 1.21 | 4.3e-07 | 661668->678120 | d98b44135835 |
| bf-hall-nighter | 1.38 | 0.75 | 1.8e-07 | 645464->658724 | f6355006986c |
| bf-hollow | 2.57 | 1.65 | 2.1e-07 | 535552->550432 | e10bd214265b |
| bf-kobra | 1.49 | 0.96 | 2.6e-07 | 587912->603020 | c6ba042287d7 |
| bf-titan | 3.21 | 2.11 | 1.4e-07 | 604564->621800 | 2aaded98b1f8 |
| bf-viper | 1.14 | 0.79 | 1.5e-07 | 563404->576476 | 1b3e3d3e1fb5 |
| bf-finxsse | 2.99 | 2.49 | 2.4e-07 | 558980->575388 | be2f29a85c84 |

Staged GLBs mirror repo paths under `stage/roster/<id>/attires/attire1/model-rigged.glb`. Proof: `proof/candidates20-bind-light.png` (all 20 bind + light stress, real embedded texture where single-atlas; multi-material rin/kai/megami/chatur/ryusan render clay/single-texture in my proof renderer — judge shape, not colour) and `proof/fixed8-before-after-light.png`. Gate data: `stage/game/data/lane-a-candidates-regate-20261227.json`.

## Flags (locks / wrong-base risks)

- **Rin main model is NOT the approved base.** Main `game/assets/models/rin-body-v2.glb` is mesh `rin_truth_silhouette_v2`, materials rin_white_silhouette/rin_black_aura/rin_teeth, no textures, 20 joints, 10,232 degenerate bind tris, 270 distant-influence verts, stress-fail (light 3.74%). Do not build on it; approved jaw-crack base (PR #2141 line) must be restored/pointed to first. Not touched here.
- **Onyx:** main attire1 is the street walking-statue bind (green-hair, arms-down walking pose in proof), stress-worst of the 20 (light 4.55%). PR #2206 says attire1 street untouched, spiked/corset/straightjacket = attires 2/3/4 — that conflicts with the lane brief's 1 spiked/2 corset/3 straightjacket/4 street-unused order. Reconcile order before merging either. Not touched here.
- **Cipher** stress-passes (light 0.88%) consistent with PR #2203 fixed/locked. Not touched.
- **Okashii** stress-passes easily (light 0.05%), consistent with approved. 64,376 tiny influences + 20 degenerate tris are cosmetic at this gate level. Not touched.
- **Kai** crush ~0.00% but proof shows red spiky soul form (kai_red prim) — shape verdict is V's eye, crush gate cannot see it. 22 joints only.
- **Megami** stress-passes stance/walk/light but has 4,812 degenerate bind tris and Dec-22 leg fails (ankle twist/toes backward) that this stress gate does not measure. Not promotable without leg gate.
- **Ryusan** stress-passes now (light 0.55%); Dec-22 knee-backward fail not measured here.
- Visible cloth stretch in light stress proof: bf-finxsse, bf-jager, bf-maime, bf-stick-up shirts/backs stretch cape-like between arms — weights issue smoothing only partly helps (finxsse staged, still 2.49% mean).
- bf GLBs are non-spec meshopt (bufferViews reference a fallback buffer that is not declared; glTF-Transform refuses them, three.js decodes). Worth a repack lane so industry tools can read them.

## Next

1. V plain yes -> run game-clip roster gate on 20 candidates + 8 fixed GLBs; only that promotes clean count.
2. Restore/point Rin to approved base; reconcile Onyx attire order.
3. Cody/onyx hip-field weight work; finxsse/jager/maime/stick-up cloth-field work.

— Muse Cape (lane A)
