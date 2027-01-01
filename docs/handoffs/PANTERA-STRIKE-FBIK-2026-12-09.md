# Pantera STEP7: full-body pose matching on all King T7 strikes, strings and stances (2026-12-09)

Branch `feat/t7-strike-fbik-20261209`. Proof: `docs/proof/2026-12-09/pantera-strike-fbik/README.md`.

## What ships

- **Solver.** The generic full-body solver from #1902 (`game/js/t7-fbik.js`, solveT7FullBody) now runs on every single-fighter
  T7-data clip Pantera plays: strikes, strings, stance moves (BT / FC / SS / WS), the T7 stance and walk / crouch loops.
  - `t7BodyWorldJoints(skel, rec, f, q, s, hipsW)`: King T7 forward kinematics for frame f, placed in the world the same way the
    retarget places the clip (model world rotation x the 180 degree yaw for -Z rigs, hipScale x model scale), hips on the posed hips.
  - `solveT7FullBody` makes every mapped joint point the way the T7 joint points, at Pantera's own bone lengths.
  - `t7PoseSnapshot` / `t7PoseBlend`: during a crossfade the solve is blended by the clip's effective weight.
  - `t7FootContact(bones, side, tgt)`: two-bone leg IK that keeps the knee plane and the foot's world rotation.
- **Foot contacts.** A T7 foot is planted when it is within 3 cm of its rest height and moves under 1 cm per frame. The planted
  feet set the hips height (the whole solved body moves down or up by the smallest demand, then re-solves), each planted foot is
  locked where the solve put it at contact onset, the lock follows T7 when it drifts more than 1.5 cm, and the leg reaches the lock
  with `t7FootContact`.
- **Wiring.** `t3anims.js` retargetT3Clips keeps the T7 source frames on T7-data clips (`userData.fbikSrc`, `fbikSkelId`).
  `fighter.js` `_applyT7BodyFbik()` runs after the throw pair warp, only for fighters in `T7_BODY_FBIK_FIGHTERS` (pantera), never
  on a throw pair (pairs keep their own #1902 solve). Off switches: `window.__whT7BodyFbik = false`; `'measure'` reports the
  mixer-pose error against the same targets without changing the pose (the proof's before numbers).
- **Tests.** `test/t7-body-fbik.test.mjs` (8): strike, string and stance frames solve to 3 cm or less on a non-King mock rig, foot
  contact reach / lengths / rotation, the blend at weight 0, and the wiring.
- **Tools.** `tools/promo-capture/pantera-fbik-pose-probe.mjs` (live game probe: MOVE from parity-tests or POSE idle / crouch /
  walkf / walkb / bt), `tools/promo-capture/throw-pose/make_fbik_body_video.py` (T7-vs-WH MP4, per-joint overlay, metrics).

## Results

See the proof README for the per-joint table.

## Open

- Legs: keeping planted feet on the floor with Pantera's leg lengths moves the knee and foot off the T7 direction. The upper body
  (spine, chest, neck, head, arms, hands) matches exactly; the leg residual is reported per item.
- Face Buster total 35 vs T7 70/65 (pre-existing, unchanged). Floor-break bonus damage from stagebreaks.js can add 12 to a launch
  in the parity harness (BT.1+2).
- The show clips (intros / wins) could take the same solver; not wired in this step.
