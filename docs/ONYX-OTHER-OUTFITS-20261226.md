# Onyx other outfits rigged clean — 2026-12-26

Owner: "You gotta go get her other outfits and attires and rig them because
this one is not set up good because its arms was down to the side... she has
other outfits that aren't statues with their arms down to the side like
this one."

## He was right about attire 1
Attire 1 = `ONYX_street` — walking-stride statue bind, baggy sleeves, arms
down fused beside her thighs, head tilt. That bind is why every arm fix on
it fought hand/thigh proximity bleed. Attire 1 unchanged in this lane
(head tilt kept, old card exact alternate PR #2194).

## Other outfits found + rigged
Source: `mhvnsnt/Brutal-Fist` `public/models/` (her original game):
- Attire 2 SPIKED — `ONYX_skinned.glb`, 13,650 verts
- Attire 3 CORSET — `ONYX_corset_skinned.glb`, 13,804 verts
- Attire 4 STRAIGHTJACKET — `ONYX_straightjacket.glb`, 12,644 verts

All three stand clean (arms separated from thighs, fitted/sleeveless), same
58-joint Mixamo skeleton as attire 1. Clean rig per outfit, weights only:
segment-distance field + anatomical gates + diffusion → forbidden-assignment
strip + harmonic diffusion → island coherence → continuous arm-chain field
(no island identity) → small-island coherence. Geometry/topology/UV/texture
byte-identical to source (audited), material doubleSided, meshopt medium,
decode-verified 58 joints.

Wired: `bf-onyx-attire2/3/4` in `game/js/assets.js`, picker ladder in
`game/js/attires.js` (1 STREET / 2 SPIKED / 3 CORSET / 4 STRAIGHTJACKET).

## Measured (guard pose, arms lifted; strain = posed/bind edge ratio)
- SPIKED: strain p95 1.453 → 1.061, tris >1.5x 858 → 78
- CORSET: strain p95 1.206 → 1.042, tris >1.5x 556 → 73
- STRAIGHTJACKET: strain p95 1.894 → 1.028, tris >1.5x 1231 → 73
- Core zero-mass joints: 0/3 outfits. Leg pose also improved all three.
- Trade named: cross-island seam separation rose (islands move coherently);
  seam-over-1cm pairs guard 63/33/80.

Proof: `docs/proof/onyx-other-attires/` — bind vs guard sheet + individuals,
Blender 4.2.3 Cycles, full source mesh, no decimation/flat-fill.

## Honest limits
- Software skinning-sim + Blender proof, not in-engine. Dynamic-clean
  stays 19/83, claimed 0 new. Owner eye verdict + in-engine capture owed.
- Straightjacket left sleeve/strap fragments still shred in extreme lateral
  guard (jacket patch shell); base/corset arms lift clean in proof.
- Finger joints mostly zero-mass (hands ride Hand bone), same as attire 1.

— Muse Cape

## Weight cleanup round (owner 2026-12-26 evening)

Owner: "skin and bone mapping and weight mapping issues... leaving part of
the arms and hands down at the hips like connected to the hip weights."
Measured root cause: single patches/verts carrying incompatible region
weights — Hips+Hand, Leg+Hand, Hips+ForeArm — so part of a sleeve/hand
patch stayed at the hip while the arm lifted (corset thin spike line,
straightjacket fragments hanging at the hip, spiked sleeve tear).

Automated fix, all three attires, weights only (geometry/UV/texture/
skeleton byte-identical, doubleSided kept, meshopt medium):
anatomical region classification per island (centroid skeleton-segment
distance minus bone radius; large islands per-vertex), incompatible region
mass zeroed (arm/hand class keeps no Hips/Spine/Leg mass and vice versa;
only height-gated shoulder/hip blends allowed), constrained harmonic
smoothing on the mesh graph projected to the allowed mask every iteration,
top-4 prune + renormalize. Industry weight-cleanup pattern (Maya prune /
ngSkinTools masks), no hand painting.

Measured (guard pose; tris>1.5x strain):
- SPIKED: incompatible mass 860.4 -> 0; guard tris 78 -> 2; island stretch max 1.46 -> 1.15
- CORSET: incompatible mass 770.8 -> 0; guard tris 73 -> 4; island stretch max 3.24 -> 1.16
- STRAIGHTJACKET: incompatible mass 956.2 -> 0; guard tris 73 -> 5; island stretch max 1.24 -> 1.16
- Arms-up/elbow/extreme also improved all three; core zero-mass 0/3.
- Honest: leg pose remains highest strain (spiked 109 tris>1.5x) — named,
  not hidden. Blender Cycles software proof, not in-engine; dynamic-clean
  stays 19/83, owner eye verdict + in-engine capture owed.
- Slots follow owner reorder: 1 SPIKED / 2 CORSET / 3 STRAIGHTJACKET main;
  attire 4 street arms-down UNUSED pending, untouched in cleanup lane.

Proof: `docs/proof/onyx-other-attires/onyx-*-weight-cleanup-*.png`
(before/after guard + after bind, Blender 4.2.3 Cycles, full source mesh).

— Muse Cape
