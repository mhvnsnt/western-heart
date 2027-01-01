PARTIAL — measured fixes/wiring in this lane; dynamic-clean count does not move until game-clip gate + owner eye.

# Lane B — failed-unchanged small bf models weight fix (2026-12-27)

Staged only, no push/PR. Source: main `fa7b0eeb` models from the clean-recount
registry. No open PR fixes these 12 (checked 138 open PRs read-only; nearest
are Onyx #2206/#2210, whose method this reuses). No approved-lock fighter
touched (none of the 12 is Rin/Slice/Dio/Deathfang/Cipher/Onyx etc.).

## Method (industry automation, prior Onyx lanes, same 58-joint template)
Segment-distance weight field + anatomical gates + mesh diffusion →
forbidden-assignment strip + constrained harmonic diffusion → island
coherence + continuous arm-chain field → region classification
(arm/torso/head/leg per island+vertex), incompatible-region mass zeroed,
constrained harmonic smoothing projected to the allowed mask, top-4 prune.
Five variants measured per fighter (cleanup, cleanup×2, stage123,
stage123+cleanup, stage123+cleanup×2); chosen by score = Σ tris>1.5× strain
+ 200·Σ crush-edge% + 0.25·Σ seam>1cm + 25·island-stretch>1.3 over
guard/stance/extreme/arms-up/elbow/leg/kick software poses.
Weights only: POSITION/NORMAL/UV/indices/nodes/skins/image bytes audited
identical vs decompressed source for all 12; meshopt-medium staged GLBs
decode-verified (verts/joints/images/weight sums in data JSON).

## Measured before → after (tris with max edge strain >1.5× bind)
| fighter | variant | guard | stance | leg | kick | stance crush-edge% | incompatible bleed mass | stance seam pairs >1cm | staged bytes |
|---|---|---|---|---|---|---|---|---|---|
| bf-aaron-ruben | stage123+cleanup2 | 652→5 | 1049→9 | 468→4 | 621→29 | 0.948→0.002 | 629.1→0.0 | 0→969 | 344612 |
| bannon | cleanup | 248→192 | 466→210 | 309→158 | 303→183 | 0.276→0.324 | 543.0→0.0 | 0→3 | 347344 |
| bf-edwin-kennedy | stage123+cleanup | 521→4 | 955→10 | 507→2 | 507→4 | 0.774→0.011 | 445.5→0.0 | 0→642 | 337192 |
| bf-el-toro-de-oro | stage123+cleanup2 | 720→23 | 1215→51 | 540→5 | 548→4 | 1.041→0.004 | 563.4→0.0 | 0→784 | 525488 |
| bf-master-sensei | stage123+cleanup2 | 675→10 | 1092→14 | 498→2 | 562→8 | 1.122→0.0 | 773.5→0.0 | 0→927 | 441512 |
| bf-pablo | stage123+cleanup2 | 367→49 | 764→50 | 511→1 | 587→3 | 0.681→0.059 | 385.5→0.0 | 0→966 | 528420 |
| bf-stan-combs | stage123+cleanup2 | 475→48 | 1016→50 | 617→3 | 634→1 | 0.833→0.033 | 420.9→0.0 | 0→830 | 350876 |
| bf-static | stage123+cleanup | 525→14 | 992→14 | 578→2 | 619→0 | 0.696→0.0 | 450.9→0.0 | 0→856 | 489576 |
| bf-tarzanian-devil | stage123+cleanup2 | 849→8 | 1620→11 | 924→0 | 1363→45 | 2.1→0.0 | 2481.0→0.0 | 0→972 | 632272 |
| bf-triple-xxx | stage123+cleanup2 | 429→2 | 856→39 | 539→1 | 585→2 | 0.678→0.0 | 651.7→0.0 | 0→827 | 388316 |
| bf-tyneshia | stage123+cleanup | 552→4 | 1043→4 | 652→4 | 593→2 | 0.781→0.0 | 497.2→0.0 | 0→812 | 529848 |
| bf-wreck-patterson | stage123+cleanup2 | 320→32 | 690→33 | 438→0 | 464→0 | 0.8→0.015 | 314.8→0.0 | 0→718 | 392448 |

Full per-pose strain p95 / tris>1.5× / tris>3× / crush% / seam / island
stretch, variant scores, foot/toe mass: `game/data/lane-b-bf-unchanged-20261227.json`.
Proof: `docs/proof/lane-b-bf-unchanged/` — all-12 sheet + per-fighter
bind/guard/stance/kick/stance-side before/after (software skinning, full
source mesh, textured; not in-engine).

## Ankle twist / toes backward (Dec 22 gate) — honest status
Those gate numbers measure posed BONE rotations through the game's clip
retarget (`tools/anim/leg_gate.mjs`), not weights, so a weights-only fix
cannot move them. Bind check on all 12: identical template skeleton, toe
joints forward of ankles (forward dot ≈ +0.71/+0.72 L/R, toe mass now
nonzero after cleanup where it was ~0–4 on several). Tarzanian/Triple-XXX
toes-backward in clips is therefore animation-bank/retarget-side, still
owed there; not claimed fixed here. What weights did fix: foot/shin bleed
(foot mass redistributed, incompatible mass → 0), which is the visual
twist/tear component.

## Honest remaining defects
- Seam trade (named in Onyx lanes too): coincident cross-island seam pairs
  separate more in stance after region cleanup (table, last metric) —
  islands move coherently instead of tearing; mostly hidden shells in
  proof renders, owner eye + in-engine capture owed.
- Bannon improves least (cleanup variant; stage123 made him worse and was
  rejected by score): guard 248→192, stance 466→210 tris>1.5×, crush-edge%
  up slightly in some poses. His source weights were already the cleanest
  of the 12; dreadlock/head mass is the hard part.
- Elbow/extreme poses retain the most residual tris>1.5× on several
  fighters (see data JSON); finger joints mostly zero-mass (hands ride
  Hand bone), same as source/Onyx.
- Software proof only. Dynamic-clean count NOT claimed changed; in-engine
  stance/guard capture + Dec-22-style clip gate re-run owed after landing.

— Muse Cape (lane B)
