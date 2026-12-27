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
