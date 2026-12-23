# Western Heart deep weight/rig/skeleton refit — Michiko / Doc Frank / Slice / Mariposa

No PR push (per task). Outputs in `out/`, proofs in `proof/*-bind-posed.png` (bind | posed: Spine1+18°X, Head+20°Y, arms ∓55°Z + forearms ∓35°Z, LeftUpLeg−45°X/LeftLeg+40°X, RightUpLeg+25°X; color = dominant joint).

## Key real findings (measured, not spec)
- **Slice + Mariposa quantization is baked into IBMs only**: POSITION is int16-normalized in [−1,1]; `W_joint·IBM = S` uniform for every joint (Slice S=0.9·I + t(−0.043,0.900,−0.042); Mariposa S=0.9985·I + t(0.001,0.875,−0.034), spread <3e-6). Renders fine, but any retarget/tool recomputing IBM=inv(world) breaks bind by ~0.9 units. Weights ubyte-normalized.
- **Michiko is NOT quantized** (float pos/weights, S=I) — prior spec wrong there. Real issues: feet at y=−1.067 / head top 0.728 (origin at hips), 21 material primitives sharing one 19,031-vert set, core chain skipped (Hips/Spine2/Neck = 0 weight; Spine/Spine1/Head carry), Spine2 pivot degenerate (same Y as Spine1, +0.034 Z), shoulders parented to Neck, toes/fingers 0.
- **Doc Frank 178 joints**: Hips/Shoulder/Arm/Leg standard bones = 0 weight, `arm/leg * adj/twist` children carry it. Nuance: adj bones are descendants of the standard bones, so hierarchical animation still moves them — zero-core breaks name-based retarget/IK/blend, not posing. Face/coat/tie/hair descriptive bones are legit secondary rig (kept). `leg left butt` is ancestor of root/Hips (odd hierarchy, left as-is).
- **Mariposa faces −Z** (Left=−X, toes z=−0.131) vs roster +Z; 49 standard-name joints but only 17 used (Hips/Shoulder/all fingers/toes 0); **butterfly wings were weighted in arm/hand/leg stripes** — wings deformed with limbs. 1,013,363 verts.
- **Slice weights are diffuse auto-rig diffusion**: 3.37 influences/vert, core max-weight ~0.5–0.65, Shoulder 4.8–5.7% / Breast ~4.3% ea / HeadTop 4.9% / Pelvis 7.6% of total weight, canonical ForeArm(R)/Hand/fingers 0 while `.001`/Palm duplicates carry, finger pivots (x to 0.751) overshoot mesh fingertips (x max 0.631 left / −0.717 right — skeleton/mesh asymmetry). 1,470,804 verts, 1 anim (CMU135_04_boxing, 219 ch, preserved).

## Refit applied (bind-preserving: weight transfers/gradients only + dequant bake)
All: dequant S baked into POSITION, IBM recomputed = inv(world) (err ≤6e-8), side-bleed → mirror joint, prune + top-4 renormalize, float weights.
- Michiko: grounded +1.0672 (mesh + Root node), Spine→Hips / Spine1→Spine2→Neck / Head→Neck height gradients, Foot→Toe, Hand→Finger1 distal, sharpen ^1.15.
- Doc Frank: adj/twist → canonical Shoulder/Arm/ForeArm/Hand/UpLeg/Leg, chest→Spine2, pelvis→Hips 60%, `unused head face`→Head, neck-adj→Neck; face/coat/tie/hair/fingers kept.
- Mariposa: Spine→Hips, Arm→Shoulder proximal, Hand→nearest-finger distal, Foot→Toe, **wings (behind-body, wide, upper; ~15% of verts) → Spine2 88%**, facing normalized Y180 (pos/normal x,z negated, Character rotation premultiplied) so Left=+X, toes +Z.
- Slice: `.001`→canonical, Palm→Hand, Pelvis→Hips, HeadTop→Head 75%, Breast→Spine2 50%, Shoulder far/low → Arm/Spine2, arm-axis region override ForeArm/Hand/fingers (mesh-calibrated thresholds), toe override, sharpen ^1.8 + prune 0.03.

