# Rin/Zui cutscene facing fix — 2026-12-24

Owner: "Okay why are they facing away from each other?" then "Rin facing Zui
correct, Zui facing away Rin only fix Zui yaw 180."

## Root cause (measured)
Zui's posed torso/head forward is ~+Z: shoulder axis (Left→Right) cross up,
head local +Z column, and left toe direction all agree (see audit.json
`facing_fix.measured`, frames 0/24/48/72).

The proof yaw convention is `yaw(pts,deg) = pts @ R.T`, which maps model +Z
forward to `(sin deg, 0, cos deg)`. Prior yaw **+90°** therefore sent Zui's
forward to **+X — away from Rin** at x=-1.1, despite the prior comment/JS
law claiming +90 faced -X. Sign error, not a rig/model defect. Rin was
correct and is untouched (placement, yaw, approved base).

## Fix
Zui yaw +90° → **-90°** (180° flip, Zui only): forward +Z → -X toward Rin.
Measured after-fix torso/head forward dot toward Rin +0.74..+1.00 torso, +0.98..+1.00 head (was negative).
`RETARGET_LAW.zuiYawToFaceP1Deg` corrected to -90 with the mapping written
out, test asserts sin/cos give -X and `rinChanged:false`.

## Proof
`docs/proof/rin-zui-facing-fix/` posters + `rin-zui-facing-fixed.mp4` +
`audit.json`. Software point-splat render of actual skinned locked Rin GLB +
actual Zui Tripo GLB (T7 Steve `boyt_kamae` retarget), **not in-engine**;
in-engine capture + owner eye verdict owed. T8 cutscene clip bytes held 0,
not claimed.

— Muse Cape
