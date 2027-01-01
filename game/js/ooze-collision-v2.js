// Western Heart ooze collision v2 — top industry route, no shortcuts.
// Upgrades v1 bind-pose SDF (ooze-collision.js) with the techniques the
// production solvers/games actually use, clean-room from papers/docs:
//  * Swept CCD: sphere-traced segment vs SDF (Houdini FLIP / Niagara
//    Fluids collision; Bender boundary handling in SPlisHSPlasH) — fast
//    particles cannot tunnel through skin between substeps.
//  * Animated deformation: per-voxel dominant joint + host joint world
//    matrices; particle world->bind via inverse joint transform, collide
//    in bind space, velocity inherits joint linear+angular motion
//    (Niagara skeletal-mesh SDF / MetaHuman groom-collision pattern).
//  * Akinci et al. 2013 boundary: density contribution + adhesion from
//    boundary samples so SPH density does not collapse at skin.
//  * Bingham yield stress + contact-angle wetting hysteresis: ooze is a
//    yield-stress fluid (holds on skin until tangential gravity stress
//    exceeds yield, then creeps); advancing/receding contact angle gives
//    stick-slip drip behaviour (RE/DMC viscous strands, WWE streaks).
//  * CFL-adaptive substepping (DFSPH/PBF stability, Macklin & Muller):
//    dt limited by particle speed / kernel radius and skin approach.
//  * Two-way impulse: contact momentum returned to host for fighter
//    reaction / decal wetness (WWE wound accumulation, MK splat).
//  * Secondary foam/spray/bubble classification (Ihmsen et al. 2012)
//    from trapped-air / wave-crest / kinetic-energy potentials.
// Shading stays liquid-hq SSFR (curvature flow, Beer-Lambert, GGX +
// clearcoat); hero bake route Mantaflow FLIP / Houdini / SPlisHSPlasH
// DFSPH -> OpenVDB/Alembic/VAT. — Muse Cape
import {SkinSDF} from './ooze-collision.js';
import {LIQUID_HQ} from './liquid-hq.js';

export const OOZE_V2_SOURCES = {
  splishsplash:{use:'DFSPH/IISPH/PBF + Akinci boundary, implicit viscosity',
    license:'MIT', url:'https://github.com/InteractiveComputerGraphics/SPlisHSPlasH'},
  akinci2013:{use:'cohesion/adhesion surface tension + boundary density',
    url:'https://cg.informatik.uni-freiburg.de/publications/2013_SIGGRAPH_surfaceTension.pdf'},
  pbf2013:{use:'Position Based Fluids density constraint + vorticity/XSPH',
    url:'https://mmacklin.com/pbf_sig_preprint.pdf'},
  niagaraFluids:{use:'GPU FLIP, skeletal SDF collision volumes (technique)',
    url:'https://dev.epicgames.com/documentation/en-us/unreal-engine/niagara-fluids-in-unreal-engine'},
  houdiniFlip:{use:'collision SDF, FLIP/APIC hero bake (technique/bake)',
    url:'https://www.sidefx.com/docs/houdini/fluid/index.html'},
  blenderMantaflow:{use:'free FLIP/APIC hero bake -> OpenVDB/Alembic',
    license:'GPL', url:'https://docs.blender.org/manual/en/latest/physics/fluid/index.html'},
  openvdb:{use:'level-set meshing of baked liquid', license:'MPL-2.0',
    url:'https://www.openvdb.org/'},
  splashsurf:{use:'anisotropic surface reconstruction reference',
    license:'MIT', url:'https://github.com/InteractiveComputerGraphics/splashsurf'},
  ihmsen2012:{use:'foam/spray/bubble secondary particles',
    url:'https://cg.informatik.uni-freiburg.de/publications/2012_SCA_foam.pdf'},
  wwe2k26:{use:'blood decal accumulation, wetness, drying (owner copy)',
    filesPulled:false},
  mortalKombat:{use:'impact burst -> decals + pooling (technique)',
    filesPulled:false},
  nioh:{use:'persistent spreading yokai pools (technique)', filesPulled:false},
};

