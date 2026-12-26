# Rin mouth aperture v5 — rigid teeth, no stretch + game liquids — 2026-12-23

Owner: clean up mouth aperture so teeth don't stretch / bone-weight issues
on open; tongue etc added; find best games to pull blood/liquids/black
ooze from and wire.

## Root cause (v4)
Head<->jaw weight blend across a 0.004 band INSIDE the teeth, jaw hinge at
the mouth, and distance-field jaw weight leaking into upper teeth.
61,089/121,562 teeth-band verts had mixed weights.

## V5 fix (build_v5.py, original Tripo topology/texture preserved)
- Upper teeth (measured mouth curve..upper gum+0.035, front) = 100% head.
- Lower teeth (lower gum-0.035..mouth curve, front) = 100% jaw.
  No mixed weights in teeth band -> teeth move as rigid bodies.
- Jaw/tongue weight zeroed everywhere except rigid/chin zones.
- Blend only in chin/cheek skin below lower gum, smoothstep over 0.12
  height + lateral/back fades.
- TMJ hinge moved to (0,0.635,-0.025) game frame (behind mouth, ear line).
- Aperture: measured dark linework + faces mixing rigid zones cut
  (45,777 faces of 4,979,296). White teeth never cut.
- GNM mouth_sock enlarged to cover interior, tongue recessed/shrunk,
  uvula kept, goo strands thinner/shorter, jaw-bound, clearcoat/specular/
  IOR 1.45 wet material (liquid-hq blackOoze preset extras in GLB).

## Strain audit (strain_audit.py, jaw 22deg, edge-length strain)
| metric | v4 | v5 |
|---|---|---|
| gum-band strain p99 | 7.480 | 0.00005 |
| gum-band edges >5% | 24,538/440,556 | 13/430,497 |
| teeth-band strain p99 | 6.425 | 0.00342 |
| mixed-weight teeth verts | 61,089 | 2,767 (cheek corners) |
| mouth strain p50 | 0.00103 | 0.0 |

GLB v5: gen/rin-tripo-fullres-rigged-v5.glb 43,941,200 bytes
sha256 09a1005d7efd179807a3fc15a159ca9d731a1522f83bf100f46f5bcc72761ba7
(repo: 3 parts, cat part0* > glb). Aura locked shell unchanged.
Honest: CPU PBR proof not in-engine; pink interior rim at cut edge;
tongue black-on-black subtle; chin skin blend strain p99 0.19 (skin, not
teeth). In-engine verdict owed.

## Liquids from games (game/js/liquid-game-sources.js)
Best sources, systems wired clean-room on liquid-hq DFSPH/PBF+SSFR base:
- WWE 2K26 blood: staged decal fresh->flowing->dried, sweat clearcoat,
  damage coverage (bloodDecalState).
- Mortal Kombat 11/1: particle burst + growing ground pool, streaks.
- Tekken 8: Heat/Rage aura shell + gradual escalation (Rin aura locked).
- Nioh: yokai ooze/amrita, high adhesion, emissive flecks, pool slow.
- Resident Evil slime: stringy strands. DMC5 stylized blood ribbons.
- Rin black ooze: jaw-following mouth emitters (rinOozeEmitters).
Honest: no ripped game shader/asset files held in repo — this is systems/
parameters reimplemented, not extracted files. Exact-file pull route =
owner installs (WWE 2K26 owned) via modding extraction, same as BANNON.
Node test: 7/7 presets instantiate + step, decal states, emitters.
— Muse Cape
