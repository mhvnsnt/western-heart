# Rin locked + aura — approved 3D black ooze from mouth (2026-12-23)

Owner: "Show me him with the most recent approved black ooze coming from his mouth."

- Base: OWNER-LOCKED `rin-approved-combined.glb` sha256 `7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b`, byte-identical, unmodified. No regression to arms/hands/mouth/gums; goo mesh/clip stays deleted.
- Aura: locked Tekken-style fresnel rim shell + flame-noise alpha + 900 rising particles, after-effect, body clean.
- Pose: Kunimitsu stance + creepy smile from the approved GLB clips (not T-pose).
- Ooze: most recent approved standard/floor — true 3D SPH (2016 particles) + anisotropic-kernel surface-net mesh (6566 verts / 7948 faces), Beer-Lambert thickness + GGX/fresnel shading. No flat sprites, no voxel proxy in frame.
- Collision: mouth SDF (teeth slide 975, lip cling 75, tongue/cavity 0 this run — emit at teeth/lip) + whole-body skin SDF (1388 contacts, min distance 0.0015 m, no particle inside skin), depth-tested against the posed locked mesh. Ooze offset bind→posed mouth via head skin matrix.
- Proof: `docs/proof/rin-ooze-locked.mp4` (24 frames, 900×1200) + poster/mid/gif + audit json. Build: `docs/build_rin_ooze_locked.py`.
- Honest: software render, not in-engine; bind-pose SDFs; in-engine capture + owner eye verdict owed. Stacked on aura PR #2100; merge green-only.

— Muse Cape
