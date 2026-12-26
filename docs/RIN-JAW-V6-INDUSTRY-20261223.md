# Rin jaw v6 — industry-standard mouth aperture, head intact — 2026-12-23

Owner: v5 cut whole head open / detached instead of mouth aperture from
jaw and lips. Teeth cut was good; whole-head cut was not industry standard.

## Root cause (v5 weights, measured)
Jaw share covered |x|<0.16–0.19, z>-0.08 (sides/back of head included),
y down to 0.44: the whole lower-head cap ear-to-ear rotated as one piece.
Audit: jaw verts x -0.157..0.156, z -0.071..0.179, 5,986 ear verts with
jaw weight, ear displacement 0.036 at 16deg.

## V6 fix (build_v6.py, original Tripo topology/texture preserved)
Industry rig layout: jaw bone influences ONLY the mandible patch.
- Aperture: measured teeth linework cut kept (43,006 faces), nothing else cut.
- Jaw weights only: lower teeth / lower lip / chin, front of face (z>0),
  inside grin width, smooth falloff at mouth corners (|x| 0.085→0.135),
  cheeks, chin underside (y 0.53→0.47).
- Skull, ears, cheeks, upper lip/teeth = 100% head. Head region is
  head<->jaw only, no neck/shoulder weight leak into the head.
- Rigid core lower teeth (|x|<=0.09) = 100% jaw, corners taper like lips.
- TMJ hinge at ear line (0,0.655,-0.02) game frame, behind teeth.
- Clips at industry angles: mouth_open 16deg, talk <=13, creepy 20.
- GNM mouth sock/tongue/uvula fitted inside grin, goo recessed behind
  lower lip (ooze emitter/clip), aura shell locked unchanged.

## Audit (audit_v6.py, gen/rin-jaw-audit-v6.json, jaw 16deg)
| metric | v5 wrong | v6 |
|---|---|---|
| jaw verts x range | -0.157..0.156 | -0.132..0.132 |
| jaw verts z range | -0.071..0.179 | 0.005..0.179 (front only) |
| ear verts with jaw weight | 5,986 | 0 |
| cheek jaw verts | 8,172 | 0 |
| above-mouth jaw verts | 15 | 0 |
| ear displacement | 0.036 | 0.0 |
| chin displacement | 0.058 | 0.060 (mouth still opens) |

GLB v6: gen/rin-tripo-fullres-rigged-v6.glb 43,682,492 bytes
sha256 b5765354311ba7586e96cac8edaa5a311804c4a40e8d5d9b6868ea17adb14b88
(repo: 6 parts, cat part0* > glb). Supersedes v5.
Honest: CPU PBR proof not in-engine; pink interior rim at cut edge still
visible; tongue dark. In-engine verdict owed.
— Muse Cape
