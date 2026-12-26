# Self-collision R6 — Diablo / Charger / Dorowani (2026-12-26)

Owner V: Diablo closest to clean, far arm phasing through body behind him;
all three need self-collision, rig mapping/targeting and skin weights fixed.

## Root cause (measured)
Retargeted stance preserved source segment directions, but on Diablo/Charger
proportions the rear hand ended at hip height behind the torso capsule
(Diablo rear hand fwd +0.061m, height 0.804m; Charger +0.040m / 0.945m) —
forearm capsule penetration vs torso: Diablo RightFore −0.084m,
RightUpper −0.060m; Charger RightFore −0.040m. Dorowani arms grazed the
shell capsule (LeftFore clearance +0.002m) and 525 verts carried
arm↔leg skin-weight bleed >15%.

## Fix (industry method, no hand-tooling)
Per-bone capsule colliders (torso/head/arm/thigh radii scaled from bind
shoulder width; Dorowani shell torso r=0.20m), segment–segment penetration
test every frame, CCD IK rotation offsets baked into the stance clip
channels: capsule push-out (biased outward+forward), elbow pole
(lateral + forward of hips plane), rear-hand guard target (in front of
chest, outside torso capsule, chest height). Temporal smoothing of
corrected arm channels, second solver pass. Arm↔leg weight bleed >15%
removed and renormalized (Dorowani 525 verts; Diablo/Charger 0).
Geometry/topology/UV/texture/skeleton untouched. Ship GLBs prune +
EXT_meshopt_compression QUANTIZE (Dorowani + quantize, as R5), decode-verified.

## Gate (worst-frame capsule clearance, m)
| | before | after |
|---|---|---|
| Diablo RightFore–torso | −0.084 | +0.026 |
| Diablo rear hand fwd / height (mid) | +0.061 / 0.804 | +0.168 / 0.963 |
| Charger RightFore–torso | −0.040 | +0.155 |
| Charger rear hand fwd / height (mid) | +0.040 / 0.945 | +0.165 / 1.015 |
| Dorowani LeftFore–torso | +0.002 | +0.077 |

Diablo worst-frame RightUpper capsule −0.042m (frame 86) is the proximal
shoulder segment inside the torso radius; f86 proof shows the arm visually
outside the body. Named, not hidden.

Proof: `docs/proof/self-collision-r6/` (Diablo front/3Q/f86, Charger front,
Dorowani front; Blender 4.2.3 Cycles, software render not in-engine).
Registry `game/data/self-collision-r6-20261226.json`, gate
`game/tests/self-collision-r6.test.mjs`.

Honest limits: dynamic-clean stays 19/83; owner eye verdict + in-engine
capture owed; stance clips still alongside Idle (runtime wiring owner call);
Charger stance is Bryan-bank motion until SF6/Blanka extraction.

— Muse Cape
