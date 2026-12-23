// Western Heart ooze mouth collision — teeth / tongue / cavity / lips.
// Owner mandate: ooze must sense teeth, mouth and tongue, slide off or
// stick like real slime, never clip through. Whole-body skin SDF is
// 12.5mm voxels (teeth detail below grid), so this is a second fine
// 4mm SDF over the mouth ROI baked from the actual meshes
// (tools/liquid/bake-mouth-sdf.py): body grin band = teeth, GNM tongue
// mesh = tongue, mouth sock + sealed cavity bag + uvula = cavity walls,
// body ROI rest = lips/skin. Every voxel carries a material id; wetting
// is per-material, which is what makes it read as slime consistency:
//   teeth (enamel): low adhesion, low yield -> ooze slides down/off
//   tongue: wet, high adhesion + yield -> sticks, then creeps slowly
//   cavity walls: high adhesion -> sticks, pools in the mouth
//   lips/skin: medium -> clings, creeps, drips off chin
// Contact: swept CCD (sphere-traced, no tunneling through teeth at
// speed) + positional projection + inelastic normal removal + Bingham
// yield stick/creep + contact-angle hysteresis friction + Akinci
// adhesion pull in the band. Bind-pose local space like SkinSDF; host
// passes root/jaw/tongue joint velocities so contact inherits motion
// when the jaw opens / tongue wags. — Muse Cape
import {sweptHit, boundaryDensity} from './ooze-collision-v2.js';

export const MOUTH_MATERIALS = {
  0: {name: 'teeth',  adhesion: 0.15, tauY: 25,  angleAdv: 70, angleRec: 45, hysteresis: 0.25, mu: 0.12},
  1: {name: 'tongue', adhesion: 0.95, tauY: 260, angleAdv: 35, angleRec: 8,  hysteresis: 0.95, mu: 0.85},
  2: {name: 'cavity', adhesion: 0.85, tauY: 220, angleAdv: 40, angleRec: 10, hysteresis: 0.9,  mu: 0.75},
  3: {name: 'lip',    adhesion: 0.55, tauY: 140, angleAdv: 50, angleRec: 15, hysteresis: 0.7,  mu: 0.5},
};

export class MouthSDF {
  constructor(manifest, data) {
    this.m = manifest;
    const n = manifest.dims[0] * manifest.dims[1] * manifest.dims[2];
    this.dist = new Int8Array(data, 0, n);
    this.mat = new Uint8Array(data, n, n);
  }
  idx(ix, iy, iz) { const [, ny, nz] = this.m.dims; return (ix * ny + iy) * nz + iz; }
  inside(x, y, z) {
    const {origin: o, voxel: v, dims} = this.m;
    return x >= o[0] && y >= o[1] && z >= o[2] &&
      x <= o[0] + (dims[0] - 1) * v && y <= o[1] + (dims[1] - 1) * v &&
      z <= o[2] + (dims[2] - 1) * v;
  }
  sample(x, y, z) { // signed distance, +free space; trilinear
    const {origin: o, voxel: v, dims, band} = this.m;
    if (!this.inside(x, y, z)) return band;
    const fx = (x - o[0]) / v, fy = (y - o[1]) / v, fz = (z - o[2]) / v;
    const ix = Math.min(fx | 0, dims[0] - 2), iy = Math.min(fy | 0, dims[1] - 2),
          iz = Math.min(fz | 0, dims[2] - 2);
    const tx = fx - ix, ty = fy - iy, tz = fz - iz, s = band / 127;
    let acc = 0;
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
      acc += this.dist[this.idx(ix + dx, iy + dy, iz + dz)] * s *
        (dx ? tx : 1 - tx) * (dy ? ty : 1 - ty) * (dz ? tz : 1 - tz);
    return acc;
  }
  materialAt(x, y, z) {
    const {origin: o, voxel: v, dims} = this.m;
    const ix = Math.round((x - o[0]) / v), iy = Math.round((y - o[1]) / v),
          iz = Math.round((z - o[2]) / v);
    if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return 3;
    return this.mat[this.idx(ix, iy, iz)];
  }
  normal(x, y, z, out = [0, 1, 0]) {
    const e = this.m.voxel * 0.5;
    out[0] = this.sample(x + e, y, z) - this.sample(x - e, y, z);
    out[1] = this.sample(x, y + e, z) - this.sample(x, y - e, z);
    out[2] = this.sample(x, y, z + e) - this.sample(x, y, z - e);
    const l = Math.hypot(...out) || 1;
    out[0] /= l; out[1] /= l; out[2] /= l;
    return out;
  }
}

