# Slice go-back + actual-wrong diagnosis (2026-12-26)

Owner correction: Slice's arms were not twisted the way the straightening lane
thought; he looked fine in that turned bind look. Go back, understand what is
actually wrong. **No model change in this lane.**

## Go back

- Straightened candidate PR #2202 is rejected/closed superseded. It is not
  merged, not baked, and must not be used as a base.
- The only Slice base remains the owner-perfect locked GLB from PR #2187:
  `roster/slice/attires/attire1/model-rigged.glb`, 49,048,264 B,
  sha256 `8d944cddcd65bbb213f68f8c7749d2b61058c2042bf654f7d4b7f8d91c937b69`,
  blob `cb10e7a7…`. Verified unchanged before/after this lane.
- The turned bind presentation (head/torso/pelvis/feet gait-turned, arms out
  to the sides, level) is the approved look. Do not straighten it.

## What is actually wrong (measured, no fix applied)

1. **Posed/stance deformation, not bind orientation.** In the posed proof
   (`slice-r2-f40.png`) the left arm balloons into a loop/slab, the claw/hand
   collapses at the waist, and the fused-leg sheet stretches into a huge
   blade between the legs. Earlier measurement: 3,595 fused centerline tris
   (bind area 0.0067 m²) stretch to 0.37–0.44 m² posed. That is why the card
   had to be a bind T-pose instead of his fighting stance.
2. **Arm mass asymmetry in bind.** Dominant-bone regions on the locked GLB:
   LeftArm centroid z −0.071 (bbox z min −0.319, mass swept back) vs
   RightArm centroid z +0.012; RightArm carries 61,990 dominant verts vs
   LeftArm 31,008 (torso bleed into RightArm). Shoulder centroids
   z −0.033 (L) vs +0.026 (R). Arms are level (hand heights equal) — the
   asymmetry is mass/weight distribution, which is what deforms in pose.
3. **Visible arm anatomy defects in bind zooms:** right elbow deep slit/crease
   and thinner forearm, left upper arm a smooth tube with weak elbow,
   claw blades floating above the wrists rather than attached to the gloves,
   flat fused-finger hands.
4. **Fused-leg sheet** between the thighs (known, seam-split/morph owner
   decision still owed).

## Next fix (only on explicit owner instruction naming Slice)

Fix posed deformation while preserving the approved turned bind look exactly:
arm weight redistribution (left swept-back mass, right torso bleed), claw
attachment, fused-leg seam decision, then stance-pose proof + owner verdict +
re-lock with new hash. No straightening, no bind-look change.

Proof: `docs/proof/slice-go-back/slice-go-back-sheet.png` (perfect base /
rejected candidate / posed deformation), arm zooms alongside.
Registry: `game/data/slice-go-back-diagnosis-20261226.json`
Gate: `game/tests/slice-go-back-diagnosis-20261226.test.mjs` — fails if the
locked base hash changes or the rejected candidate is claimed as base.

— Muse Cape
