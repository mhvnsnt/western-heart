# Rin ooze stream + chin/neck spot fix — 2026-12-23

Owner critiques: PR2105 ooze one blob not stream; black spot beneath
chin/around neck regressed (not in PR2103); PR2103 above-waist spill
was GOOD, only below-waist diagonal slide needed change; exit forward
a little higher, closer front, from teeth/tongue area right underneath
top teeth over bottom teeth over lips then down gravity.

## Diagnosis (measured, PR2103 vs PR2105)
- Chin/neck spot: PR2105 chin_neck contacts only 9 (PR2103: 10,642).
  Spot was interior reservoir density rendered outside oral bag:
  fat kernel R0.070/iso1.65 + 480 prefill + no backface cull made
  interior mesh protrude beside jaw/neck as persistent black patch.
  Not exterior ooze.
- Blob: PR2105 spill only 188 particles total, adhesion band
  0.055/strength 2.6 glued exterior film at chin, iso1.65 fat mesh.
- Diagonal: region-rotation render transform bent falling stream;
  thigh adhesion slide in sim.

## Fix (do not overchange good parts)
- Above-waist restored PR2103: emission seep45/pulse280, skin
  friction 7/s, rheology unchanged (8 Pa.s, Bingham 180 Pa).
- Kept only: spill gate over teeth/lips (mouth SDF collision,
  under-jaw sealed, unspilled 0), gravity detach below waist,
  chin/face/chest SDF catch adhesion above waist.
- Exit higher/front: gate z>=0.124, y 0.575..0.675 (under top teeth,
  over bottom teeth/lips), forward vel then gravity down.
- Render exterior stream only; interior density masked to oral bag;
  floor pool not meshed; thin kernel R0.034/iso1.35; single
  translation to posed mouth, no region rotation (world vertical).

## Audit
- Spill gate particles 1,007 (PR2105: 188), gate y 0.575..0.603,
  z>=0.124; teeth contacts 86,543, lip 37,622, tongue 40,636.
- Stream length max 1.57 m, exterior particles max 1,007.
- Chin lateral mesh verts frame22: 14 (natural drip passing);
  chin_neck exterior particles frame22: 63, frame39: 3 — no
  persistent spot; under-jaw unspilled 0.
- Detached drops 116, thigh diagonal slide steps 19.
- Locked base byte-identical + aura; software render, not in-engine;
  bind-pose SDFs; stream thins late in loop as reservoir jams
  (honest gap, owner eye verdict owed).

Proof: docs/proof/rin-ooze-stream.mp4 + closeup.
— Muse Cape
