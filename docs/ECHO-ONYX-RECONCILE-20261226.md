# Echo/Onyx reconcile PR #2196 vs #2197 — 2026-12-26

Owner: arms look broken/weight-skin issues in the #2196 pictures, fixed in the
bodies/heads-exact (#2197) pictures. Why?

## Why (measured)
- Different proof poses. #2196 posed-after = extreme stress pose (Head 25°,
  Neck 10°, Arm X ±40°, Spine2 8°). #2197 pose-after = mild guard
  (Arm Z ±50°, ForeArm Z ±40°, legs). Same-pose renders in
  `docs/proof/echo-onyx-reconcile/` prove it.
- #2196 never reweighted arms: face/hair rigid to Head + claw-helper bleed
  removal only. Forearm/hand skin stayed Hips/leg/torso-weighted, so in the
  extreme pose forearms stayed down while upper arms rotated = broken bent arms.
- #2197 reweighted body/arms (segment field 55% + diffusion, head frozen
  exact) so arms follow the bone — but Blender re-export, head weights frozen
  (Echo face stretch not fixed), and in the same extreme pose Echo claw
  fragments detached and Onyx bell sleeve still wings/slabs.

## Merged best (this update, on #2197 branch; #2196 superseded/closed)
Original skeleton/topology/UV/texture preserved (binary weight edit, no
Blender re-export): #2197 segment reweight + anatomical gates (no leg weights
above hips, no arm/claw below, lateral |z|>0.26 arm-chain only, hand/claw
islands arm-chain, small claw islands rigid Hand) + #2196 face/hair rigid
Head (Echo 1243 verts, Onyx 779) + claw-helper non-hand removal.
Bind head shape/position untouched (Onyx tilt, Echo stretched mouth in mesh).
Zero core zero-mass both. Weight-grad p95 Echo 0.107, Onyx 0.095.
Echo extreme pose: arms/hands/claws attached clean. Onyx extreme: arms
attached, bell-sleeve slab/wing remains in extreme pose (all three versions);
mild guard clean. Honest limit, owner verdict owed.
Software Blender Cycles proof, not in-engine; dynamic-clean unchanged 19/83.

— Muse Cape
