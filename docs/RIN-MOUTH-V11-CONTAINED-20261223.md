# Rin mouth v11 — black cavity contained, no back-of-head clipping — 2026-12-23

Owner: black stuff coming out back of head / phasing through back of
head; clean back of head, keep black feel inside mouth, no clipping
around/back of head.

## Root causes (measured)
- v10 lining = near-copy of whole head shell (372,403 verts, scale
  0.995) with jaw weights copied: lower/rear lining rotated out
  through back/under jaw on jaw-open (black lobes under ears).
  Exterior raycast render audit (new): back jaw16 black-prim pixels
  16,774 (420x420), side 9,767.
- v10 cavity-material faces included exterior back/cheek/ear shell
  (centroid x to -0.071, |z| to 0.089): 1,902 faces reverted to body
  material; 3,421 front-interior faces kept black.
- GNM mouth sock rear/lower corners also exposed below skull beside
  neck (drop-prim test: sock = nearly all remaining back slit).

## Fix
- Lining clipped to oral region only (x>=-0.035, y 0.31-0.365 rear/
  side, |z|<=0.065, front-center floor kept), HEAD-bound only — no
  jaw weights, cannot swing out.
- Sealed tube rear-dome backdrop inside mouth (rim behind teeth,
  section tapers front/rear/lower to measured cheek/jaw widths).
- Sock shrunk/tucked inside bag (scale 0.60/0.66/0.70, raised).
- Teeth/tongue/uvula/aura/Kunimitsu rig/Tripo topology+texture kept.
  Black stays inside mouth (front proof panel).

## Audit (C BVH raycast, same sensing as v10 + exterior renders)
See gen/rin-mouth-audit-v11.json: exterior black pixels back/side/
back-low/back-high at jaw16/24 vs v10 baseline above; white-leak
final verify az-80..80 el-55..55. Honest tradeoff: containment
raises white-leak vs v10's whole-head lining (which sealed by
covering everything, including outside) — numbers in audit JSON,
not hidden. CPU raycast proof, not in-engine; in-engine verdict owed.
— Muse Cape
