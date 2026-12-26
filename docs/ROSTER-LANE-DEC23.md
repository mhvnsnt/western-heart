# Western Heart roster lane Dec 23 2026 — Okashii rigged/selectable, Ryusan hierarchy, Megami/Chatur/fingers/collision audit

Owner orders Dec 23 15:50-16:11 CST. Standards Pantera/Purple Rain/Negativo/Burger untouched (no files changed).

## Okashii Gyoza — rig/select/moves DONE, gate CLEAN
- Source: owner Tripo `roster/okashii-gyoza/source/okashii-gyoza-tripo.glb` (975,104 verts, unrigged) simplified to 158,666 verts, rotated facing +Z, scaled 1.72 m.
- Rig: 53 canonical bones incl. 30 finger bones (5x3x2 Tekken layout), landmark-fitted skeleton; weights KNN-transferred from Zui's rigged monk model (same rig family) + adjacency smoothing; gltfpack -cc -kn -km 14.4 MB at `roster/okashii-gyoza/attires/attire1/model-rigged.glb`.
- Bank: new `game/assets/anim/t3/t7_fen/` (19 slots) built by `tools/anim/t7_bank_from_graph.py` from Feng Wei's own T7 fen graph-clips (Ta_sKAM00_ stance, Ta_sWALKFLp walk, Ta_lp00F light=1, Ta_lk00 medium=3, Ta_rk00 heavy=4, sGrd_YC00G block, sDm_Aokimid00 hit, sDm_nkdoBxC ko...). T7 fen stance + moves pack wired (T7_STANCES/T7_MOVES), FIGHTER_BANK okashii-gyoza=t7_fen.
- Select: roster-full entry (OKASHII GYOZA, The Third-Eye Monk, Feng Wei), MODEL_URLS, attires ladder, canon sizing 172 cm, moveset selectable/model set. Roster 84 -> 85 selectable pending owner eye.
- 60Hz dynamic gate: CLEAN 1/1 (stance/walkFwd/light leg PASS, crush/holes/handcuff pass).

## Ryusan — hierarchy fixed without regression
- Minimal bind-exact bake: MCH-torso.parent + neutral_bone + DEF-pelvis L/R under Hips, neck under Neck; core chains untouched (full PR #2073-style bake regressed stance 70/90, rejected).
- Non-Hips-descendant weight 46.63% -> 0.00%. Gate: stance 0/90, walkFwd 0/20, light R ankle FAIL gone; residual R knee-back 56 deg 4/36 light frames (named, not clean yet).

## Megami — root cause measured, partial fix, NOT clean
- Newest afro/tattoos/taller model is PR #2068 (open); this lane does not duplicate its 35 MB model. Default/select card update rides #2068 merge.
- Root cause of leg FAIL: Jun TTT2 bank baked in Tekken fight frame (forward +X) + per-frame ankle twist (rel spread 99 deg; T7 banks 13-17 deg mean). Bank-yaw correction (profile bankYawDeg -90, jun bank only) fixes knee-back/toes in stance; ankle-frame constant removal insufficient per-frame.
- Gate now: stance L ankle 98 / R shin -54 / R ankle 100; light L 79 / R 78, knee-back 70, toes -0.49; walkFwd missing (Jun bank has no walk_fwd clip/row). Texture defects from #2068 panel remain: mesh_3 Torso-6 + mesh_12 AngelAfroDomeMat untextured.
- Fix owed: re-bake Jun bank from TTT2 source bins with correct frame, or Jun T7-class bank; do not claim clean.

## Chatur — supposed like that, verified
- Canon True Ogre replacement, four-armed: waist arm pair is canon, assembly front/side/back closeups in proof panel; secondary waist chains driven (RETARGET_PROFILES.chatur). Gate residual R ankle 56 deg light/heavy (named).

## Fingers/hands audit (measured subset)
- okashii 30 finger bones 2.61% weight; chatur 60 (4 arms) 15.00%; ryusan 170 finger-related 8.21%; megami 68 0.49%. Hand pose driver exists (game/js/handPoses.js, fist/palm/point/grip after mixer). T7 clips carry 21 body joints only, so finger poses ride the driver, not clip data. Roster-wide audit script owed for remaining fighters.

## Collision/self-collision audit (measured subset)
- Dynamic gate hole/handcuff: okashii pass; chatur/ryusan/megami fails are leg-only above, no hole/handcuff fails in sampled stance/walk/light. Roster-wide penetration audit owed; not claimed.

Counts: roster selectable 84/84 on main -> 85 with this PR pending owner eye; clean 19/83 = 22.9% unchanged until re-gate + owner eye (Okashii clean candidate +1).
