# Onyx attires arms/hips clean R6 — 2026-12-26

Owner: clean up arms and hips weight/bone/skin issues; attire 4 looking
clean but tears at sides and a hand left behind at the side; attire 3
tears/holes left behind; top two cleanest, still fix hips/arms.

## Root cause
Patch-soup islands with divergent weights: adjacent patches at the same
place separated under pose (tears/holes), arm/hand mass bled into
hips/legs and body mass into arms. Street (attire 4, walking statue)
skin-textured hand fragments were leg-weighted, so sleeves lifted and
hands stayed at the hips. Straightjacket strap fragment was hips-weighted
and stretched into a slab.

## Fix (weights only)
Region classification (arm/body, plus skin-textured hand fragments and
lateral arm-dominant fragments), forbidden incompatible mass stripped
(arm<->hips/legs/opposite, body<->arm/hand below shoulder transition),
continuous arm-chain field blend, screened-Poisson diffusion over mesh
edges plus same-region cross-island seam edges (<4mm). Geometry, UV,
texture, skeleton preserved; doubleSided; meshopt medium. Attire order
unchanged: 1 spiked / 2 corset / 3 straightjacket main, 4 street unused.

## Measured (guard pose, seam excess over bind)
- Attire 1 spiked: seam mean 3.13->0.32mm, seam>1cm 492->10, bleed 203.3->0
- Attire 2 corset: seam mean 2.99->0.27mm, seam>1cm 390->9, bleed 141.6->0
- Attire 3 straightjacket: seam mean 5.05->0.25mm, seam>1cm 594->6, bleed 219.8->0
- Attire 4 street: seam mean 2.93->0.24mm, seam>1cm 289->10, bleed 272.6->0; hand fragments now arm-weighted, hands lift with sleeves

Proof: `docs/proof/onyx-attires-clean-r6/` Blender Cycles guard sheet +
individuals. Software proof, not in-engine; dynamic-clean unchanged
19/83, claimed 0 new; owner eye verdict owed. Honest limit: guard strain
p95 rose slightly (seam coherence trade), small sleeve tears remain
visible on straightjacket left arm at this pose.

— Muse Cape
