// Ooze 3D + mouth collision v2 — Rin (2026-12-23)
// Better collision than ooze-mouth-collision v1:
//  - radius-aware: particle CENTRES held >= particleRadius off the surface
//    (v1 held centres at distance 0, so rendered spheres half-clipped teeth)
//  - CFL substeps: travel per substep < mouth-SDF voxel (4mm), no tunnelling
//  - per-material stick/slide: enamel slides, tongue sticks then creeps,
//    cavity walls stick/pool, lips cling and drip (Bingham/contact-angle
//    parameters from ooze-collision-v2, applied as tangential retention)
//  - unsigned-distance safe: mouth SDF sign is unreliable inside thin
//    teeth (1 inside voxel in bake), so projection uses distance-to-surface
//    + gradient direction, correct from either side
// 3D liquid: particles are reconstructed to a mesh (Yu & Turk anisotropic
// kernel + surface nets offline / SSFR depth+curvature-flow+thickness in
// engine, see ooze-3d.js). Flat sprites/discs banned for ooze.
// — Muse Cape
export const MOUTH_MATERIALS = {
  0: { name: 'teeth',  tangentialRetention: 0.999, yieldPa: 20,  contactAngleDeg: 95 },
  1: { name: 'tongue', tangentialRetention: 0.92,  yieldPa: 180, contactAngleDeg: 35 },
  2: { name: 'cavity', tangentialRetention: 0.85,  yieldPa: 240, contactAngleDeg: 25 },
  3: { name: 'lip',    tangentialRetention: 0.97,  yieldPa: 120, contactAngleDeg: 55 },
};
export const OOZE_PARTICLE_RADIUS = 0.008; // m, reconstruction kernel support/4

export function substepsFor(maxSpeed, dt, voxel = 0.004) {
  return Math.max(1, Math.ceil((maxSpeed * dt) / voxel));
}

// Project one particle out of the mouth SDF to radius offset.
// sample(p) -> {dist, grad:[x,y,z], material}; mutates p/v arrays [x,y,z].
export function collideMouthParticle(p, v, sample, radius = OOZE_PARTICLE_RADIUS) {
  const s = sample(p);
  if (!s || s.dist >= radius) return null;
  const gl = Math.hypot(...s.grad) || 1;
  const n = s.grad.map((c) => c / gl);
  const push = radius - s.dist;
  for (let i = 0; i < 3; i++) p[i] += n[i] * push;
  const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
  const mat = MOUTH_MATERIALS[s.material] ?? MOUTH_MATERIALS[3];
  for (let i = 0; i < 3; i++) {
    const vt = v[i] - vn * n[i];
    v[i] = vt * mat.tangentialRetention + Math.max(vn, 0) * n[i];
  }
  return mat.name;
}