export class MouthCollider {
  // opts.surfaceVelocity(material, p) -> [vx,vy,vz] jaw/tongue motion
  constructor(sdf, opts = {}) {
    this.sdf = sdf;
    this.surfaceVelocity = opts.surfaceVelocity || null;
    this.contacts = {teeth: 0, tongue: 0, cavity: 0, lip: 0};
    this.stuck = {teeth: 0, tongue: 0, cavity: 0, lip: 0};
    this.ccdHits = 0; this.minDist = Infinity;
  }
  // Collide one particle (local space, mutated). prev = pos before step.
  collide(p, po, v, vo, prev, opts = {}) {
    const radius = opts.radius ?? 0.005, dt = opts.dt ?? 1 / 240;
    const density = opts.density ?? 1400;
    let P = [p[po], p[po + 1], p[po + 2]];
    if (!this.sdf.inside(...P) && !(prev && this.sdf.inside(...prev)))
      return {hit: 0, material: null};
    // CCD: clamp swept segment at first teeth/tongue/cavity surface
    if (prev) {
      const t = sweptHit(this.sdf, prev, P, radius);
      if (t >= 0 && t < 1) {
        this.ccdHits++;
        P = prev.map((c, a) => c + (P[a] - c) * t);
        p[po] = P[0]; p[po + 1] = P[1]; p[po + 2] = P[2];
      }
    }
    const d = this.sdf.sample(...P);
    this.minDist = Math.min(this.minDist, d);
    const matId = this.sdf.materialAt(...P);
    const mat = MOUTH_MATERIALS[matId];
    const n = this.sdf.normal(...P, [0, 1, 0]);
    const band = this.sdf.m.band;
    if (d > radius + band * 0.5) return {hit: 0, material: mat.name, boundaryRho: 0};
    if (d > radius + this.sdf.m.voxel * 0.5) {
      // Akinci adhesion pull in band, per-material: tongue/cavity pull
      // ooze back onto the surface, enamel barely holds it.
      const pull = mat.adhesion * (1 + mat.hysteresis) * 9.81 *
        (1 - (d - radius) / (band * 0.5));
      v[vo] -= n[0] * pull * dt; v[vo + 1] -= n[1] * pull * dt; v[vo + 2] -= n[2] * pull * dt;
      return {hit: 0, material: mat.name, boundaryRho: boundaryDensity(d, opts.h, density)};
    }
    // Contact projection: never inside teeth/tongue/cavity wall.
    const push = radius - d;
    P = P.map((c, a) => c + n[a] * push);
    p[po] = P[0]; p[po + 1] = P[1]; p[po + 2] = P[2];
    const sv = this.surfaceVelocity ? this.surfaceVelocity(mat.name, P) : [0, 0, 0];
    let rv = [v[vo] - sv[0], v[vo + 1] - sv[1], v[vo + 2] - sv[2]];
    const vn = rv[0] * n[0] + rv[1] * n[1] + rv[2] * n[2];
    if (vn < 0) rv = rv.map((c, a) => c - vn * n[a]); // inelastic, no bounce off teeth
    // Tangential Bingham stick/creep with per-material yield + friction.
    const gTan = [-9.81 * n[1] * n[0], -9.81 * (1 - n[1] * n[1]), -9.81 * n[1] * n[2]];
    const tau = density * Math.hypot(...gTan) * (opts.filmThickness ?? 0.02);
    const vtMag = Math.hypot(...rv.map((c, a) =>
      c - (rv[0] * n[0] + rv[1] * n[1] + rv[2] * n[2]) * n[a]));
    let stuck = false;
    if (tau <= mat.tauY && vtMag < 0.05) {
      stuck = true; this.stuck[mat.name]++; rv = [0, 0, 0]; // sticks (tongue/cavity)
    } else {
      const excess = Math.max(0, 1 - mat.tauY / Math.max(tau, 1e-9));
      const damp = Math.exp(-(2 + mat.mu * 55) * dt); // enamel slides, tongue drags
      rv = rv.map(c => c * damp);
      for (let a = 0; a < 3; a++) rv[a] += gTan[a] * dt * excess * (1 - mat.mu * 0.6);
    }
    v[vo] = rv[0] + sv[0]; v[vo + 1] = rv[1] + sv[1]; v[vo + 2] = rv[2] + sv[2];
    this.contacts[mat.name]++;
    return {hit: 1, material: mat.name, stuck,
            boundaryRho: boundaryDensity(radius, opts.h, density)};
  }
  collideSim(sim, prevPos, opts = {}) {
    let hits = 0;
    for (let i = 0; i < sim.n; i++) {
      const prev = prevPos ? [prevPos[i * 3], prevPos[i * 3 + 1], prevPos[i * 3 + 2]] : null;
      hits += this.collide(sim.pos, i * 3, sim.vel, i * 3, prev, opts).hit;
    }
    return hits;
  }
}