// Yield-stress + wetting parameters per preset (physical units).
// tauY: Bingham yield stress Pa; contact angle deg advancing/receding.
export const WETTING = {
  blackOoze:{tauY:180, angleAdv:55, angleRec:18, hysteresis:0.85},
  blood:{tauY:0.01, angleAdv:38, angleRec:12, hysteresis:0.4},
  water:{tauY:0, angleAdv:25, angleRec:8, hysteresis:0.25},
  slime:{tauY:90, angleAdv:50, angleRec:16, hysteresis:0.8},
  oil:{tauY:0, angleAdv:15, angleRec:5, hysteresis:0.2},
  lava:{tauY:400, angleAdv:70, angleRec:30, hysteresis:0.9},
};

// CFL condition: dt <= CFL * h / vmax (DFSPH/PBF stability practice).
export function cflSubsteps(dt, vmax, h = 0.055, cfl = 0.4, maxSub = 16) {
  if (!(vmax > 0)) return 1;
  const need = Math.ceil(dt / (cfl * h / vmax));
  return Math.max(1, Math.min(maxSub, need));
}

// Sphere-traced swept collision: march segment p0->p1 through SDF,
// step = max(d - radius, eps). Returns hit t in [0,1] or -1.
// This is the anti-tunneling CCD production FLIP/SPH boundary passes use.
export function sweptHit(sdf, p0, p1, radius = 0.006) {
  const dx = p1[0]-p0[0], dy = p1[1]-p0[1], dz = p1[2]-p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-9) return sdf.sample(p0[0], p0[1], p0[2]) <= radius ? 0 : -1;
  let t = 0;
  for (let i = 0; i < 64; i++) {
    const x = p0[0]+dx*t, y = p0[1]+dy*t, z = p0[2]+dz*t;
    const d = sdf.sample(x, y, z) - radius;
    if (d <= 1e-5) return t;
    t += Math.max(d, 1e-4) / len;
    if (t > 1) return -1;
  }
  return -1;
}

// Akinci boundary density contribution at distance d from skin:
// boundary samples act like fluid particles for density so the solver
// does not see a density hole at the wall (prevents skin clumping).
export function boundaryDensity(d, h = 0.055, rho0 = 1400) {
  if (d >= h) return 0;
  const q = Math.max(d, 0) / h;
  // poly6-shaped falloff, full contribution at wall
  return rho0 * 0.5 * (1 - q*q) ** 3;
}

