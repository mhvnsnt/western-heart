# Rin armpit/shoulder volume fix v13 — 2026-12-23

Owner verdict on v12: underneath armpits squashed, arms carrying
footballs/bowling balls.

## Root cause (measured)
v12 arm weights were an axial partition of unity only: every vertex at
upper-arm lateral distance got upperArm weight regardless of angle around
the arm axis. The inferior axilla/lat/pec fold underneath the armpit
therefore rotated WITH the upper arm; in the adducted Kunimitsu stance
that flesh dragged into the torso and compressed into a ball.

## Fix — angular shoulder weighting (industry shoulder model)
- Superior deltoid cap follows upperArm.
- Inferior axilla/lat/pec chest-anchored (72% chest / 28% shoulder bridge
  of moved weight), smooth inferiority + axial falloff, distal release by
  a=0.285 so upper-arm underside still follows the arm.
- Axilla upperArm weight mass: L 6,207 -> 313, R 6,271 -> 314.
- Shoulder-region strain frame0: p50 0.099 -> 0.042, p95 2.16 -> 1.33,
  edges >50% strain 62,124 -> 33,495 (frames 32/64 same trend).
- Outside shoulder region weights byte-identical to v12; original Tripo
  topology/texture/mouth preserved, no simplify/retopo. 73 joints.
- GLB `roster/rin/source/rin-kunimitsu-rigged-v13.glb` in 13 parts
  (`cat *.part* > glb`), 104,610,504 bytes, sha256 in manifest.

## Proof
`docs/proof/rin-armpit-before-after.png`,
`docs/proof/rin-kunimitsu-v13-animated.gif` — Kunimitsu stance + creepy
smile, software render, not in-engine. In-engine/owner eye verdict owed;
corrective morphs for extreme poses still owed.

— Muse Cape
