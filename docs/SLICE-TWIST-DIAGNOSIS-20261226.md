# Slice twist diagnosis + straightened candidate (2026-12-26)

Owner: Slice looks a little twisted — arms not straight out to the sides, one
going one direction, the other another; arms/torso/shoulders twisted.
Owner also: Slice was called perfect and hash-locked (PR #2187,
`game/data/slice-approved-lock.json`, sha256 `8d944cdd…`, 49,048,264 B) —
do not mess Slice up. **The locked base bytes were not modified.** This lane
measured the locked GLB exactly as locked, and built the straightened version
as a separate pose-correction layer/copy, labelled candidate, awaiting owner
verdict. Nothing is baked into the GLB and nothing replaces the base.

Registry: `game/data/slice-twist-diagnosis-20261226.json`
Gate: `game/tests/slice-twist-diagnosis-20261226.test.mjs` (fails if the
locked base hash changes, if the measured angles drift, or if proof is missing)
Tool: `tools/slice-twist/slice_twist_candidate.py`

## Measured: skeleton is clean, mesh is twisted

Conventions: glTF Y-up, front +Z, character left +X. Segment facing yaw is a
mirror-symmetry search over that segment's mesh point cloud (0° = facing
straight forward); IoU is the symmetry score at the best angle.

Skeleton bind (joint world positions from the locked GLB):

| measurement | value |
|---|---|
| shoulder joint line yaw | 0.0° |
| hip joint line yaw | 0.0° |
| upper-arm direction L / R | 0.0° / 180.0° (straight out to the sides) |
| forearm direction L / R | 0.0° / 180.0° |
| elbow heights L / R | 1.445 / 1.445 |
| hand heights L / R | 1.450 / 1.450 |
| spine/head yaw | 0.0° |

Mesh bind (same locked bytes, dominant-bone regions + symmetry search):

| segment | facing yaw | symmetry IoU |
|---|---|---|
| skull | **50°** | 0.953 |
| waist | **50°** | 0.704 |
| lower chest | **44°** | 0.615 |
| legs | 22° | 0.653 |
| feet | **68°** | 0.688 |

Mesh centroid lines: shoulder −10.8°, upper arm −5.9°, forearm/hand −0.1°,
thigh −5.2°, foot +17.4°. Shoulder height delta L−R is −0.013 m; elbow/hand
mesh heights match within 0.003 m. So the arms are level and the distal arms
already run straight along the skeleton's side axis — they read twisted
because the torso/shoulders/head/pelvis underneath them are yawed ~44–50°
(head/waist) with the feet at 68°: a baked gait twist in the bind mesh over a
clean symmetric T skeleton. Root cause is the authored bind mesh, not the
skeleton and not the weights (joint lines 0.0°, heights matched). The earlier
arm-straightening pass aligned the arms to the skeleton and exposed the
mismatch against the still-twisted torso — exactly what the owner sees on the
card (`docs/proof/cards42-models/slice-card-new.png`, PR #2193): chest/head
yaw-turned against the pelvis, shoulder line rotated, feet pointing off-axis.

## Candidate: pose-correction layer (awaiting owner verdict)

Corrective yaw rotations about world Y, applied as a pose layer on a copy
(CPU-skinned from the locked weights for the proof renders; shoulder
counter-rotation pivoted on the spine axis so the arms keep their span):

Hips −28°, Spine −8°, Spine1 −8°, Spine2 −6° (head/chest net −50°);
LeftShoulder/RightShoulder +50° (arms net 0°, straight out to the sides);
LeftArm −6°/LeftForeArm +6°, RightArm −5°/RightForeArm +5° (upper-arm line);
LeftUpLeg/RightUpLeg +6° (legs net −22°); LeftFoot/RightFoot −40°
(feet net −62°).

Measured after: skull 50°→**0°**, waist 50°→14°, lower chest 44°→**4°**,
legs 22°→**0°**, feet 68°→20°; shoulder line −10.8°→**−0.5°** (parallel to
the pelvis), upper-arm line −5.9°→−2.9°, forearm/hand line +2.2°.

Proof, same camera/framing before and after (front = the card camera;
renders decimated/texture-resized copies for proof only, base untouched):

- `docs/proof/slice-twist/slice-before-front.png`
- `docs/proof/slice-twist/slice-candidate-front.png` — CANDIDATE, awaiting verdict
- `docs/proof/slice-twist/slice-before-vs-candidate-front.png` (left before, right candidate)
- `docs/proof/slice-twist/slice-before-back.png` / `slice-candidate-back.png`
- `docs/proof/slice-twist/slice-before-top-diagram.png` / `slice-candidate-top-diagram.png`

Honest residuals: waist still 14° and feet 20° off straight, and there is
dark smearing at both shoulder roots where torso-weighted and arm-weighted
verts blend across the counter-rotation. A pose layer cannot remove that
smear. A clean final needs the correction baked into bind geometry/weights
(mesh re-untwist, like the earlier arm pass) — that changes the locked bytes,
so it happens only on explicit owner instruction naming Slice, followed by a
re-lock with the new hash and owner verdict, per the lock law.

Base verification: locked GLB fetched exact from PR #2187 branch
`rig-fix-six-20261226` (blob `cb10e7a7…`), sha256
`8d944cddcd65bbb213f68f8c7749d2b61058c2042bf654f7d4b7f8d91c937b69`,
49,048,264 B, verified before and after this lane. This PR is stacked on
`rig-fix-six-20261226` so the lock and locked GLB are present for the gate;
merge green-only, and the candidate itself is not merged into the base.

— Muse Cape
