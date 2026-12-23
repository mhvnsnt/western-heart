# Rin Kunimitsu deformation fix v11 — 2026-12-23

Owner verdict on v9 animated proof: legs/knees/torso/arms bend and fold weird.

## Root cause (measured)
Original skin weights assigned each bone segment `parent -> joint` to the
joint at its END. Upper-arm verts were weighted to forearm, thigh verts to
shin, torso verts to neck (weight mass: thigh 51k vs shin 175k, upperArm 58k
vs hand 135k). Every bend therefore folded the segment above it —
candy-wrapper arms, folding knees, collapsing torso. The GLB stance clip was
also stored raw in Tekken frame (+Z, left +X); only the proof renderer
converted it, so in-engine playback would have been wrong-frame.

## Fix
- Segment-correct weights: segment `joint -> child` owned by JOINT, Gaussian
  falloff scaled by segment radius, anatomical region masks (arms/legs/torso,
  no cross-midline bleed, no global bone competition), top-4 normalized.
  Head/jaw/mouth-corner weights preserved verbatim above the neck band —
  teeth/mouth v8 sealed cavity untouched. Original Tripo topology/texture
  preserved (no simplify/retopo; deformation quality comes from weights,
  pivots and twist distribution on the dense uniform Tripo topology).
- Twist joints added: upperArmTwist/forearmTwist/thighTwist L/R (73 joints
  total), axial-graded weight split, driven at 50% of parent rotation in the
  baked stance clip (standard forearm/thigh twist distribution).
- Kunimitsu stance retarget BAKED into the GLB in Rin frame (+X forward,
  anatomical L/R swap + yaw conjugation from Tekken frame), hips translation
  leg-ratio scaled (0.43) and grounded, twist channels included. No runtime
  frame conversion needed.
- Weight mass after: thigh 108k / shin 166k / foot 62k, upperArm 70k /
  forearm 73k / hand 96k, hips 197k / spine 161k / chest 170k — balanced
  along each chain instead of piled on end joints.

## Strain audit (300k sampled edges, stance frame 0, before -> after)
- p50 edge strain 0.063 -> 0.032
- p95 2.347 -> 0.532
- p99 4.407 -> 1.785
- edges >50% strain 79,072 -> 16,010
- max remains large on degenerate/aperture-cut micro-edges (named, not hidden)

## Files
- `roster/rin/source/rin-kunimitsu-rigged-v11.glb.part00..07`
  (cat parts > glb; 64,215,652 bytes, sha256 b23cfe94…16206c)
- `roster/rin/source/rin-deform-fix-manifest.json`
- Proof: `docs/proof/rin-deform-before-after.png`,
  `docs/proof/rin-kunimitsu-v11-animated.gif` (software render, not in-engine)

## Honest owed
- In-engine capture/verdict; finger joints still zero-weight (hand rides);
  corrective morphs for extreme poses not yet; other Kunimitsu clips need the
  same baked-retarget treatment as stance (wiring PR #2072).
- Merge green-only, stacked conceptually on #2072 (rig/collision).

— Muse Cape
