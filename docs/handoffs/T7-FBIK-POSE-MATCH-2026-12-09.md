# T7 full-body throw pose match (FBIK), 2026-12-09

Owner's ask (2026-12-09): every joint of the thrower and the receiver within 3 cm of the T7 pose on every frame, for
1+3, 2+4, Giant Swing, d/f+2+3, d/b+2+3, u/b+1+2, u+1+2, b,n,f+1+2, the Arm Breaker chain and the RAS chain, using the
UE5 IK Retargeter (global chains) plus a Full Body IK pass in the Contextual Animation style, as a generic solver.

## Method (game/js/t7-fbik.js, wired in game/js/fighter.js)
1. **Contextual Animation scene + Motion Warping.** Both actors share one T7 pair scene, scaled by the thrower's clip
   hip scale s (Pantera s = 0.8526). Roots are driven by t7PairPos(..., s).
   [Contextual Animation](https://dev.epicgames.com/documentation/en-us/unreal-engine/contextual-animation-in-unreal-engine),
   [Motion Warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine).
2. **IK Retargeter, chains in global mode.** Each WH bone takes the King T7 FK world direction at the WH rig's own
   bone length. The pelvis and chest groups are carried by the T7 group frame (spine axis plus the pelvis or shoulder
   line). The receiver's hips use its own scale kR while grounded and the thrower's space and scale while lifted
   (#1881 lift weight).
   [IK Rig / IK Retargeter](https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine).
3. **Full Body IK pass.** Parent-first swing of every bone onto its target (the FABRIK forward pass, Aristidou &
   Lasenby 2011, Graphical Models 73(5)).
   [Control Rig Full Body IK](https://dev.epicgames.com/documentation/en-us/unreal-engine/control-rig-full-body-ik-in-unreal-engine).
4. **Solve timing.** The solve runs after each fighter's mixer update, and the last update in the tick wins. An
   earlier "both seen" gate drifted out of phase on chain links: the receiver's mixer overwrote the solve, leaving it
   0.2-0.5 m off on Arm Breaker > Chicken Wing. That was fixed in c7de038.
5. **Generic entry point.** solveT7FullBody(bones, t7World, { hips }) returns { targets, err, max }. Any fighter can
   call it with its own bone map, and the T7_FBIK_ALIAS table maps Chest|Spine2 and Spine|Spine1.

**Toggles**
- window.__whT7Fbik = false restores the old #1881 path. The before-runs use it.
- window.__whT7Contact = true applies the thrower's hand-contact IK. By default it only measures the gap.

## Results (both fighters, all 17 joints, every pair frame; metric = distance to the per-rig T7 reference)
See docs/proof/2026-12-09/pantera-throw-fbik/metrics/*.fbik.json for the per-joint median, p95 and max.

| throw | after worst joint max | before (#1881) worst max / median |
|---|---|---|
| 1+3 | 0.0001 m | 1.33 / 0.42 m |
| 2+4 | 0.0001 m | 1.42 / 0.44 m |
| d/f+2+3 | 0.0001 m | 1.58 / 0.43 m |
| Giant Swing (f,n,b,d/b,d,f+1) | 0.0001 m | 2.66 / 0.40 m |
| d/b+2+3 | 0.0001 m | 1.38 / 0.36 m |
| u/b+1+2 | 0.0001 m | 1.57 / 0.51 m |
| u+1+2 | 0.0001 m | 1.60 / 0.51 m |
| b,n,f+1+2 | 0.0001 m | n/a: back pair frame; the offline rebuild assumes the front one |
| Arm Breaker > Chicken Wing > Rolling Death Cradle | 0.0001 m | 1.45 / 0.36 m |
| RAS > Backdrop > German > Power Bomb > Giant Swing | 0.0001 m | 1.83 / 0.43 m |

## Honest caveats
- The "before" numbers use the same per-rig reference. They include pre-snap first frames and the scene-scale
  difference, so they are larger than #1881's published numbers against raw T7 (0.09-0.36 m).
- The reference is the T7 pose at each WH rig's own proportions. Against the raw T7 scene (grey lines in the
  overlays), the receiver's worst joint is 0.39-0.62 m off because Demonio is smaller (kR 0.73 vs s 0.85).
- For the same reason, the thrower's hands miss the receiver's grab points by about 0.29-0.35 m on 2+4.
  __whT7Contact closes part of that gap, but it pulls the hands off the T7 lines.
- There is no floor fix-up yet: a few Rolling Death Cradle ground frames put the receiver's feet slightly below the floor.

## Reproduce
- tools/promo-capture/pantera-throw-pose-probe.mjs <out.json> <input> (FBIK=0|1, POSE_SHOTS=1, THROW_OPP_BT=1)
- tools/promo-capture/pantera-chain-pose-probe.mjs (CHAIN_CASE json, FBIK, POSE_SHOTS)
- tools/promo-capture/throw-pose/fbik_compare.py metrics|overlay|video
