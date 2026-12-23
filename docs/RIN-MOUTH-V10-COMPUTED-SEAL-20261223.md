# Rin mouth v10 — computed raycast sensing + sealed cavity — 2026-12-23

Owner: use computing/sensing to see where white holes still are in back
of mouth, fix it, stop hand-tooling.

## Sensing (raycast_audit.c, BVH verified vs brute force)
- Cameras azimuth/elevation grid x jaw poses 0/8/12/16/20/24deg (clip
  range), rays through measured aperture ellipse, first-hit
  classification with sampled Tripo basecolor.
- White leak = first interior hit is white body material behind teeth
  plane. Hole = ray through aperture hits nothing in head.
- v9 Kunimitsu base sensed: 82,418 white-leak rays / 678,205,
  26,662 unique leaking faces. Root cause: v9 dropped v8 cavity
  primitive; sock/lining unsealed at rim, rays bypass into head interior
  (far cheek/top/bottom inner shell).

## Fix (computed, no hand-picked patches)
- Head-interior lining shell derived from actual body head topology:
  head shell faces scaled toward mouth center inside head, black
  double-sided, jaw weights copied from source verts. Scale selected
  by sensing sweep.
- Directly sensed mouth-interior leak faces -> black cavity material
  primitive. No dilation (dilation painted exterior cheek/ear in an
  earlier iteration, rejected by proof render).
- Teeth/tongue/uvula/sock/aura/Kunimitsu rig preserved. Tripo topology
  and textures untouched.

## Verification
See gen/rin-mouth-audit-v10.json history + final_verify (wider/denser:
az -80..80, el -55..55, 4,166,105 rays). Proof renders are the raycast
sensing itself (first-hit color), front/low/side, before/after.
CPU raycast proof, not in-engine; in-engine verdict owed.
— Muse Cape
