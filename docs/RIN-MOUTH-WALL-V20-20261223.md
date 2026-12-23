# Rin v20 — interior mouth wall black (computed inward faces)

Owner 2026-12-23: make the inside of his mouth all black like painting a
wall — not the teeth, the inside/back — without showing or clipping out
of his skin.

## Method (computed, no hand-tool, no new geometry)
- Every body face classified by geometry: face normal vs direction to
  mouth centre. Interior wall (inner cheek/palate/floor/rear) normals
  point into the oral cavity; exterior skin normals point away; teeth
  fronts point forward and are preserved verbatim (157,959 faces).
- Shell-inset test: exterior skin incl. concave jaw hinge lies ON the
  head shell (max|z|(x,y) from body verts); wall faces must be >6mm
  inside shell. 5,604 on-shell faces excluded — painting those made a
  black jaw-hinge patch visible from side/back (caught in proof, fixed).
- 14,657 interior wall faces moved to black cavity primitive
  (6,620 from skin prim, 8,037 from white prim). Every other face keeps
  its exact v18 primitive: exterior faces touched = 0 by construction.
- Contained oral bag + GNM sock + tongue/uvula unchanged from v18
  (owner-approved containment). No bag enlargement (v19 route clipped
  exterior — superseded by this wall-paint route).
- Tripo topology/texture/UVs, FACS morphs, 73 joints, Kunimitsu +
  creepy clips preserved. Aura after-effect only, ooze separate.

## Audit
- Body prims skin/cavity/white: 4,913,069 / 17,220 / 38,714
- Magenta cavity-exposure (jaw peak): front 48,110 (inside mouth,
  wanted), back 2,202, back-low 2,136, side 3,125 — residual is hinge
  speckle visible through side gap, no solid black band on neck/back.
- Proof: docs/proof/rin-mouth-wall-v20-proof.png (software render,
  not in-engine). GLB 175,244,844 bytes, 21 parts, sha256 in manifest.
- Gate: game/tests/rin-mouth-wall-v20.test.mjs PASS locally.

Honest owed: in-engine capture + owner eye verdict; small pink remnant
lower grin corner; merge green-only, stacked on v18 PR #2090.

— Muse Cape
