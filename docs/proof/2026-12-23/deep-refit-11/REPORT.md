# Western Heart deep refit — Demonio / Diablo / Dio
Not framing-only: real joint/IBM/weight analysis + in-place GLB skin/skeleton refit. Bind pose geometry untouched (Diablo root transform excepted). No PR pushed (coordinator).

## Common findings (all 3, source)
- IBM error ~0 (max 4.5e-7 / 2.2e-6 / 8.1e-7), weight sums exactly 1.0, zero zero-weight verts, float32 POSITION/WEIGHTS + ubyte JOINTS — **no quantization anywhere** (prior "Dio quantized" not reproduced on current main file).
- Breakage was structural: zero-weight core joints, mirrored/helper/coincident pivots, pivot-vs-mesh offset.

## Demonio (49 joints, 11,143 verts, h=1.75, ground 0)
Broken: Left at -x facing +z (mirrored vs Dio/Diablo Left=+x); ToeBase pivots at heel z=-0.131 while shoe toe z=+0.222; zero-weight Hips, Spine2, both Shoulders, all 24 finger joints, both Feet/Toes (feet rigid to Leg, hands rigid to Hand); chest rigid across Spine1->Neck gap.
Refit: Left/Right node names swapped (embedded Idle/Run/Walk/TPose target node indices, unaffected); toe pivots -> forefoot (x=+-0.10,y=0.035,z=+0.10), IBM recomputed; segment-distance reweight torso 1,416v, feet 997v, fingers 2,004v, shoulders 489v, upper-arm 606v.
After: zero core joints = none (Hips 281, Spine2 353, Foot ~197, Toe ~152, Hand ~211 mass), bleed 0, IBM err 1.0e-7, bind recon err 1.3e-7.

## Diablo (32 joints, 21,834 verts, h=2.004, ground -1.018)
Broken: origin at body center (sunk 1.018 below ground), 2.004 tall vs roster 1.73-1.75; Hips and Spine1 coincident (both y=0.151); zero-weight Hips, Neck, toes, fingers; side bleed 11v (0.05%, left as-is).
Refit: Spine1 pivot -> y=0.25, IBM recomputed; segment-distance reweight pelvis 2,826v, neck 963v, toes 1,394v, fingers 1,702v; root scale 0.8733 + ty 0.8890 (height 1.75, ground 0).
After: zero core = none (Hips 1,301, Neck 334, Toe ~339), wsum err 1e-7. IBM-vs-world err 0.916 is exactly the intentional root scale (skin matrix carries it); bind recon offset 1.018 = ground shift.
**Assumption flag:** if roster code already scales/grounds Diablo, delete root scale/translation — everything else stands.

## Dio (174 joints, 27,011 verts, h=1.731, ground ~0)
Broken: ALL canonical core zero-weight (Hip, Spine1/2, L/R Arm/ForeArm/Hand, UpLeg/Leg/Foot/Toe, Shoulders); 100% of body weight on Tekken helper bones (__offset/HLP/OPT/transform, e.g. Spine2_OPT001 mass 1,145 at y=1.517,z=-0.088 behind neck; Hip_front__offset 1,352). Any retarget weighting canonical bones directly gets a statue/tearing.
Refit: 82 helper joints remapped to nearest canonical ancestor (collarbone->Spine2, shoulder-front->Shoulder, palm base joints->Hand), duplicates merged top-4 renormalized, 17,363 verts remapped; upper-arm segment reweight 318v; facial/finger joints untouched.
After: zero core = none (Hip 2,784, Spine1 1,310, Spine2 4,340, Arm 112, ForeArm 1,397, Hand 1,045, UpLeg ~365, Leg ~327, Foot 348, Toe 407), bleed 0, IBM err 8.1e-7, bind recon err 4.0e-7.

## FK proof (bind + posed, front/side, each file in proof/)
Pose: arms raised/bent, one leg kick + knee bend, spine/head turn (local-axis FK).
- demonio: 5,854/11,143 verts moved >5cm, mean disp 0.239, max 0.976, no NaN
- diablo: 16,817/21,834 moved >5cm, mean 0.175, max 0.796, no NaN
- dio: 15,414/27,011 moved >5cm, mean 0.197, max 0.937, no NaN
Proofs are flat-shaded triangle renders (no textures) — deformation proof, not beauty proof. In-engine capture still owed by coordinator lane.

## Honest blockers / not done
- No in-engine (Three.js/game) verification from this lane; FK math + renders only.
- Diablo root scale/ground is an assumption (see flag); Demonio L/R rename assumes external retarget maps by name with Left=+x — if game code special-cases Demonio's old mirrored names, that code must drop the special case.
- Dio helper bones still exist in skeleton (now weightless); harmless, kept for anim compatibility.
- Segment-distance weights are smooth but not hand-painted; cloth (Demonio belt loop, Dio gi skirt) follows nearest segment — check in-engine at extreme poses.

Files: out/{demonio,diablo,dio}.glb, proof/{demonio,diablo,dio}-bind-posed.png, work/{glb,analyze,deep,refit,proof}.py, work/report.json, work/fk_metrics.json
— Muse Cape
