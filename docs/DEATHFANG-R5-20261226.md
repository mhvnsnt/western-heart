# Deathfang R5 — eye seated, almond, eyelid + blink (2026-12-26)

Owner verdict on R4: eye too cartoony/circular (Woody-like); seat it in the
head, size correctly, almond shape, fitted, blink + eyelid.

## Measured root cause
- Lid/cheek plane at eye: z=0.067. R4 eyeball center z=0.070, radius
  14.52mm, front z=0.0845 → **17.5mm proud** of the lid plane, with a flat
  15mm iris disc. That is the cartoon circle.

## Fix (only the eye; R4 arms/hands/body untouched)
- Eyeball radius 11.5mm, centers (±0.032, 1.628, 0.0585): cornea front
  z=0.070, **3mm proud** of lid plane — seated in the head.
- Iris 11mm / pupil 4mm painted on the sphere cap by angle (no flat disc),
  limbal ring, off-white sclera. LeftEye/RightEye joints moved to seated
  centers.
- Eyelids: `DeathfangEyelids` mesh, Head-skinned, almond aperture
  28 x 9.6mm, pointed canthi, upper lid fuller and covering iris top,
  lid margin + crease shading, skin tone sampled from face.
- Blink: `blink` morph target (upper lid closes to lower lid line, riding
  the sphere surface) + `blink` clip 0.34s (weights channel).
- Procedural painted eye form still saved (R4), not default.

## Proof
- `docs/proof/deathfang-r5/face-r5-open.png` — seated almond eye.
- `docs/proof/deathfang-r5/face-r5-blink.png` — blink morph at 1.0.
- `docs/proof/deathfang-r5/face-r4-cartoon.png` — rejected R4 for compare.
- Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83,
  owner eye verdict + in-engine capture owed. Left eye under hair by design.

— Muse Cape
