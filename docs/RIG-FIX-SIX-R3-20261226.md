PARTIAL — proof/verification record; remaining defects named in this doc, owner eye verdict owed.

# Rig fix six — ROUND 3 (2026-12-26)

Owner R2 verdict: Slice perfect (bake/lock, do not mess up); Dio fucked up in
R2 (restore); Diablo closer not fixed; Dorowani extremely broken + texture
lines; Charger still broken weight painting; Deathfang correct pose, legs/arms
right, face not visible / head wrong way, body bending weird.

## Slice — OWNER-APPROVED PERFECT, BAKE-LOCKED, UNTOUCHED
Yes, baked/locked so it cannot get messed up: rig/weights/IBMs/finger channels
already baked in the GLB; lock = `game/data/slice-approved-lock.json` (exact
49,048,264 B, sha256 `8d944cdd…937b69`, git blob `cb10e7a7…`) +
`game/tests/slice-approved-lock.test.mjs` FAILS on any byte change. R3 did not
touch Slice bytes. Change only on explicit owner instruction naming Slice.

## Dio — RESTORED exact R1 (separate commit on this PR)
R2 skeleton refit reverted; `dio-a1-jade-god-rigged-refit.glb` is again exact
R1 blob `0742cccd…`, 19,082,672 B. Animations/attacks stay Akuma bank runtime
retarget; transplanting R2-baked clips onto R1 skeleton measured sheared and
discarded. See `docs/DIO-REVERT-R2-20261226.md`.

## Deathfang — face/head + torso bend, legs/arms preserved
Head was authored down-and-backward (110.9° off body forward). Retargeted to
hips facing, 15° down hunch kept, camera cheat ≤60°, Neck 35%; spine kink
Spine1 40.1° alone → exact thirds 13.3°/13.3°/13.3°; hair/face mass to Head.
Gate: 204 leg/arm/Hips channels/clip ×4 byte-identical, weights y<1.36
identical, IBM 6.1e-08, face visible all proofs
(`docs/proof/rig-fix-six-r3/deathfang-r3-*.png`).

## Diablo — grounded, hair/shoulder/hakama
Floating foot Ymin 0.069–0.073 → 0.000 every frame; hair-back Hips-dominant
86.7% → spine-chain gradient; shoulder band Shoulder 83.1% → Spine2 axial;
hakama Hips 71% → Hips 45.6/Leg 34.6/UpLeg 19.0%. Strain p95 1.345→1.506
(layered cloth/hair shear, disclosed). Proofs `diablo-{bind,anim,test}.png`.

## Dorowani — texture lines root-caused + fixed, pose re-retargeted
Lines were NOT texture: ~3% Spine2 weight on face/fin × R2 Spine2 rotation
103° (wrong segment child + wrong yaw conjugation) = iso-weight contour bands
+ crack. Re-retargeted world-delta no conjugation (Spine2 103°→15.2°, head
forward, claws front), rigid skull weights, belly/arm/leg axial reweight,
grounding, seam-normal harmonization + TANGENT added. No eye line / no banding
in R3 anim proof; strain p95 1.677→1.300, frac>1.5 6.94%→3.35%.
Proofs `dorowani-{bind,anim,test}.png`, gate `gate.txt`.

## Charger — weight painting, normals, idle root
Faceting source-inherited normal defect (p90 13.6° off smooth) → area-weighted
welded smooth normals angle-gated. Weight steals fixed: chest Shoulder 31%→
gated, mane→Head, midline pelvis→Hips, shackles rigid Leg, wider axial blends,
90-iter shell-coupled diffusion, L/R symmetrization. Pivots to centreline.
Idle root translation loop (foot ymin −0.173…+0.344) → in-place grounded
0.000 all 48 keys, rotations verbatim. IBM 5.94e-08, zero-mass 0/49.
Proofs `charger-*.png`. Plate geometry read remains source design.

## Honest limits
Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83 until
in-engine capture + owner eye verdict per fighter. Bank clips: Dorowani must
use world-delta retarget, Diablo segment retarget + grounding, Charger
Bryan/Blanka bank + Dio Akuma baked clips still owed. Dorowani GLB 38,970,712 B sha256 `2878f90d…42d55c`
(glTF-Transform quantize + meshopt recompression of the 69.5MB build,
decode-verified same 1,623,482 verts/1 skin/2 anims/75 nodes). Weights field+diffusion, not hand-painted.

— Muse Cape
