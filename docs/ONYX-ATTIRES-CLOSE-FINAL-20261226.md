# Onyx attires close-final audit — 2026-12-26

Owner on R6 sheet: "you're so close." Final pass tried to close the
remaining arms/hips tears without dropping quality. Result, measured:
**R6 GLBs remain current best; no candidate shipped from this lane.**
Shipping a worse-measured candidate to look busy would be the shortcut
owner keeps rejecting.

## Candidates tried (weights only, geometry/UV/texture/skeleton untouched)

1. Small-island weight inheritance (islands <30/60/120 verts copy nearest
   larger-island vertex weights) + same-region seam harmonization
   (<4mm cross-island pairs, alpha 0.25/0.5), swept 27 combos/attire,
   scored across guard/extreme/elbow/arms-up/leg poses (same-region seam
   separation + strain tris>1.5x + strain p95).
   - All-region seam harmonization: REJECTED visually — arm/body webbing
     slabs (proof `rejected-seam-harmonize-sheet.png`).
   - Same-region only: no combo beat R6 on any attire (best = R6 itself,
     score 442.1 / 323.0 / 373.9 / 550.3 for attires 1-4).
2. Blend R6 x parallel even-cleaner lane weights (alpha 0.25/0.5/0.75):
   strain improves toward even-cleaner, seam separation worsens
   monotonically — no Pareto win. Even-cleaner alone: guard strain
   tris>1.5x 110->13 (spiked), 64->22 (corset); seam>1cm 15->20, 10->75.

## Current best (R6, guard pose, same-region seams)

- Attire 1 SPIKED: strain p95 1.096, tris>1.5x 110, seam mean 0.35mm, >1cm 15
- Attire 2 CORSET: strain p95 1.076, tris>1.5x 64, seam mean 0.27mm, >1cm 10
- Attire 3 STRAIGHTJACKET: strain p95 1.103, tris>1.5x 56, seam mean 0.30mm, >1cm 11
- Attire 4 STREET (unused): strain p95 1.062, tris>1.5x 84, seam mean 0.28mm, >1cm 17

Proof: `docs/proof/onyx-attires-close-final/current-best-r6-sheet.png`
(Blender Cycles software proof, not in-engine; dynamic-clean stays
19/83, claimed 0 new; owner eye verdict owed). Remaining visible:
attire 4 small detached fragment, attire 3 sleeve tear — source
patch-soup topology (218-427 islands/attire, largest island ~300
verts); closing those cleanly needs retopo/correctives or the
even-cleaner lane's strain-first trade, owner call. Attire order kept:
1 spiked / 2 corset / 3 straightjacket main, 4 street unused/pending.
Head tilt + old card alternate untouched.

— Muse Cape
