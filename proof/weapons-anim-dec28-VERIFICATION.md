# Weapons-anim proof verification — 2026-12-28

PARTIAL: contact proof + test pass; owner eye + device playtest owed.
Signed Muse Fringe.

- Video: `proof/weapons-anim-dec28.mp4` (1280x720, 12.7 s, 12 fps
  stepped headless Chromium/SwiftShader). Panel:
  `proof/weapons-anim-dec28-panel.jpg`. No labels burned in;
  sequence named here only: retrieve table → pickup → carry table
  (walk) → setup table (legs unfold, hands on near edge) → pickup
  ladder → carry ladder → setup ladder (hands on rails as it
  stands) → climb (hands/feet alternate rungs) → dive → pickup /
  open chair.
- Harness truth: real fighter + prop GLBs, staged
  `game/js/weapons-anim.js` pose targets, two-bone CCD IK
  hands/feet on the prop, field timings/targets mirrored. In the
  game the body clip is the real held bank clip (stance/walkFwd/
  walkBack/crouchHold loops, grab/crouch phase-scrubbed); the
  harness has no bank, so lean + root dip + walk steps stand in
  for the clip ONLY in the harness. Full-game run not executed
  this lane (checkout execution-risk boundary; API text landing +
  CI). Owner eye on the live build + device playtest owed before
  calling the defect closed.
- Measured hand-bone to pose-target distance (harness, 131 posed
  frames): mean 0.144 m, max 0.686 m (first pickup frame, hand
  travelling to the prop). Carry samples 0.038–0.056 m, climb
  0.004–0.019 m, setup samples 0.176–0.237 m — grip constants
  were adjusted from the first render (hand error mean 0.37 m,
  arms-down float) to measured arm reach; setup/retrieve contact
  in-game rides the grab/crouch bank pose and must be eye-checked
  on device.
- Eye-checked panel frames: carry table/ladder hands on top edge
  facing travel, setup table hands on slab edge, setup ladder
  hands on rails, climb hand on top rail + foot on rung. No
  floating-front prop, no arms-down statue in carry/setup/climb
  frames.
- Test: `test/weapons-anim-dec28.test.mjs` PASS. Source clips:
  carry/setup/climb verified 0/183 (154/155 rope climb + 843
  drag-to-table are the only verified motions, never slotted as
  ladder climb/setup).
- Video SHA-256: 8fcc8877db62b0ab7e4af715dcd9567f60a75eabca5af422d969904b1018a5ef
- Panel SHA-256: 3ea1e5e54f47339a4cfa5b287aa1b4d25eee2315e9d1bd6703aa19e4767ed6a1

— Muse Fringe
