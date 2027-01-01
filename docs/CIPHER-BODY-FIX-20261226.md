# Cipher body fix — stretched mouth/head kept exact (2026-12-26)

Owner direction: Cipher's stretched mouth looks cool; old card saved exact as
alternate (PR #2195 `bf-cipher-alt-old.png`, PR #2193
`bf-cipher-alt-owner-keep.png`, sha256 64cc2952...); improve body/model only,
preserve head/mouth/positioning/framing, never recapture to fix the mouth.
Owner follow-up: "you need to show me the cipher fix". Proof:
`docs/proof/cipher-body-fix/` (old-vs-new card, guard-pose before/after).

## Diagnosis (measured)
- Bind body clean (bald tattooed wrestler, trunks, knee-high boots,
  wristbands); stretched mouth is in the mesh itself. Breakage is
  deformation weights on the shared 58-joint template skeleton:
  cross-side bleed 160 entries (mass 10.2), weight-gradient p95 0.301
  (631/30118 edges >0.5), Hips-dominant 1139 verts in the waist band plus
  140 in the thigh band, Spine/Spine1 near-starved (mass 131/75), and the
  finger chains bone_10/11/12 + bone_17/18/19 carrying 412 mass with bad
  pivots. Mesh is 127 disconnected islands (largest 529/11703 verts), so
  diffusion cannot cross shells.
- Guard-pose strain p95 1.1467, 640 edges >1.5x, max 149.9x: detached left
  hand floating at hip with a spike strand to the chest, slab flap at the
  opposite hip, arm collapse. Proof: `cipher-pose-before.png`.
- Note: main's GLB bufferViews reference a meshopt fallback buffer that is
  missing from `buffers[]`; a fallback entry was added to the working copy
  only so it could decompress. Shipped GLB is freshly meshopt-compressed.

## Fix (same method as Onyx/Echo PR #2197)
- Body weights only: anatomical segment-distance field (side-gated, Hips
  gated to pelvis height, legs below waist, arms above hips) blended 55%
  into original weights, cross-side bleed removed, bone_10/11/12 and
  bone_17/18/19 finger-chain mass folded into Right/Left Hand, 40-iteration
  mesh-graph diffusion, top-4 prune + normalize.
- Head frozen exact: verts with Head weight >= 0.35 (plus Head+Neck >= 0.6
  above 0.55m) kept original weights byte-for-byte — 1428 verts, max head
  weight diff 0.0. Topology/UV/textures/material preserved; skeleton/pivots
  unchanged (58 joints); meshopt recompressed; zero core zero-mass.
- New default card rendered from the fixed model (Blender 4.2.3 Cycles,
  768x768 transparent), framing matched to old card: stretched-mouth head
  upper center, clean tattooed torso/arms below. Old card stays exact
  alternate via PR #2195/#2193 — neither touches the default portrait, so
  no portrait conflict; this PR replaces the default only.

## Results
- Strain p95 1.1467 -> 1.1059; edges >1.5x 640 -> 371; max strain
  149.9x -> 7.47x; weight-gradient p95 0.301 -> 0.092.
- Spike strand and hip slab gone; torso/legs/boots clean in guard pose.
- Gate: `game/tests/cipher-body-fix.test.mjs` FAILs on model/card hash
  drift, head-weight change, or strain regression in the registry.

## Honest limits
- Software Cycles proof, not in-engine capture; dynamic-clean denominator
  unchanged until in-engine proof + owner eye verdict.
- Left-hand island fragments still detach under the extreme guard-pose test
  (127-island fragmented mesh; stronger blends measured worse). Bind and
  card framing are clean; in-engine stance verdict owed.
- Finger-tip bones remain mostly zero-mass (hands ride the Hand bone).

— Muse Cape
