# Throw pose check tools (2026-12-04)
- `../pantera-throw-pose-probe.mjs <out.json> <input>`: live build, real keys, Pantera vs THROW_OPP (default demonio). Every
  virtual frame: world position of every bone of both fighters, roots, pair clock, running t7throw clips, pair warp state.
  `POSE_SHOTS=1 POSE_SHOT_EVERY=1` also saves a HUD-off side-camera screenshot per frame (`<out>-<n>.png`).
- `compare.py probe.json out.png title`: per-joint error vs King T7 FK of the same clip frames + side/front overlays.
- `metrics.py probe.json label [every]`: receiver hips/head error on T7 lift frames + thrower hand -> receiver gap, WH vs T7.
- `liftplot.py before.json after.json out.png f1,f2,..`: before/after side overlay at chosen T7 frames.
- `make_video.py probe.json shotsdir out.mp4 title`: synced side-by-side MP4 (left T7 stick mocap + WH joints dashed, right WH live).
KD defaults to game/assets/anim/t7/king (WH_KING_DIR overrides).
