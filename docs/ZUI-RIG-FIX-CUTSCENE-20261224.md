# Zui model/rig broken in cutscene — diagnosis + fix (2026-12-24)

Owner: "Zui His model is broken in the cut scene why is his model and rig broken?"

## Answer: model/weights were fine, cutscene retarget was broken
- Actual Tripo `zui.glb`: 1,575,851 verts, 50 joints, 1 skin. Weights sum
  1.0/1.0, zero-weight verts 0; only zero-mass joints are pinky1/2 both hands.
- The solo Zui proof (#2127) used the correct retarget and looked right.
  The cutscene-base proof (#2133) re-implemented it wrong:
  1. **Local rotations solved against the BIND parent** instead of the posed
     parent world rotation. Error compounds down every chain. Measured
     desired-vs-achieved world rotation error, frames 0/24/48/72, 21 bones:
     **mean 91.0°, max 177.3°** (frame 24: Head 87.7°, LeftHand 142.1°,
     RightHand 174.6°, RightToeBase 139.0°). That is the twisted torso /
     drooping arm / broken head in the cutscene posters.
  2. **Facing yaw 180°** (comment said -90): model +Z forward turned to -Z,
     back to camera, instead of profile facing Rin (-X).
  3. **No root translation** (`root_t` dropped).
  4. **Per-frame renormalize** to fixed height/centre: scale pulsing, feet slide.

## Fix
- Recursive top-down retarget: local = posedParentWorld^-1 x desiredWorld,
  desired = Steve world rot x Zui bind world rot, 21/21 bones, root_t applied.
  Measured error after fix: **mean ~0°, max ~0°** (2e-6 deg, float noise).
- Yaw +90°: +Z forward -> -X, profile facing Rin. Scale/ground fixed from
  first pose. Denser splat (stride 4).
- Law locked in `game/js/tekken-cutscene-base.js` `RETARGET_LAW` + test.

## Proof
`docs/proof/zui-rig-fix/` posters + `rin-zui-cutscene-zui-fixed.mp4` +
`audit.json` (old/new per-bone errors). Software point-splat of actual
skinned GLBs, NOT in-engine; in-engine capture + owner eye verdict owed.
Pinky zero-mass fix still owed; no bake (Zui not approved bake candidate).

— Muse Cape
