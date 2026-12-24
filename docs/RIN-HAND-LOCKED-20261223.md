# Rin hand/finger Kunimitsu fix + industry bake candidate — 2026-12-23

Owner: hand weights messed up, rig hands/fingers from Kunimitsu; then bake
Tekken8/industry into skeleton/weights/mouth/morphs/colliders/self-collision/
hit-hurt/PBR/LODs/sockets/clips/retarget/manifest hash gate, no regress;
ooze/aura runtime not baked. New candidate for owner verdict, approved base
preserved (`7c463ee8…b47b` unchanged).

## Root cause (measured)
Finger weights in approved GLB are measured masses, but hand/finger pivots
reverted to invented x −0.024..0.024, z 0.455..0.511 while actual hand is
x −0.104..−0.014, fingertips |z|=0.472, palm x≈−0.058. Curl orbited fingers
off-axis = fringe/stretch in proof BEFORE.

## Fix
Measured band centres index −0.0455 / middle −0.0585 / ring −0.0750 /
pinky −0.0880 / thumb −0.0220, segment boundaries from dominant verts,
partition-of-unity weights hand region only, pivots on measured centres,
IBMs + collider worldRest updated. Outside hand region joints/weights
identical; arms/mouth untouched.

Audit (200k sampled hand faces): stance strain p95 1.045→0.441,
finger-curl p95 1.073→0.541, edges>50% curl 20,874→11,899.

Kunimitsu: T7 skeleton 21/21, 15 finger joints/hand; T8 frame 167/167,
T8 rig/hand bytes 0/167 — gap named, not faked.

## Industry bake in candidate GLB extras + manifest
73-joint skeleton/twists, weights, mouth/FACS/extreme-jaw morphs (13),
14 clips incl. kunimitsu_stance + finger_curl, 73 node colliders
(hit = weapon/hand/foot, hurt = body, self-collision non-adjacent pairs),
sockets (weapon/heel/toe/headTop/tongue), PBR preserved, LOD0 full topology
(no simplify; LOD1/2 runtime meshopt spec, not degraded-baked), retarget
map T7→73 joints, manifest hash gate. Aura/ooze runtime, NOT baked.

Candidate: `roster/rin/source/rin-hand-locked-candidate.glb.part00–28`,
238,344,480 bytes, sha256 `af2cdee6…fd78f8`. Proof close-up curl video/png
in docs/proof. Honest: software render, not in-engine; owner verdict owed
before replacing approved base. — Muse Cape