export class SkinColliderV2 {
  // sdf: SkinSDF (bind pose). opts.jointWorld(j)->{inv:[16] column-major
  // inverse bind-from-world, vel:[3], angVel:[3], origin:[3]} optional.
  constructor(sdf, opts = {}) {
    this.sdf = sdf;
    this.jointWorld = opts.jointWorld || null;
    this.impulse = [0, 0, 0];       // two-way momentum for host
    this.contacts = 0; this.ccdHits = 0; this.stuck = 0;
    this.wet = new Map();           // joint -> wetness 0..1 (decal feed)
  }
  // World particle -> bind space via dominant joint inverse transform.
  toBind(p) {
    if (!this.jointWorld) return {q: p, joint: this.sdf.jointAt(p[0], p[1], p[2])};
    // First guess joint from bind grid at world pos (root near identity),
    // then refine once with transformed point.
    let j = this.sdf.jointAt(p[0], p[1], p[2]);
    for (let k = 0; k < 2; k++) {
      const J = this.jointWorld(j);
      if (!J || !J.inv) break;
      const m = J.inv;
      const q = [
        m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],
        m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],
        m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
      const j2 = this.sdf.jointAt(q[0], q[1], q[2]);
      if (j2 === j || j2 < 0) return {q, joint: j};
      j = j2;
    }
    const J = this.jointWorld(j);
    if (!J || !J.inv) return {q: p, joint: j};
    const m = J.inv;
    return {q: [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],
                m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],
                m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]], joint: j};
  }
  skinVelocity(joint, worldP) {
    if (!this.jointWorld) return [0, 0, 0];
    const J = this.jointWorld(joint);
    if (!J) return [0, 0, 0];
    const v = J.vel || [0, 0, 0], w = J.angVel || [0, 0, 0], o = J.origin || [0, 0, 0];
    const r = [worldP[0]-o[0], worldP[1]-o[1], worldP[2]-o[2]];
    return [v[0] + w[1]*r[2] - w[2]*r[1],
            v[1] + w[2]*r[0] - w[0]*r[2],
            v[2] + w[0]*r[1] - w[1]*r[0]];
  }
  // Full collide: CCD sweep prev->p, projection, Bingham stick/creep,
  // wetting hysteresis friction, adhesion, two-way impulse, wetness.
  // p/v Float32Array+offset (world), prev = [x,y,z] before integrate.
  collide(p, po, v, vo, prev, opts = {}) {
    const presetName = opts.preset || 'blackOoze';
    const preset = LIQUID_HQ[presetName];
    const wet = WETTING[presetName] || WETTING.blackOoze;
    const radius = opts.radius ?? 0.006;
    const dt = opts.dt ?? 1/240;
    const mass = opts.mass ?? preset.density * 8e-6;
    let P = [p[po], p[po+1], p[po+2]];
    const {q, joint} = this.toBind(P);
    const prevBind = prev ? this.toBind(prev).q : q;
    // 1) CCD: if the swept segment entered skin, clamp to hit point.
    if (prev) {
      const t = sweptHit(this.sdf, prevBind, q, radius);
      if (t >= 0 && t < 1) {
        this.ccdHits++;
        q[0] = prevBind[0] + (q[0]-prevBind[0]) * t;
        q[1] = prevBind[1] + (q[1]-prevBind[1]) * t;
        q[2] = prevBind[2] + (q[2]-prevBind[2]) * t;
        if (!this.jointWorld) { P = [...q]; }
      }
    }
    const d = this.sdf.sample(q[0], q[1], q[2]);
    const band = this.sdf.m.band;
    const n = this.sdf.normal(q[0], q[1], q[2], [0, 1, 0]);
    if (d > radius + band * 0.5) return {hit: 0, boundaryRho: 0};
    // Adhesion band (Akinci): pull to skin, stronger when receding
    // contact angle is low (ooze wets skin, does not bead off).
    if (d > radius + this.sdf.m.voxel*0.5) {
      const wetPull = preset.adhesion * (1 + wet.hysteresis) * 9.81 *
        (1 - (d - radius) / (band * 0.5));
      v[vo] -= n[0]*wetPull*dt; v[vo+1] -= n[1]*wetPull*dt; v[vo+2] -= n[2]*wetPull*dt;
      return {hit: 0, boundaryRho: boundaryDensity(d, opts.h, preset.density)};
    }
    // 2) Contact projection in bind space, back to world if unanimated;
    //    animated: push along world normal approx = bind normal rotated
    //    by host root (host passes opts.worldNormal when available).
    const push = radius - d;
    if (!this.jointWorld) {
      P[0] += n[0]*push; P[1] += n[1]*push; P[2] += n[2]*push;
      p[po] = P[0]; p[po+1] = P[1]; p[po+2] = P[2];
    } else {
      const wn = opts.worldNormal || n;
      p[po] += wn[0]*push; p[po+1] += wn[1]*push; p[po+2] += wn[2]*push;
      P = [p[po], p[po+1], p[po+2]];
    }
    const wn = opts.worldNormal || n;
    const sv = this.skinVelocity(joint, P);
    let rv = [v[vo]-sv[0], v[vo+1]-sv[1], v[vo+2]-sv[2]];
    const vn = rv[0]*wn[0] + rv[1]*wn[1] + rv[2]*wn[2];
    if (vn < 0) { // inelastic normal contact, momentum to host
      rv = rv.map((c, a) => c - vn * wn[a]);
      for (let a = 0; a < 3; a++) this.impulse[a] += mass * vn * wn[a];
    }
    // Tangential: Bingham yield — gravity shear stress on a film of
    // thickness ~2*radius: tau = rho*g*sin(theta)*thickness.
    const gTan = [-9.81*wn[1]*wn[0], -9.81*(1-wn[1]*wn[1]), -9.81*wn[1]*wn[2]];
    const gTanMag = Math.hypot(...gTan);
    const tau = preset.density * gTanMag * (opts.filmThickness ?? 0.025); // ooze film ~25mm, not particle diameter
    const vt = [rv[0]-(rv[0]*wn[0]+rv[1]*wn[1]+rv[2]*wn[2])*wn[0],
                rv[1]-(rv[0]*wn[0]+rv[1]*wn[1]+rv[2]*wn[2])*wn[1],
                rv[2]-(rv[0]*wn[0]+rv[1]*wn[1]+rv[2]*wn[2])*wn[2]];
    const vtMag = Math.hypot(...vt);
    if (tau <= wet.tauY && vtMag < 0.05) {
      // Below yield: ooze sticks to skin (static contact, hysteresis).
      this.stuck++;
      rv = [0, 0, 0];
    } else {
      // Above yield: creep at Bingham rate, kinetic friction from
      // advancing contact angle, viscosity damping.
      const excess = Math.max(0, 1 - wet.tauY / Math.max(tau, 1e-9));
      const muK = Math.min(0.95, preset.adhesion *
        Math.sin(wet.angleAdv * Math.PI/180) * (1 + wet.hysteresis * 0.5));
      const damp = Math.exp(-(3 + muK * 60 *
        Math.min(1, preset.viscosityPaS/8)) * dt);
      rv = rv.map(c => c * damp);
      for (let a = 0; a < 3; a++) rv[a] += gTan[a] * dt * excess * (1 - muK * 0.5);
    }
    v[vo] = rv[0]+sv[0]; v[vo+1] = rv[1]+sv[1]; v[vo+2] = rv[2]+sv[2];
    this.contacts++;
    if (joint >= 0) this.wet.set(joint,
      Math.min(1, (this.wet.get(joint) || 0) + 0.02)); // decal wetness feed
    return {hit: 1, joint, boundaryRho: boundaryDensity(radius, opts.h, preset.density),
            stuck: tau <= wet.tauY};
  }
  collideSim(sim, prevPos, opts = {}) {
    let hits = 0;
    for (let i = 0; i < sim.n; i++) {
      const prev = prevPos ? [prevPos[i*3], prevPos[i*3+1], prevPos[i*3+2]] : null;
      hits += this.collide(sim.pos, i*3, sim.vel, i*3, prev, opts).hit;
    }
    return hits;
  }
  takeImpulse() { const i = this.impulse; this.impulse = [0,0,0]; return i; }
}

