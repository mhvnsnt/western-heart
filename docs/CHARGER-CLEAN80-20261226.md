# Charger clean80 — combined R6 + stance-frame + automated defect cleanup (2026-12-26)

Owner V verdict 2026-12-26: Dorowani/Charger/Diablo ~80% complete, still
broken in places; industry-standard automation, clean like source, no
shortcuts/hand-tooling, preserve approved parts. This lane: Charger only.
Slice/Dio/Deathfang untouched (not in this GLB).

Base = PR #2187 (`rig-fix-six-20261226`, head `d2b65e0`) Self-Collision R6
ship GLB, sha256 `6a3aeca6…` verified against the PR registry. The staged
charger-stance-fix conflict is resolved by merging onto the R6 base:
stance-frame corrections applied, but the rear-arm and lead-arm guard
corrections are **not** double-applied — R6 already solved the rear guard
(RightFore–torso −0.040→+0.155 m in R6 radii; +0.212 m in this lane's
capsule radii) and raised the lead hand.

## Automated defect scan (before → after, stance mid-frame unless noted)

| metric | before (R6) | after |
|---|---|---|
| hips yaw (opponent axis) | −63.4° | −35.4° |
| chest yaw / pitch | −51.0° / −13.9° | −21.8° / −8.8° |
| head yaw / pitch | −5.4° / −14.6° | −5.2° / +0.2° |
| toe yaw L / R | −58° / −71.6° | −30° / −43.6° |
| foot lateral separation | 0.121 m | 0.456 m |
| rear hand fwd / height | 0.165 / 1.015 m | 0.363 / 1.038 m |
| rear hand to hip | 0.441 m | 0.450 m |
| worst capsule clearance (all frames) | +0.033 m | +0.039 m (RightUpper–torso) |
| skinned ymin (sampled, all frames) | −0.4 mm | +1.0 mm |
| triangles | 1,945,424 | 1,870,985 |
| zero-area tris | 74,651 | 212 seam-stitch kept |
| non-manifold welded edges | 57,691 | 1,266 |
| median max skin weight | 0.573 | 0.751 |
| edge strain ratio p99 (base >2 mm) | 2.719 | 2.105 |
| edges stretched >1.5× | 2.85% | 2.27% |
| stretch p99 | 8.47 mm | 4.05 mm |

Elbow/knee ranges healthy before and after (elbows 78–100°, knees
120–141°, no hyperextension); loop-seam channel deltas ≤0.0035; no
rotation step >25°/frame; arm↔leg weight bleed >15% = 0 verts; weight
sums exact; normals already smooth (unit-length p99 deviation 0.0);
UVs inside [0,1]. Idle clip audited and left untouched (all capsule
clearances positive, ymin +0.1 mm).

## Fixes (automated, no hand-tooling)

1. **Stance frame**: constant world-space corrective rotations
   premultiplied per frame on the stance clip only — Hips root yaw +28°
   (un-blade), Spine/Spine2 pitch +4°/+4° (un-hunch), Neck/Head yaw
   −14°/−14° + pitch +3°/+4° (gaze on opponent, head up). Hips
   translation rotated with root + 1.2 mm grounding lift.
2. **Skin weights**: Tripo weights are diffuse (every vert 4 influences,
   median max 0.573, Head+Hips co-influence on ~31k verts). Cleanup =
   skeleton-graph locality gate (drop influences >2 hops from the
   dominant joint; mean removed weight 0.109, 59.7% of verts touched)
   + renormalize + sharpen p=1.5. Dominant joint unchanged on 100% of
   verts; bind pose mathematically exact under any weights. Variants
   measured first: sharpening alone and bone-distance gating both
   worsened boundary strain; gate+sharpen improved every strain metric.
3. **Topology**: removed 74,439 exactly-zero-area triangles; kept 212
   seam-stitch tris that gain area under skinning (checked stance+idle
   mid-frames with new weights). Positions/UVs/normals/textures/skeleton
   untouched — no decimation, no point-splat, no flat-fill.

Ship GLB prune + EXT_meshopt_compression QUANTIZE, decode-verified
(verify GLB audit metrics identical: verts/tris/facing/ymin/strain).
`roster/charger/attires/attire1/model-rigged.glb` 35,222,508 B
sha256 `c33cbe8fe307ea6dcc34d106eb9e550784f11c6e852c99b752ad8afb934914ca`.
Registry `game/data/charger-clean80-20261226.json`, gate
`game/tests/charger-clean80.test.mjs`, audit
`docs/proof/charger-clean80/audit.json`, tools in `tools/rig/`.

Proof: Blender 4.2.3 Cycles 768×960, 32 samples, stance mid-frame, full
clean source mesh, front (opponent axis) + three-quarter, no burned-in
labels (ground disc proof-only).

## Honest limits / owed

- Still Bryan-bank stance motion (`Stance_T7_Bryan_Bx_sKAM00`); **no
  Blanka/SF6 clip held** — gap named, never faked.
- Blender software proof only; in-engine capture + owner eye verdict owed.
- Welded boundary edges 30,155 after degenerate removal (seam-duplicate
  slivers removed; render-invisible, stitch tris kept) — named, not hidden.
- Weight cleanup is a measured trade: strain halved at p99, but 59.7% of
  verts had an influence removed; owner eye on face/hands/hair in-engine
  is the verdict that counts.
- Attire2 not done. Fingers keep bind curl (open claw guard). Stance clip
  still alongside Idle; runtime wiring is parent/owner call.

— Muse Cape
