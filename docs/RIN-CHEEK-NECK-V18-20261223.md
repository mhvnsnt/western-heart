# Rin v18 — mouth corners/cheeks white skin, black back-neck removed

Owner 2026-12-23: corners of mouth around cheeks should be white skin;
black around back of neck behind jaw should not be there.

Base: combined v16 (v15 arms/armpit, v14 hands, v11 legs, contained
cavity, FACS v17 masked morphs, Kunimitsu stance, 73 joints).

## Computed fix (measured face classification, embedded Tripo texture)
- Pink corner/cheek/jaw faces (|z| 0.042-0.075, y 0.260-0.350):
  17,878 faces -> white-skin primitive.
- Exterior cheek dark grin-line/pink faces beyond teeth (|z|>=0.057):
  28,334 faces -> white-skin primitive.
- Cavity-material faces at exterior corner/low-back chin: 802 -> white.
- Body prims: skin 4,919,689 / black cavity 2,563 / white cheek 46,751.
  Black stays inside mouth only.
- Oral bag + GNM sock shrunk/tapered inside head shell (rear x>=-0.013,
  lower sides narrowed beside neck); bag FRONT rim widened/forward
  behind teeth (z +/-0.066, x<=0.054) to cover pink inner-cheek shell
  wedge seen through aperture at grin corners.
- Preserved: Tripo topology/texture elsewhere, teeth, tongue/uvula,
  morphs, clips. Aura after-effect only, ooze separate mesh/clip.

## Audit
Magenta cavity-exposure (jaw peak, 640x640): front 43,505 (inside
mouth, wanted), back 541, back-low 0, side 1,374, side-low 993
(mouth interior/hinge speck from side; neck/back visually clean in
proof). Residual: small pink remnants at lower grin corners, tiny
black hinge speck under jaw, chin goo dot. Software render proof,
not in-engine; owner eye verdict + in-engine capture owed.
Merge green-only; stacked on combined v16 / v15 (#2084) / v17 (#2085).

GLB `roster/rin/source/rin-cheek-neck-v18.glb` in 20 parts
(`cat *.part* > glb`), sha256 in manifest. Build/render in docs/,
gate `game/tests/rin-cheek-neck-v18.test.mjs`.

— Muse Cape
