# Proof manifest: textured-gates (2026-12-18)

Textured proof renders and leg-gate results for the knee-hinge fix. Rendered with tools/anim/clay_render.mjs (the game's own loader, materials and retarget, drawn by a software rasterizer with the models' textures; not the WebGL game renderer). Every PNG here was looked at before commit. A frame the leg gate fails gets a red border.

- star-stance-f000-textured.png: Star's stance, textured (texture gate PASS).
- star-stance-f003-GATE-FAIL.png: a stance frame before the fix that the leg gate failed (shin twisted).
- star-stance-knee-fix-before-after.png: the same frame before and after the knee fix, front and side.
- roster-leg-gate-*.txt/json: whole-roster leg gate before, after the knee fix, after the foot fix (fail frames 479, 419, 324; shins twisted over 35 deg: 19, 3, 3 fighters).

| file | sha256 |
|---|---|
| star-stance-f000-textured.png | 0e9a771fffd149e2adbd849b5d4918842c5033ed7da83efe329fb6b560c2559d |
| star-stance-f003-GATE-FAIL.png | 5cf52fe2ff11170990541dcf218a8976450cab2b4de064dfc47ca86c1da2f6b1 |
| star-stance-knee-fix-before-after.png | b26eba1974a11c5a0d603ac9049f67593bddc696cafe722904d0da421f072640 |
