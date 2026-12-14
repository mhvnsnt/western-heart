# BYOU own body wired (2026-12-14)

Model: roster/byou/attires/attire1/model.glb, from release `byou-model-20261129`
(asset byou-rigged-opt.glb, the owner's Tripo "lizard warrior 3d model" b4aeb404,
rigged 2026-11-29), rig root scaled to 1.76 m with tools/models/glb_rig_scale.mjs.

Renders: `node tools/anim/clay_render.mjs --fighter byou --clips stance,walkFwd,light,heavy --secs 1.2 --fps 10 --mp4`.
This is a flat clay render of the game's own loading, grounding, facing, retarget and
bank path in Node. It is NOT the game renderer (no textures or lights). Each sheet
shows front (from +Z) and side (from +X) views; each frame has a floor line.

What was checked by eye:
- stance: feet on the floor line, facing the camera, guard up, tail clear of the floor.
- walkFwd: steps without sliding through the floor.
- heavy: Jin T3 heavy plays through on the lizard body without mesh tearing.
- light: the Jin T3 `light` clip starts low (hips 0.12 m, head 0.11 m). Zui, who uses
  the same 'jin' bank, shows the same low start (hips 0.14 m, head 0.11 m), so this is
  the bank clip's own content, not this model. Left as it is; noted for the moveset pass.

Still open: the select portrait must be re-captured from this body
(tools/portraits/capture.mjs needs a browser), so byou stays in SELECT_HIDDEN until then.