// Ihmsen secondary particles: trapped air + wave crest + kinetic energy.
export function secondaryPotential({trappedAir=0, crest=0, kinetic=0,
    thresholds={air:0.6, crest:0.7, kinetic:0.8}} = {}) {
  const pot = Math.max(0, trappedAir-thresholds.air) +
              Math.max(0, crest-thresholds.crest) +
              Math.max(0, kinetic-thresholds.kinetic);
  const kind = trappedAir > thresholds.air ? 'bubble'
    : crest > thresholds.crest ? 'foam' : kinetic > thresholds.kinetic ? 'spray' : null;
  return {potential: pot, kind, spawn: pot > 0 ? Math.min(8, Math.ceil(pot*10)) : 0};
}


// Akinci et al. 2012 boundary particles: sample skin surface from SDF
// voxels crossing zero, pseudo-mass Psi_b = rho0 / sum_k W_ik so uneven
// sampling does not create density deficiency at skin. Particles carry
// dominant joint; host skins them each substep (position/normal/velocity
// follow animation, unlike bind-pose SDF alone). Solver adds their
// density + pressure contribution; SDF remains non-penetration backstop.
export function poly6(r2,h){const q=h*h-r2;return q>0?315/(64*Math.PI*h**9)*q**3:0;}
export class BoundaryParticles {
  constructor(sdf,{stride=2,h=0.055,rho0=1400,max=20000}={}) {
    this.h=h; this.rho0=rho0; const pts=[],joints=[];
    const {origin:o,voxel:v,dims}=sdf.m;
    for(let ix=1;ix<dims[0]-1;ix+=stride)for(let iy=1;iy<dims[1]-1;iy+=stride)
    for(let iz=1;iz<dims[2]-1;iz+=stride){
      const x=o[0]+ix*v,y=o[1]+iy*v,z=o[2]+iz*v;
      const d=sdf.sample(x,y,z);
      if(Math.abs(d)>v*0.75) continue;
      const n=sdf.normal(x,y,z,[0,1,0]);
      pts.push(x-n[0]*d,y-n[1]*d,z-n[2]*d); joints.push(sdf.jointAt(x,y,z));
      if(joints.length>=max) break;
    }
    this.bind=new Float32Array(pts); this.joint=new Int16Array(joints);
    this.n=joints.length; this.pos=new Float32Array(this.bind);
    this.vel=new Float32Array(this.n*3); this.psi=new Float32Array(this.n);
    // Psi via neighbour kernel sum on bind positions (spatial hash)
    const grid=new Map(), cell=h;
    const key=(x,y,z)=>`${Math.floor(x/cell)},${Math.floor(y/cell)},${Math.floor(z/cell)}`;
    for(let i=0;i<this.n;i++){const k=key(this.bind[i*3],this.bind[i*3+1],this.bind[i*3+2]);
      (grid.get(k)||grid.set(k,[]).get(k)).push(i);}
    for(let i=0;i<this.n;i++){
      let sum=0; const x=this.bind[i*3],y=this.bind[i*3+1],z=this.bind[i*3+2];
      for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++)for(let dz=-1;dz<2;dz++)
        for(const j of grid.get(key(x+dx*cell,y+dy*cell,z+dz*cell))||[]){
          const d2=(x-this.bind[j*3])**2+(y-this.bind[j*3+1])**2+(z-this.bind[j*3+2])**2;
          sum+=poly6(d2,h);}
      this.psi[i]=sum>0?rho0/sum:0;
    }
  }
  // Skin boundary particles: jointWorld(j)->{mat:[16] col-major,vel,angVel,origin}
  skin(jointWorld){
    if(!jointWorld){this.pos.set(this.bind);this.vel.fill(0);return;}
    for(let i=0;i<this.n;i++){
      const J=jointWorld(this.joint[i]); if(!J||!J.mat) continue;
      const m=J.mat,x=this.bind[i*3],y=this.bind[i*3+1],z=this.bind[i*3+2];
      this.pos[i*3]=m[0]*x+m[4]*y+m[8]*z+m[12];
      this.pos[i*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
      this.pos[i*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
      const v=J.vel||[0,0,0],w=J.angVel||[0,0,0],o=J.origin||[0,0,0];
      const r=[this.pos[i*3]-o[0],this.pos[i*3+1]-o[1],this.pos[i*3+2]-o[2]];
      this.vel[i*3]=v[0]+w[1]*r[2]-w[2]*r[1];
      this.vel[i*3+1]=v[1]+w[2]*r[0]-w[0]*r[2];
      this.vel[i*3+2]=v[2]+w[0]*r[1]-w[1]*r[0];
    }
  }
  // Density + divergence-rate contribution at fluid particle (Akinci/DFSPH)
  contribution(x,y,z,vx=0,vy=0,vz=0){
    let rho=0,drho=0; const h=this.h;
    for(let i=0;i<this.n;i++){
      const dx=x-this.pos[i*3],dy=y-this.pos[i*3+1],dz=z-this.pos[i*3+2];
      const r2=dx*dx+dy*dy+dz*dz; if(r2>=h*h||r2<1e-12) continue;
      const w=poly6(r2,h); rho+=this.psi[i]*w;
      // grad poly6 dot (v_i - v_b)
      const r=Math.sqrt(r2), gw=-945/(32*Math.PI*h**9)*(h*h-r2)**2;
      drho+=this.psi[i]*gw*((vx-this.vel[i*3])*dx+(vy-this.vel[i*3+1])*dy+(vz-this.vel[i*3+2])*dz)/r;
    }
    return {rho,drho};
  }
}

// WGSL v2: swept CCD + yield stick in compute shader (WebGPU DFSPH host).
export const WGSL_SDF_COLLIDE_V2 = /* wgsl */`
fn collideSkinV2(p: ptr<function, vec3f>, prev: vec3f,
    v: ptr<function, vec3f>, radius: f32, adhesion: f32,
    tauY: f32, density: f32, dt: f32) {
  // sphere-traced CCD segment prev->p
  let seg = *p - prev; let len = length(seg);
  if (len > 1e-9) { var t = 0.0;
    for (var i = 0; i < 32; i++) {
      let d = sdfSample(prev + seg * t) - radius;
      if (d <= 1e-5) { if (t < 1.0) { *p = prev + seg * t; } break; }
      t += max(d, 1e-4) / len; if (t > 1.0) { break; } } }
  let d = sdfSample(*p);
  if (d > radius + 0.03) { return; }
  let n = sdfNormal(*p);
  if (d > radius) { *v -= n * adhesion * 18.0 * (1.0-(d-radius)/0.03) * dt; return; }
  *p += n * (radius - d);
  let vn = dot(*v, n);
  if (vn < 0.0) { *v -= vn * n; }
  let g = vec3f(0.0, -9.81, 0.0);
  let gTan = g - dot(g, n) * n;
  let tau = density * length(gTan) * 2.0 * radius;
  if (tau <= tauY && length(*v - dot(*v,n)*n) < 0.05) { *v = vec3f(0.0); return; }
  let excess = max(0.0, 1.0 - tauY / max(tau, 1e-9));
  *v *= exp(-40.0 * dt);
  *v += gTan * dt * excess * 0.7;
}`;
export {SkinSDF};
