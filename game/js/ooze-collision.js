// Western Heart ooze skin collision — whole-topology SDF mesh collider.
// Owner mandate: ooze must sense his skin, collision across the whole
// topology, HQ liquid physics/shaders. Industry route: signed-distance
// field of the actual character mesh (Niagara Fluids collision volumes /
// Houdini FLIP collision SDF / SPlisHSPlasH boundary handling), baked from
// every Tripo body vertex (tools/liquid/bake-skin-sdf.py), sampled
// trilinearly with gradient normals at runtime.
// Contact model: positional projection to skin offset + inward-velocity
// removal + Coulomb-ish tangential friction scaled by preset adhesion +
// Akinci adhesion pull inside the band + tangential gravity flow, so ooze
// clings, then runs down the body instead of falling through or floating.
// Animated fighters: collider lives in bind-pose local space; host passes
// root transform (world<->local) and per-joint velocities — each voxel
// stores its dominant skin joint, contact inherits that bone's velocity.
// — Muse Cape
import {LIQUID_HQ, LiquidSimHQ} from './liquid-hq.js';
import {makeFighterLiquid} from './liquid-gamefx.js';

export class SkinSDF {
  // manifest: bake-skin-sdf.py .json; data: ArrayBuffer of .bin
  constructor(manifest, data) {
    this.m = manifest;
    const n = manifest.dims[0] * manifest.dims[1] * manifest.dims[2];
    this.dist = new Int8Array(data, 0, n);
    this.joint = new Uint8Array(data, n, n);
    this.contacts = 0;
  }
  idx(ix, iy, iz) { const [, ny, nz] = this.m.dims; return (ix * ny + iy) * nz + iz; }
  // Signed distance (metres, +outside skin) at local point; trilinear.
  sample(x, y, z) {
    const {origin: o, voxel: v, dims, band} = this.m;
    const fx = (x - o[0]) / v, fy = (y - o[1]) / v, fz = (z - o[2]) / v;
    if (fx < 0 || fy < 0 || fz < 0 || fx > dims[0] - 1 || fy > dims[1] - 1 || fz > dims[2] - 1)
      return band; // outside grid = free space
    const ix = Math.min(fx | 0, dims[0] - 2), iy = Math.min(fy | 0, dims[1] - 2),
          iz = Math.min(fz | 0, dims[2] - 2);
    const tx = fx - ix, ty = fy - iy, tz = fz - iz, s = band / 127;
    let acc = 0;
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
      acc += this.dist[this.idx(ix + dx, iy + dy, iz + dz)] * s *
        (dx ? tx : 1 - tx) * (dy ? ty : 1 - ty) * (dz ? tz : 1 - tz);
    return acc;
  }
  normal(x, y, z, out = [0, 1, 0]) { // SDF gradient = skin normal
    const e = this.m.voxel * 0.5;
    out[0] = this.sample(x + e, y, z) - this.sample(x - e, y, z);
    out[1] = this.sample(x, y + e, z) - this.sample(x, y - e, z);
    out[2] = this.sample(x, y, z + e) - this.sample(x, y, z - e);
    const l = Math.hypot(...out) || 1;
    out[0] /= l; out[1] /= l; out[2] /= l;
    return out;
  }
  jointAt(x, y, z) {
    const {origin: o, voxel: v, dims} = this.m;
    const ix = Math.round((x - o[0]) / v), iy = Math.round((y - o[1]) / v),
          iz = Math.round((z - o[2]) / v);
    if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return -1;
    return this.joint[this.idx(ix, iy, iz)];
  }
  // Collide one particle (local space, mutated in place).
  // p/v: Float32Array + offset. opts: {radius, preset, dt, boneVel:[vx,vy,vz]|fn(joint)->vel}
  collide(p, po, v, vo, opts = {}) {
    const preset = LIQUID_HQ[opts.preset || 'blackOoze'];
    const radius = opts.radius ?? 0.006;         // particle skin offset
    const dt = opts.dt ?? 1 / 240;
    let x = p[po], y = p[po + 1], z = p[po + 2];
    const d = this.sample(x, y, z);
    const band = this.m.band;
    if (d > radius + band * 0.5) return 0;       // far from skin: free
    const n = this.normal(x, y, z, SkinSDF._n);
    // Akinci adhesion: pull toward skin inside the band, scaled by preset.
    if (d > radius) {
      const pull = preset.adhesion * 9.81 * (1 - (d - radius) / (band * 0.5)) * dt;
      v[vo] -= n[0] * pull; v[vo + 1] -= n[1] * pull; v[vo + 2] -= n[2] * pull;
      return 0;
    }
    // Contact: project out of skin to particle radius.
    const push = radius - d;
    x += n[0] * push; y += n[1] * push; z += n[2] * push;
    p[po] = x; p[po + 1] = y; p[po + 2] = z;
    // Relative velocity vs skin point (bone motion when animated).
    let bv = [0, 0, 0];
    if (opts.boneVel) {
      const j = this.jointAt(x, y, z);
      bv = typeof opts.boneVel === 'function' ? (opts.boneVel(j) || bv) : opts.boneVel;
    }
    let rvx = v[vo] - bv[0], rvy = v[vo + 1] - bv[1], rvz = v[vo + 2] - bv[2];
    const vn = rvx * n[0] + rvy * n[1] + rvz * n[2];
    if (vn < 0) { rvx -= vn * n[0]; rvy -= vn * n[1]; rvz -= vn * n[2]; } // no bounce: ooze
    // Tangential friction from adhesion: clings, creeps instead of sliding off.
    const mu = Math.min(0.95, preset.adhesion * (opts.frictionScale ?? 1));
    // Viscous contact damping: ooze (mu 8 Pa.s) creeps at cm/s on skin,
    // blood/water (mPa.s) sheet off fast. Rate ~ adhesion x viscosity.
    const dampRate = 4 + mu * 70 * Math.min(1, preset.viscosityPaS / 8);
    const keep = Math.exp(-dampRate * dt);
    rvx *= keep; rvy *= keep; rvz *= keep;
    // Tangential gravity: ooze runs down the topology.
    const g = -9.81, gn = g * n[1];
    rvx += (0 - gn * n[0]) * dt * (1 - mu * 0.6);
    rvy += (g - gn * n[1]) * dt * (1 - mu * 0.6);
    rvz += (0 - gn * n[2]) * dt * (1 - mu * 0.6);
    v[vo] = rvx + bv[0]; v[vo + 1] = rvy + bv[1]; v[vo + 2] = rvz + bv[2];
    this.contacts++;
    return 1;
  }
  // Collide a whole LiquidSimHQ particle set (local space = sim space when
  // fighter root is identity; host transforms otherwise).
  collideSim(sim, opts = {}) {
    let hits = 0;
    for (let i = 0; i < sim.n; i++)
      hits += this.collide(sim.pos, i * 3, sim.vel, i * 3, opts);
    return hits;
  }
}
SkinSDF._n = [0, 1, 0];

