# Rin ooze from throat + idle pacing — 2026-12-23

Owner critique fixed: ooze was a faucet in front of teeth (emitter
z=0.190 game, 62mm in front of oral-bag front z=0.128), clipping /
not touching. Now auto-measured from the OWNER-LOCKED
`rin-approved-combined.glb` (sha256 7c463ee8…b47b, byte-identical,
unmodified) + locked aura.

## Measured mouth (game frame x=span y=up z=front, scale 2)
- Oral bag z -0.104..0.128, y 0.572..0.704
- Tongue z 0.028..0.097, y 0.566..0.601
- Uvula z 0.032..0.048, y 0.628..0.648
- Throat emitter [0, 0.632, -0.055]: inside bag, behind tongue
  rear, below uvula. Wells up (v_z 0.115 m/s + cavity pressure),
  no jet. Inside oral cavity the mouth SDF governs; skin SDF is
  exempt there (it treats head as solid and ejected ooze out the
  back of the head — root cause found by audit).

## Collision (SDFs rebaked from locked GLB, not v8/v10)
- Mouth 4mm SDF: teeth/tongue/cavity/lip materials + measured
  anatomy classification; per-surface traction teeth 2.5/s slide,
  tongue 5/s, cavity 6/s, lip 6/s stick-creep/cling
- Skin 12.5mm SDF: projection traction + friction 7/s + adhesion
  band; gravity 9.8, ooze creeps/drips down face/chin/body,
  detached drops to floor pool
- Proof audit: contacts mouth 31,085 (cavity 17,415 / lip 10,398 /
  tongue 213 / teeth 4), body 14,548 (chin/neck 10,642 / legs
  3,622 / face 175 / torso 109), floor pool; min mouth SDF dist
  0.0 (radius-offset projection, no particle inside teeth/tongue/
  cavity surfaces). Honest: teeth contacts still low (spill path
  is mainly over lower lip), bind-pose SDFs, software render.

## Idle + biological pacing
- `rin_idle` = kunimitsu_stance + creepy_smile layered: mouth
  opens/closes (jaw 0..23.6deg), head tilts (0..5.9deg); ooze
  rides idle via per-region skin matrices (head/chest/hips/legs)
- Interval pacing, not faucet: seep 45/s, jaw-synced pulse
  280/s at jaw>=0.55, overflow burst tier, escalation hook to
  activated 7x. Tiers seep 0.35 / idle 1 / pulse 2.6 /
  overflow 4 / activated 7 (game/js/rin-ooze-throat.js, tested)
- Rheology (held industry presets, liquid-hq + ooze-collision-v2):
  density 1400 kg/m3, viscosity 8.0 Pa.s, surface tension 0.9,
  Bingham yield 180 Pa, contact angle 55/18deg, hysteresis 0.85
- True 3D approved ooze: SPH 1,409 particles, anisotropic
  surface-net mesh 5,512v/6,908f, Beer-Lambert + GGX/fresnel

Proof: docs/proof/rin-ooze-throat.mp4 (full body) +
rin-ooze-throat-closeup.mp4 + poster/closeup/audit.
Merge green-only. — Muse Cape
