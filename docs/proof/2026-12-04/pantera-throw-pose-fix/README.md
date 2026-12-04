# Pantera King T7 throw pose fix (2026-12-04, America/Chicago)

Problem (owner, 2026-12-04): the throw frames did not match the T7 mocap for the receiver and the thrower.
Measured cause (throw-pose check, `tools/promo-capture/throw-pose/`): the retarget scales each clip's hips-height track
by that rig's own hip ratio, so a receiver being LIFTED by Pantera's arms ended up 0.4-0.5 m below where the T7 data
puts it (2+4 T7 f45-69: receiver hips 1.10 vs T7 1.51), and Pantera's hands were not on the receiver
(Giant Swing hand gap 0.28 vs T7 0.15 m). The decoder and pose layer were ruled out (TKMovesets2 head-to-head: identical).

## Method (industry standard for one paired animation on two body sizes)
- Unreal Engine 5 Contextual Animation: one shared scene/pair frame, each role's track authored relative to it, plus
  per-role alignment and IK tracks sampled from the paired animations.
  https://vorixo.github.io/devtricks/contextual-anim/ ,
  https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/ContextualAnimSceneAsset?application_version=5.2
  ("sample_rate ... used when sampling the animations to generate alignment and IK tracks")
- Unreal Engine 5 Motion Warping (warp a root track toward a sync point / warp target):
  https://dev.epicgames.com/documentation/unreal-engine/motion-warping-in-unreal-engine
- Two Bone IK hand contact (effector = partner contact point):
  https://dev.epicgames.com/documentation/unreal-engine/animation-blueprint-two-bone-ik-in-unreal-engine

Applied here (`game/js/fighter.js` `_applyT7PairWarp`, helpers in `game/js/t7-throw-clips.js`):
1. Receiver lift: while the T7 receiver's hips are above their standing height, the receiver's hips height is driven in
   the THROWER's space at the THROWER's scale (thrower hips as posed + thrower scale x T7 receiver-minus-thrower hips
   height), so the lift follows the thrower's arms. Grounded frames keep the receiver's own scale (own standing-hip
   delta). Blend: smoothstep over the first 0.15 m of T7 lift (no pop).
2. Thrower hands: on T7 contact frames each hand is pulled toward the receiver's grab joint + its T7-relative offset
   (`throws/contacts.json`, made by `tools/anim/t7_throw_contacts.py` from King T7 FK of both clips), solved on the
   Arm/ForeArm chain with the game's existing `_ik`, correction capped at 0.15 m. Both held to the T7 data.
No model, bone, arena, sky, lighting or color change. No T3 King.

## Before / after (live build, Pantera vs Demonio, every virtual frame, metres)
| throw | receiver hips on lift frames (median / max) | receiver head on lift frames | thrower hand -> receiver gap, WH vs T7 (median), abs diff |
|---|---|---|---|
| 1+3 (no lift frames) | - | - | 0.134 vs 0.109, diff 0.048 -> 0.103 vs 0.109, diff 0.016 |
| 2+4 | 0.406 / 0.439 -> 0.138 / 0.239 | 0.441 / 0.503 -> 0.190 / 0.290 | 0.129 vs 0.144, diff 0.057 -> 0.132 vs 0.144, diff 0.028 |
| Giant Swing | 0.388 / 0.543 -> 0.187 / 0.229 | 0.372 / 0.518 -> 0.198 / 0.242 | 0.278 vs 0.153, diff 0.145 -> 0.189 vs 0.153, diff 0.052 |
(`metrics-before-after.json`; 2+4 T7 f59: receiver hips T7 1.61 / WH 1.48, was 1.18.)

Remaining, not changed by this rule: the Giant Swing mid-swing (T7 f185-221, receiver held horizontally with hips at or
below standing height, so the rule keeps its own scale) is still 0.2-0.3 m low; Pantera's knees (leoman rig anatomy) and
the receiver's limbs (Demonio proportions) differ from King by body shape. Thrower hands moved 0.02 m further from
King's absolute hand positions (median 0.11 -> 0.13) because they now follow the smaller receiver.

## Video (side by side, synced, HUD off)
Left: King T7 stick mocap (FK of the same clip frame; orange thrower, blue receiver) with the WH joints dashed on top.
Right: WH live side camera at the same virtual frame.
- `pantera-1+3-t7-vs-wh.mp4`, `pantera-2+4-t7-vs-wh.mp4`, `pantera-giant-swing-t7-vs-wh.mp4`
- `pantera-throws-pose-fix-reel.mp4` (all three, 9.7 s); `reel-every-0.5s.jpg` = frames pulled every 0.5 s and checked.
- `lift-2+4-before-after.jpg`, `lift-giant-swing-before-after.jpg`, `contact-1+3-before-after.jpg`: before (top) / after
  (bottom) side overlays at the lift / contact frames.
Note: from the side camera Pantera's mane hides part of the receiver during the 2+4 lift; the left panel shows it.