// WGSL: same SDF collision for the WebGPU DFSPH kernel (liquid-hq.js).
// Host uploads dist grid as 3D texture (r8snorm) + joint grid (r8uint).
export const WGSL_SDF_COLLIDE = /* wgsl */`
@group(1) @binding(0) var sdfTex: texture_3d<f32>;
@group(1) @binding(1) var sdfSamp: sampler;
@group(1) @binding(2) var<uniform> sdfU: vec4f; // origin.xyz unused, voxel
@group(1) @binding(3) var<uniform> sdfOrigin: vec3f;
@group(1) @binding(4) var<uniform> sdfDims: vec3f;
fn sdfSample(p: vec3f) -> f32 {
  let uvw = ((p - sdfOrigin) / sdfU.w + 0.5) / sdfDims;
  return textureSampleLevel(sdfTex, sdfSamp, uvw, 0.0).r * 0.06; }
fn sdfNormal(p: vec3f) -> vec3f {
  let e = sdfU.w * 0.5;
  return normalize(vec3f(
    sdfSample(p + vec3f(e,0,0)) - sdfSample(p - vec3f(e,0,0)),
    sdfSample(p + vec3f(0,e,0)) - sdfSample(p - vec3f(0,e,0)),
    sdfSample(p + vec3f(0,0,e)) - sdfSample(p - vec3f(0,0,e)))); }
fn collideSkin(p: ptr<function, vec3f>, v: ptr<function, vec3f>, radius: f32, adhesion: f32, dt: f32) {
  let d = sdfSample(*p);
  if (d > radius + 0.03) { return; }
  let n = sdfNormal(*p);
  if (d > radius) { *v -= n * adhesion * 9.81 * (1.0 - (d - radius) / 0.03) * dt; return; }
  *p += n * (radius - d);
  let vn = dot(*v, n);
  if (vn < 0.0) { *v -= vn * n; }
  let keep = exp(-(4.0 + min(0.95, adhesion) * 70.0) * dt); // ooze viscosity
  *v *= keep;
  let g = vec3f(0.0, -9.81, 0.0);
  *v += (g - dot(g, n) * n) * dt * (1.0 - min(0.95, adhesion) * 0.6);
}`;

// Fighter wiring: HQ sim + game-FX strands/decals/pool + skin SDF collision
// every substep (collision after integrate, before render — FLIP order).
export function makeSkinOoze(fighter, manifest, sdfData, opts = {}) {
  // Bind-pose SDF is centred on the body; ground = feet unless host overrides
  // (in-game root-at-ground fighters pass floorY:0 and offset positions).
  const floorY = opts.floorY ?? (manifest.origin[1] + manifest.band + manifest.voxel);
  const fx = makeFighterLiquid(fighter, floorY);
  const sdf = new SkinSDF(manifest, sdfData);
  return {...fx, sdf,
    tickSkin(dt, fightProgress, damageTaken, positions, boneVel) {
      let stats, hits = 0;
      for (let s = 0; s < 4; s++) {           // collide after each substep
        stats = fx.tick(dt / 4, fightProgress, damageTaken, positions);
        hits += sdf.collideSim(fx.sim, {dt: dt / 4, boneVel});
      }
      return {...stats, skinContacts: hits, totalContacts: sdf.contacts};
    }};
}

// Loader for baked assets (game/assets/liquid/<fighter>-skin-sdf.{json,bin}).
export async function loadSkinSDF(fighter, base = 'assets/liquid/') {
  const manifest = await (await fetch(`${base}${fighter}-skin-sdf.json`)).json();
  const data = await (await fetch(`${base}${fighter}-skin-sdf.bin`)).arrayBuffer();
  return new SkinSDF(manifest, data);
}
export {LiquidSimHQ};
