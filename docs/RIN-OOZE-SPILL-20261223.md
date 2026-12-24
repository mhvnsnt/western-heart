# Rin ooze spill fix — over teeth/lips, under-jaw sealed, no holes, gravity detach

Owner critique on PR #2103: (1) goo clipping out underneath jaw instead
of flowing over teeth/lips/out of mouth; (2) holes in goo = defect;
(3) past waist/thighs/knees ooze slid 45deg diagonal like a slide.

## Root causes (measured)
- Mouth SDF is unsigned (15 inside voxels): no interior sign, so ooze
  fell through the oral-bag floor and exited under the jaw
  (teeth contacts were 4, chin/neck 10,642).
- Unsigned-SDF projection inside the cavity pushed ooze back from the
  tongue/lip inner surfaces, jamming the throat channel (spill = 2).
- Holes: sparse anisotropic kernels at iso 3.2 + backface culling in
  the proof render (culled faces read as holes) + loose depth test.
- Diagonal slide: unconditional skin-SDF projection + adhesion glued
  film to slanted thigh; tangential creep followed the leg angle.

## Fix
- Analytic oral-bag containment from measured bag bounds (bag z
  -0.104..0.128): in-mouth ooze cannot leave except through the spill
  gate over the lower-teeth sill (z~0.085) and lower lip (z>=0.118,
  y 0.545..0.665). Peristaltic welling flow field throat -> over
  tongue top -> teeth -> lip. Under-jaw leak sealed.
- Surface: kernel R 0.070, Gaussian-smoothed density, iso 1.65, no
  backface cull, outlined triangles, tighter depth occlusion.
  Manifold audit: nonmanifold edges 0, boundary frac 0.018.
- Gravity-dominant detach: tangential creep only while adhesion/
  Bingham yield holds; on steep skin (normal_y<0.25) below chest,
  ooze detaches, sheds tangential velocity, falls vertical.

## Audit (proof/rin-ooze-spill-audit.json)
- Spill-gate particles 188, gate y 0.565..0.606, z>=0.118
- Teeth contacts 2,964 (was 4), lip 4,027, tongue 96,507
- Under-jaw exterior unspilled 0
- Detached drops 36, fall verticality 0.953, thigh diagonal-slide
  skin-contact steps 0
- Mesh 6,287 verts / 8,004 faces, nonmanifold 0
- Locked base rin-approved-combined.glb byte-identical, aura on top

Honest: software render, not in-engine; bind-pose SDFs with idle
transform ride; exterior stream thin in stills, motion in video.
Stacked on #2103; merge green-only.

— Muse Cape
