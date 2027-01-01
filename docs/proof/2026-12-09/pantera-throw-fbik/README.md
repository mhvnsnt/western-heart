# Pantera T7 throws: full-body pose match (FBIK), 2026-12-09

**Gate:** every joint of both fighters (17 each, thrower and receiver) within 0.03 m of the per-rig T7 reference, on
every pair frame. **Result: all cases pass, worst joint 0.0001 m.** The method is described in
docs/handoffs/T7-FBIK-POSE-MATCH-2026-12-09.md.

| case | pair frames | after: worst joint max | before (#1881 path): worst max / median |
|---|---|---|---|
| 1+3 | 67 | 0.0001 m | 1.33 / 0.42 m |
| 2+4 | 71 | 0.0001 m | 1.42 / 0.44 m |
| d/f+2+3 | 67 | 0.0001 m | 1.58 / 0.43 m |
| d/b+2+3 | 77 | 0.0001 m | 1.38 / 0.36 m |
| u/b+1+2 | 72 | 0.0001 m | 1.57 / 0.51 m |
| u+1+2 | 72 | 0.0001 m | 1.60 / 0.51 m |
| Giant Swing f,n,b,d/b,d,f+1 | 163 | 0.0001 m | 2.66 / 0.40 m |
| b,n,f+1+2 (vs back-turned) | 84 | 0.0001 m | n/a (see note) |
| Arm Breaker > Chicken Wing > Rolling Death Cradle (110 dmg) | 340 | 0.0001 m | 1.45 / 0.36 m |
| RAS > Backdrop > German > Power Bomb > Giant Swing (99 dmg) | 423 | 0.0001 m | 1.83 / 0.43 m |

The per-joint median, p95 and max for each fighter are in metrics/<case>.fbik.json, under after_vs_rig_reference
and before_vs_rig_reference, plus after_vs_t7_scene. summary.json holds the table above.
2+4-rerun-c7de038 repeats 2+4 on the final every-update solve (0.0001 m).

## Files
- **overlay-<case>.png**: side and front views of sampled frames. Solid lines are the T7 reference at each rig's
  proportions (orange = thrower, blue = receiver), dashed lines are the live WH joints, and thin grey is the raw T7
  scene.
- **pantera-<case>-fbik-t7-vs-wh.mp4**: 1280x432 at 30 fps, frame-synced. The left half is the skeleton plot, the
  right half the live game render (HUD off).
- **SHA256SUMS**: checksums for the files above.

## Notes and caveats
- **The "before" numbers** use the same per-rig reference, rebuilt offline from the bone positions. They include
  pre-snap first frames and the scene-scale difference, so they are larger than #1881's published numbers against
  raw T7 (0.09-0.36 m).
- **b,n,f+1+2 has no "before" number.** The offline rebuild assumes the front pair frame, and this back throw uses
  another one. The "after" number comes from the runtime's own targets.
- **Against the raw T7 scene,** the receiver's worst joint is 0.39-0.62 m off, because Demonio is smaller (kR 0.73
  vs s 0.85). The per-rig reference keeps each rig's own bone lengths.
- **Hand contact.** On 2+4 the thrower's hands are about 0.29-0.35 m from the receiver's grab points.
  window.__whT7Contact = true applies the contact IK, but that pulls the hands off the T7 lines.
- **Floor contact.** Some ground frames of the Rolling Death Cradle put the receiver's feet slightly below y = 0 at
  its scale. No floor fix-up is applied yet.