## Gate metrics (before → after)
| char | verts | joints used | infl/vert | side-bleed verts | IBM err | bind err |
|---|---|---|---|---|---|---|
| Michiko | 19,031 | 19/33 → 24/33 | 1.92 → 1.99 | 6 (0.03%) → 0 | 1.2e-6 → 6e-8 | 1.2e-7 |
| Doc Frank | 10,442 | 168/178 → 133/178* | 1.82 → 1.66 | 0 → 0 | 3.5e-6 → 6e-8 | 1.0e-7 |
| Mariposa | 1,013,363 | 17/49 → 40/49 | 1.50 → 1.68 | 102 (0.01%) → 0 | S-offset 0.875 → 5.7e-8 | 2.1e-7 |
| Slice | 1,470,804 | 34/73 → 29/73* | 3.37 → 1.82 | 1,412 (0.10%) → 0 | S-offset 0.900 → 5.7e-8 | 2.3e-7 |

*Used count drops where duplicate/adj joints were intentionally emptied into canonical bones (Doc adj 45 joints now 0; Slice `.001`/Palm/Pelvis 0) — canonical core coverage is what rose: Doc Hips 0→2.3%, Shoulder 0→0.6%, Arm 0→1.7%, Leg 0→1.1% (per side where applicable); Slice RightForeArm 0→3.7%, RightHand 0→1.2%, LeftToe 0→0.2%; Mariposa Hips 0→3.0%, Shoulder 0→0.8%, Spine2 2.5→17.6% (wings); Michiko Hips 0→7.7%, Spine2 0→4.8%, Neck 0→3.5%.
Weight sums = 1.000 all verts, zero-weight verts = 0, all outputs re-decoded and re-gated (meshopt roundtrip verified for Slice/Mariposa).

## Outputs
- `out/michiko.glb` 22MB (21MB src; 21 textures dominate), `out/doc-frank.glb` 2.8MB
- `out/mariposa.glb` 54MB / `out/slice.glb` 60MB — meshopt-only, **no quantization** (src 25/29MB quantized). Plain masters `out/mariposa.plain.glb` 125MB, `out/slice.plain.glb` 149MB.
- Slice source downloaded from `roster/slice/attires/attire1/model-rigged.glb` (mhvnsnt/western-heart main) to `src/slice.glb`.

## Blockers / honest gaps
1. **Size tradeoff**: dequantized float + meshopt-only roughly doubles Slice/Mariposa file size. Re-quantizing (gltf-transform meshopt default) restores ~25MB but reintroduces S-in-IBM. Owner/lane decision: ship float (retarget-safe) vs quantized (small). Plain masters kept either way.
2. **Mariposa facing flip + Michiko grounding** change world placement: if game code already compensates (rotates Mariposa 180°, offsets Michiko +1.07), compensation must be removed or she'll double-flip/float. Verify in-engine before merge.
3. Slice torso weight boundary is diagonal (original diffusion artifact, visible in proof) and elbow/hand shards remain under extreme pose; full geometric re-skin would be needed to fully clean — not done (risk to clothing/hair assignment). Finger weights concentrate on thumb/pinky nearest pivots (mesh hands vs finger skeleton mismatch); Mariposa Index/Middle finger joints still ~0 for same nearest-pivot reason.
4. Michiko Breast/Jaw/Eyebrow/Belly, Doc face/coat/tie descriptive bones remain 0-or-secondary by design; Spine2 degenerate pivot (Michiko) and Doc `leg left butt` root ancestry not restructured (hierarchy surgery = animation-compat risk).
5. Proof is CPU splat render (dominant-joint color), not in-engine; no PR pushed per task.

— Muse Cape
