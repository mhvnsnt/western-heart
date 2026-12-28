# Deathfang R4 — hands/arms + GNM eye (2026-12-26)

Owner: Deathfang fixed, hands/arms crushed/bendy (Stretch Armstrong) fix; procedural
painted eye save as eye form, give actual Google GNM eye like other characters.

## Diagnosis (measured)
- Arm dominant-vert max weight mean 0.461 (81%/71% of arm verts max<0.5 L/R): diffuse
  weights across Arm/Arm.001/ForeArm/ForeArm.001 twist chain = bendy/crushed.
- Finger/palm channels rotate 94-180deg from bind (authored for a different bind),
  Hand 115-180deg: fingers fold through palm.
- Eye was painted white-ring texture (83 eye verts), no eyeball geometry/joint.

## Fix
- Axial segment reweight Shoulder->Hand (17,187 verts, side-gated, torso mass kept),
  finger verts nearest finger-segment softmax, Hand share grows distally.
  Arm max-weight mean 0.461 -> 0.782.
- Finger/palm channel deltas capped 40deg, wrist 110deg (bind-relative slerp cap).
- Strain p99 Battle 3.347->3.287, Skill_03 3.31->3.131; p95 ~flat (disclosed).
- Procedural eye saved as eye form: docs/proof/deathfang-r4/deathfang-eye-form-procedural-saved.png
  (face-render crop; UV atlas scattered islands, scatter recorded in audit.json).
  Painted eye repainted skin per-vertex in texture.
- Actual GNM eye: Google GNM Head neutral sclera_exteriors+corneas masks
  (386 verts/eye), fitted radius 0.01452m x1.05, clean sphere topology at that
  radius + iris/pupil discs, centers (+/-0.032,1.628,0.070), new LeftEye/RightEye
  joints under Head (73->75 joints), skinned rigid to eye joints.
- GLB meshopt 13,049,964 B sha256 144cf68d... at roster/deathfang/attires/attire1/model.glb.
  Legs/torso/head pose (R3 face fix) preserved; only arm/hand weights+channels,
  eye texture region, eye prims changed.

## Honest limits
Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83.
Hands still claw-curled in Battle stance (cap, not re-authored finger anim);
owner eye verdict owed. Left eye under hair slab by design.

— Muse Cape
