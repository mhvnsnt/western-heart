# Deathfang R7 — eye lowered (2026-12-26)

Owner verdict on R6: eye needs to be a little bit lower.

## Fix (eye assembly only)
- Both seated almond GNM eyeballs, both eyelid meshes and both
  LeftEye/RightEye joints moved down **5mm**: eye center
  y 1.628 -> **1.623**, x/z unchanged (±0.032, z 0.0585).
- Almond shape, iris/pupil, eyelids and blink morph/clip unchanged;
  blink delta rides with the lowered lids.
- Inverse bind matrices for both eye joints recomputed
  (bind identity error < 1e-7).
- R6 clean face texture untouched — fake flat painted eye stays removed.
  Body, skeleton (except eye joints), weights and animations untouched.
- Procedural eye form still saved (R4), not default.

## Proof
- `docs/proof/deathfang-r7/face-r6-vs-r7.png` — before/after crop.
- `docs/proof/deathfang-r7/face-r7-open.png`, `face-r7-blink.png`, `audit.json`.
- Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83,
  owner eye verdict + in-engine capture owed. Left eye under hair by design.

GLB meshopt 17584132 B sha256 `23c054dab8d9f0bed6251bb0ee11a97bcb469713505129e13f35de4326dff61b` at
`roster/deathfang/attires/attire1/model.glb`.

— Muse Cape
