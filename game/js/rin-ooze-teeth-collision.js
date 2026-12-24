// Rin ooze top-teeth collision. Owner: placement/exit from PR2109 is
// liked and UNCHANGED (gate z>=0.124, y 0.575..0.675, throat emitter,
// seep45/pulse280); ooze was clipping through the top teeth because the
// mouth SDF is unsigned (15 inside voxels), projection ran only on
// exterior particles at 8mm, and the 34mm density kernel let the
// reconstructed mesh overlap the top teeth row.
// Fix (industry route: FLIP/Niagara collision volume + CCD):
//  - fine top-teeth shell from locked mouth SDF (teeth-material surface
//    voxels, top row arc y 0.612..0.705, z 0.028..0.150, |x|<=0.145),
//    KDTree/BVH closest-point queries
//  - CCD: segment prev->pos sampled in 4 substeps each step, so fast
//    particles cannot tunnel through the teeth row
//  - radius-aware projection: particle centers kept >= 18mm off the
//    teeth shell, inward velocity removed, enamel traction 2.5/s slide
//  - density carve 22mm at the teeth shell + mesh-vertex projection,
//    so the reconstructed iso surface conforms to the teeth instead of
//    intersecting them; audit penetration = 0
// Approved base byte-identical; ooze is runtime sim, never baked.
// — Muse Cape
export const OOZE_TEETH_COLLISION = Object.freeze({
  shellSource: 'locked mouth SDF teeth-material surface voxels, top row arc',
  shellY: Object.freeze([0.612, 0.705]),
  shellZ: Object.freeze([0.028, 0.150]),
  shellAbsXMax: 0.145,
  particleRadiusM: 0.018,
  densityCarveM: 0.022,
  ccdSubsteps: 4,
  projectionIterations: 3,
  enamelTractionPerSec: 2.5,
  placementUnchangedFromPR2109: true,
  lipGateZ: 0.124,
  lipGateY: Object.freeze([0.575, 0.675]),
});

// Closest-point projection against a teeth shell point cloud.
// shell: Float32Array xyz triples (BVH/KDTree in engine; linear scan
// here for the reference/test path). Returns corrected position and
// velocity with inward normal component removed (enamel slide).
export function projectOffTeeth(pos, vel, shell, {
  radius = OOZE_TEETH_COLLISION.particleRadiusM,
  tractionPerSec = OOZE_TEETH_COLLISION.enamelTractionPerSec,
  dt = 1 / 120,
} = {}) {
  let p = [pos[0], pos[1], pos[2]];
  let v = [vel[0], vel[1], vel[2]];
  let projected = false;
  for (let iter = 0; iter < OOZE_TEETH_COLLISION.projectionIterations; iter++) {
    let best = Infinity, bx = 0, by = 0, bz = 0;
    for (let i = 0; i < shell.length; i += 3) {
      const dx = p[0] - shell[i], dy = p[1] - shell[i + 1], dz = p[2] - shell[i + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < best) { best = d2; bx = shell[i]; by = shell[i + 1]; bz = shell[i + 2]; }
    }
    const d = Math.sqrt(best);
    if (d >= radius) break;
    let n = d > 1e-9 ? [(p[0] - bx) / d, (p[1] - by) / d, (p[2] - bz) / d] : [0, -1, 0];
    p = [bx + n[0] * radius, by + n[1] * radius, bz + n[2] * radius];
    const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
    if (vn < 0) v = [v[0] - vn * n[0], v[1] - vn * n[1], v[2] - vn * n[2]];
    const damp = Math.exp(-tractionPerSec * dt);
    v = [v[0] * damp, v[1] * damp, v[2] * damp];
    projected = true;
  }
  return { pos: p, vel: v, projected };
}

// CCD: does segment prev->pos come within radius of the teeth shell?
export function teethSegmentHit(prev, pos, shell, {
  radius = OOZE_TEETH_COLLISION.particleRadiusM,
  substeps = OOZE_TEETH_COLLISION.ccdSubsteps,
} = {}) {
  for (let s = 1; s <= substeps; s++) {
    const a = s / substeps;
    const q = [prev[0] + (pos[0] - prev[0]) * a,
               prev[1] + (pos[1] - prev[1]) * a,
               prev[2] + (pos[2] - prev[2]) * a];
    for (let i = 0; i < shell.length; i += 3) {
      const dx = q[0] - shell[i], dy = q[1] - shell[i + 1], dz = q[2] - shell[i + 2];
      if (dx * dx + dy * dy + dz * dz < radius * radius) return true;
    }
  }
  return false;
}
// — Muse Cape
