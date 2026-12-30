# Jiggle/secondary proof — Dec 30, 2026 — Muse Fringe

PARTIAL: CPU-skinned proof labelled; in-engine capture + owner eye owed.
- `jiggle-secondary-dec30.mp4` (6 s, 24 fps): Star (breast+belly,
  3 soft bones) → Tobi (12 soft bones + 6 spring chains: hair x3,
  ears x2, tail) → Mariposa (11 spring chains: scarf x2, sleeves,
  ponytail hair x4, earrings x2). Yellow rings = soft-tissue bones.
- `panel.png`: one frame per fighter, eye-checked — full bodies,
  markers on chest/hips, movement across frames, no statue, no
  mesh explosion or gross clipping at point-cloud level.
- `info.json`: exact driven bones/chains per fighter from the run.

Method, labelled honestly: real default GLBs (Star/Tobi/Mariposa)
driven by the actual game modules (`game/js/jiggle.js` +
`game/js/springbones.js`, single-driver exclusion) under root-motion
bounce/sway/turn (pose substitute for the harness). Headless WebGL
is policy-blocked on this VM, so frames are CPU-skinned vertex
point renders from the same solver state — **not** in-engine
capture. In-engine capture + owner eye/device still owed before
any roster-clean move (stays 20/84). T8 bytes held 0/7; WH interim
solver, DYB calibration waits on readable PC copy money word.

— Muse Fringe

Solver stats from the run: soft-tissue offset peaked at the 0.06 m clamp under the violent root drive; squeeze factor min 0.259 (limb pull-in engaged, never pushed out).
