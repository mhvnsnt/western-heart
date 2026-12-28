# Deathfang eye — OWNER-APPROVED, baked + hash-locked (2026-12-26)

Owner verdict: R7 eye thumbs-up approved (2026-12-26). Lock it so it
cannot regress.

## What is approved and baked in

Baked into `roster/deathfang/attires/attire1/model.glb`
(17,584,132 B, sha256
`23c054dab8d9f0bed6251bb0ee11a97bcb469713505129e13f35de4326dff61b`,
git blob `9b6bc1481c88c15375b4eb433b2135de3b4201e9`):

- Seated almond Google GNM eyeballs — 11.5mm radius, cornea 3mm proud
  of the lid plane, iris 11mm / pupil 4mm on the sphere cap, limbal
  ring, off-white sclera. Not cartoony, not circular, not a flat disc.
- Eye assembly lowered 5mm from R6: center y 1.628 → **1.623**
  (x ±0.032, z 0.0585). LeftEye/RightEye joints under Head, inverse
  bind matrices recomputed.
- `DeathfangEyelids` mesh: almond aperture 28×9.6mm, pointed canthi,
  upper lid covering the iris top.
- Blink: `blink` morph target + `blink` clip (0.34s), closes clean.
- Fake flat painted eye texture completely removed from the face
  texture (R6) — clean skin, no circular painted eye. The procedural
  painted eye stays saved as an eye form only
  (`docs/proof/deathfang-r4/deathfang-eye-form-procedural-saved.png`),
  never the default.

Proof: `docs/proof/deathfang-r7/face-r7-open.png`,
`face-r7-blink.png`, `face-r6-vs-r7.png` (Blender Cycles software
proof, not in-engine; dynamic-clean stays 19/83, in-engine capture
owed; left eye under hair by design).

## Lock law

Registry: `game/data/deathfang-eye-approved-lock.json`.
Gate: `game/tests/deathfang-eye-approved-lock.test.mjs` — FAILS on any
byte change to the GLB, any drift in eye joint position, missing
eyelids/blink morph/blink clip, or the painted eye returning.

Scope is the **eye only** — this is not a whole-Deathfang perfect
verdict; body/arms/hands remain owner-verdict owed. A future
owner-named Deathfang fix must preserve the eye spec above verbatim
(shape, size, seated position y=1.623, eyelids, blink, clean face
texture) and re-lock the new GLB hash in the same commit with proof
the eye is unchanged. Never raise, enlarge, circularize, unseat, or
repaint the eye without explicit owner instruction naming
Deathfang's eye.

— Muse Cape
