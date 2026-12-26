# Rig fix six — Diablo, Dio, Dorowani, Charger, Deathfang, Slice (2026-12-26)

Owner: "Diablo Dio Dorawani charger Death Fang and Slice all look like they're rigs and
skeletons are broken and twisted up in these pictures. Fix all of them using the way we've
been fixing all the other ones the industry standard way no shortcuts. And then show it to
me fixed."

Method (same as prior lanes): diagnose bind vs animation on the actual main GLBs, pivots
refit to measured mesh landmarks, segment-distance reweight with side gating, IBMs
recomputed, animation retargeted to the new bind, topology/indices/UV/materials/textures
preserved byte-identical (hash-checked), no simplify/flat-shade/texture-clean. Tools:
Blender 4.2.3, glTF-Transform, meshoptimizer (EXT_meshopt_compression + KHR_mesh_quantization
on final files, same format family as the source files).

## Root causes + fixes
- **Diablo**: mesh/skeleton bind-frame mismatch (mesh faces +x, skeleton −z) → weights
  painted in the wrong frame, 34/53 joints zero mass incl. whole LeftArm chain, sleeve
  weighted to Hips/Spine = Idle slab. Yaw-aligned, pivots refit, reweighted, Idle kept.
  Zero-core-mass 7→0, wsum err 4.88e-4→1.9e-7, bind-recon 3.2e-7.
- **Dio**: weight bleed (RightArm mass 162,174 incl. skirt), 15 zero-mass joints, thumb
  pivot 1.19m out, boxing clip absolute rotations for a different bind (hand behind back,
  feet floating). Dequantized, pivot fixed, clip delta-retargeted from bind
  (`CMU135_04_boxing_delta_from_bind`), reweighted. Edge-strain p95 2.337→0.751.
- **Dorowani**: clean creature mesh, adult-human skeleton (Hips y0.918/Head y1.564 on a
  body with arms at y0.89), 25 zero-mass finger/palm joints. All 73 pivots refit to
  creature landmarks, full-joint reweight, anim retargeted. Zero-mass 0/73, bleed 0.
- **Charger**: axis-split (mesh arms along Z/facing +X vs skeleton arms along X), LeftHand
  mass 0, ForeArms near-zero → Idle slab/wing. Mesh Ry+90 into skeleton space (facing now
  −Z, recorded here), pivots measured, reweighted, anim retargeted. Zero-mass 0/49.
- **Deathfang**: mesh faces −Z vs skeleton/anim +Z (side-swapped, back-to-camera), 24
  fingers zero-mass with pivots ~0.19m outside the hand, hips frozen so idle floats.
  Ry180 + L/R swap, toe repair, finger pivots refit + weights, hips grounded.
  73/73 joints weighted, bleed 0, IBM err 6.1e-8.
- **Slice**: bind mesh baked gait-twist vs clean-T skeleton (claws z−0.632/+0.520, hand
  pivots ~0.55m from claw geometry), 37 zero-mass joints, bleed 3,187, quantization baked
  into IBMs only; leg clip (CMU 135_04 Front Kick) parent-frame delta flipped → feet
  crossed 100% of keys + cross-blended leg weights (58,162 verts) = leg slab. Mesh
  untwisted to T, pivots refit, full re-skin side-gated (cross-blend 58,162→0), hips/UpLeg
  delta conjugation corrected, grounded. Core+finger zero-mass none, bleed 0.

## Proof
`docs/proof/rig-fix-six/{diablo,dio,dorowani,charger,deathfang,slice}-fixed.png`
(+ diablo/slice bind). Blender Cycles renders of the actual fixed models — software
render, NOT in-engine capture. Dynamic-clean denominator unchanged until in-engine
moving proof + owner eye verdict.

## Honest limits
- Segment-distance weights, not hand-painted; cloth follows nearest segment/Hips by design.
- Dio later clip frames (~f30+ swing, ~f40 kick) still streak claw/skirt; delta clip is
  not the original guard stance. Distal fingers on Diablo/Dio remain zero-mass.
- Dorowani deep-crouch frames show some belly/shell crumple; height stays 1.8m
  (scale = owner/engine call). Charger attire2 not refitted.
- Slice bind legs are fused geometry (3,595 centerline-crossing tris, topology preserved);
  a taut sheet can still show between wide-separated legs. Removing it needs seam split +
  inner-thigh fill (topology change) or corrective morph — owner decision.
- Pivot refits change bind translations; embedded anims updated, delta/rotation retarget
  safe, template-translation overwrite would undo. Diablo/Charger facing convention
  (−Z) must be verified in game.

Registry: `game/data/rig-fix-six-20261226.json`, gate `game/tests/rig-fix-six.test.mjs`.

— Muse Cape
