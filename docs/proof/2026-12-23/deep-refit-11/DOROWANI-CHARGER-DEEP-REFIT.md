# Dorowani out-of-frame + Charger axis-split — deep refit (2026-12-23)

Sources (mhvnsnt/western-heart main, downloaded, no repo code executed):
- `roster/dorowani/attires/attire1/source/dorowani-a1-crimson-cheeks-rigged.glb` (30,902,692 B; gh-api raw download truncated at 30,399,502 B, re-fetched complete via raw.githubusercontent)
- `roster/charger/attires/attire1/model-rigged.glb` (17,390,044 B; identical to fix43 src — fix43 out is NOT on main)
Outputs: `out/dorowani.glb` (36,526,352 B), `out/charger.glb` (19,358,784 B).
Script: `dorowani-charger-refit.py`. Gate data: `proof/dorowani-charger-gate.json`.
Proof (clay raster, NOT in-engine): `proof/dorowani-card-before-after.png`,
`proof/dorowani-bind-posed.png`, `proof/charger-card-before-after.png`,
`proof/charger-bind-posed.png`. No PR push (per task).

## Dorowani — root cause + fix
- POSITION was KHR_mesh_quantization int16-normalized, bbox x[-1,1] y[-1,1]
  z[-0.74,0.74], no node dequant transform; the dequant (0.9·P+[0,0.9,0])
  lived only inside the IBMs (IBM-vs-joint-world error 0.900). Any framing
  from raw geometry bbox therefore frames y[-1,1] while the skinned model
  renders y[0,1.8] — out of frame (reproduced in card proof, left panel).
- Skeleton was adult-proportioned (Hips y0.918, Head y1.564, hands
  (±0.46,0.82)) on a Gon-proportion mesh (T-pose arms y≈0.89, hands x±0.90,
  huge head/snout z+0.67, crest to y1.8, shell z-0.67, short legs, splayed
  feet x±0.49). Weight mass sat on non-driven joints: LeftArm 278 vs
  LeftArm.001 44,410; pelvis 125,866/127,390; breasts ~75k each; HeadTop
  97,885; lateral (|x|>0.45) arm-dominant only 11.9%.
- Fix: dequantized POSITION to float (bbox x[-0.899,0.899] y[0,1.8]
  z[-0.668,0.668]), dropped KHR_mesh_quantization, moved 23 core pivots to
  measured landmarks (Hips y0.62, Head y1.30, Arm (±0.30,0.94),
  ForeArm (±0.55,0.90), Hand (±0.72,0.89), UpLeg (±0.16,0.58),
  Foot (±0.28,0.10), Toe (±0.40,0.04)), segment-distance reweight to core
  bones + HeadTop (crest; Head segment extended to snout), side-gated,
  IBMs recomputed. Facing +Z unchanged. Height preserved at 1.8 m
  (internal Gon proportions; no game-scale change invented).
- Gate after: IBM max err 5.9e-08, weight sums 0.9961–1.0039 (uint8),
  verts 1,623,482 preserved, L/R arm mass 111,576/114,577,
  lateral arm-dominant 96.8%, nonzero-mass joints 23/73 (core+HeadTop;
  .001/breast/pelvis/finger joints now inert, kept for compatibility),
  toe mass ~1,986/1,696 (toe-dominant verts 0 — feet are splayed paddles,
  toe is blend-only). Posed test (arms +55°, head yaw 28°, leg swing)
  renders clean, no NaN, bbox x[-0.75,0.74] y[-0.01,1.83].

## Charger — root cause + fix
- Axis-split confirmed: mesh T-pose arms along Z (bbox x[-0.41,0.41]
  y[0,1.75] z[-0.99,0.99], facing +X) vs -Z template skeleton (arms along X,
  toes -Z). Before mass was lopsided/absent: LeftHand mass 0, RightHand
  109, LeftLeg 2,371 vs RightLeg 75,634, toe mass 0.
- Fix (deepens fix43, which only moved arm pivots): mesh Ry+90 into skeleton
  space (anatomical left → skeleton Left, facing -Z — model-facing record
  must read charger "-Z", engine 180° presents front), ALL 22 core pivots
  measured (arms y1.14–1.30, Hand x±0.85 at wrist not fingertip x±0.99,
  Hips y0.98, Head y1.50, Leg y0.48, Toe z-0.24), segment-distance reweight
  with bulky radii (Head r0.26 for mane), IBMs recomputed.
- Gate after: IBM max err 5.8e-08, weight sums 0.9961–1.0039, verts
  1,011,689 preserved, bbox x[-0.994,0.994] y[0,1.75] z[-0.408,0.408],
  L/R arm mass 117,640/118,473, lateral arm-dominant 100%, toe-dominant
  5,060 verts, nonzero joints 22/49. Posed test clean, no NaN.

## Blockers / owed
- No PR push (task scope); GLBs are local in `out/` only.
- In-engine stance/card recapture + dynamic gate NOT run — proof is own
  clay raster + skinning math only.
- Charger attire2 not refitted (same axis-split presumed, unverified).
- model-facing.json charger="-Z" record must land with the GLB.
- Embedded animation (1 clip each) channels target moved joints; retarget/
  bank behaviour (Gon bank for Dorowani, Bryan/Blanka bank for Charger)
  needs in-engine verification — proportion-scaled retarget still owed.
- Dorowani game height: mesh is 1.8 m; if engine does not normalize,
  a Gon scale factor is an owner/engine decision, not applied here.

— Muse Cape
