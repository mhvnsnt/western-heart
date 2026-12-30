/* ============================================================
   WESTERN HEART — Jiggle (runtime soft-tissue spring solver)

   WIRED 2026-12-30 (owner order: jiggle/secondary everywhere,
   industry-standard, no shortcuts) — game/js/integration.js
   attaches one JiggleRig per spawned fighter after the pose is
   applied and updates it every frame BEFORE springbones.js, so
   hair/cloth/tail chains collide against the settled body.
   Single-driver ownership (Unreal AnimDynamics / Tekken 8
   PheonixDynamicBone DYB_ shape): this module owns soft-tissue
   bones (breast/bust, butt/glute, belly, thigh-fat, pelvic);
   springbones.js owns hair/cloth/tail/accessory chains and is
   handed the claimed-bone set so no bone is ever double-driven.

   Discovery is by bone-name pattern, not one exact name list:
   the Dec 30 roster inventory (game/data/
   jiggle-chain-inventory-20261230.json, 84/84 default models
   measured from GLB skeleton headers) found the authored names
   are LeftBreast/RightBreast, Breast.L/R (+Breast2-4 chains),
   lBreast/rBreast, DEF-breast.*, Butt.L/R, DEF-butt.*, Belly,
   DEF-belly — the old exact list (Breast_L, Butt_L, ...) matched
   2/84 models (Belly only) and would have wired a no-op.
   Control bones (MCH-/ORG-/IK/twk/helper/root anchors) are
   never claimed. Pectoral satellites are claimed only when the
   rig has no breast bone (Megami lBreast + pectoral.L would
   otherwise double-drive one mass).

   Squeeze anti-clip (Tekken 8 SqueezeBoneAssets equivalent,
   WH-authored interim — T8 content bytes held 0/7, exact DYB/
   Squeeze decode waits on the readable PC copy): when a limb
   capsule (upper arm / forearm / thigh of the same fighter)
   penetrates the soft-tissue travel volume, the spring offset
   is pulled in toward the body instead of clipping through the
   limb. Pull-in only ever shrinks travel; it never pushes out.

   Canonical params mirror tools/jiggle/jiggle_chains.json
   runtime_params. WH 0-1 params are NOT unit-equivalent to T8
   DYB airResistance/goalStrength; no invented conversion —
   calibration comes from the decoded DYB_ asset or owner eye.
   Intensity presets natural/doa/omg (DOA5 idea), natural default.
   ============================================================ */
import * as THREE from 'three';

// Mirrors tools/jiggle/jiggle_chains.json runtime_params + intensity_presets.
const CHAIN_DEFAULTS = {
  breast: { stiffness: 0.45, damping: 0.35, gravityScale: 0.6 },
  butt:   { stiffness: 0.50, damping: 0.40, gravityScale: 0.6 },
  belly:  { stiffness: 0.50, damping: 0.45, gravityScale: 0.6 },
  thigh:  { stiffness: 0.60, damping: 0.50, gravityScale: 0.7 },
  pelvic: { stiffness: 0.55, damping: 0.40, gravityScale: 0.5 },
};
const FAMILIES = {
  // 'auto' (default): every soft-tissue chain the rig actually has.
  // Pelvic stays opt-in per character (Torch A3 reference piece).
  auto:     ['breast', 'butt', 'belly', 'thigh'],
  female:   ['breast', 'butt', 'belly'],
  male:     ['butt'],
  male_fat: ['butt', 'belly'],
};
const INTENSITY = { natural: 1.0, doa: 1.5, omg: 2.2 };
const MAX_OFFSET = 0.06;   // meters — hard clamp on spring travel

const CONTROL_BONE = /(^|[-_ ])(mch|org|ik|twk|ctrl|control|helper)([-_ .]|$)|_ik($|[-_ .])|\.twk($|\.)|buttcrack|forearm|\(drv\)/i;

/** Soft-tissue family for a bone name, or null. Exported for the
    chain inventory + tests so discovery has one source of truth. */
export function classifySoftTissueBone(name) {
  if (!name || CONTROL_BONE.test(name)) return null;
  const n = name.toLowerCase();
  if (/breast|bust|mammary/.test(n)) return 'breast';
  if (/pectoral/.test(n)) return 'pectoral';
  if (/(butt|glute)/.test(n) && !/root/.test(n)) return 'butt';
  if (/belly|stomach/.test(n)) return 'belly';
  if (/thigh_?fat|thigh jiggle/.test(n)) return 'thigh';
  if (/pelvic/.test(n)) return 'pelvic';
  return null;
}

/** Squeeze pull-in factor in [0,1]: 1 = full travel, 0 = fully
    pulled in. tip = world position the soft tissue wants to
    occupy; capsules = [{a, b, r}] world limb capsules. Penetration
    depth is measured against capsule radius + tissue radius. */
export function squeezeFactor(tip, capsules, tissueRadius = 0.03) {
  let factor = 1;
  for (const c of capsules) {
    const ab = c.b.clone().sub(c.a);
    const L = ab.lengthSq();
    const u = L > 1e-12 ? Math.min(1, Math.max(0, tip.clone().sub(c.a).dot(ab) / L)) : 0;
    const q = c.a.clone().addScaledVector(ab, u);
    const dist = tip.distanceTo(q);
    const min = c.r + tissueRadius;
    if (dist < min) factor = Math.min(factor, Math.max(0, dist / min));
  }
  return factor;
}

/** Limb capsules of the same fighter for squeeze anti-clip,
    sized by skeleton height (Hips->Head x 2.9, same convention
    as springbones bodyColliders). */
export function limbCapsules(root) {
  const byName = new Map();
  root.traverse((o) => { if (o.isBone) byName.set(o.name.split(':').pop(), o); });
  const hips = byName.get('Hips'), head = byName.get('Head');
  if (!hips || !head) return [];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  hips.getWorldPosition(a); head.getWorldPosition(b);
  const H = a.distanceTo(b) * 2.9;
  const out = [];
  const add = (from, to, radius) => {
    const f = byName.get(from), t = byName.get(to);
    if (f && t) out.push({ from: f, to: t, radius });
  };
  for (const s of ['Left', 'Right']) {
    add(s + 'Arm', s + 'ForeArm', 0.040 * H);
    add(s + 'ForeArm', s + 'Hand', 0.032 * H);
    add(s + 'UpLeg', s + 'Leg', 0.060 * H);
  }
  return out;
}

class SpringChain {
  constructor(bone, family, params) {
    this.bone = bone;
    this.family = family;
    this.params = params;
    this.offset = new THREE.Vector3();            // parent-local offset
    this.vel = new THREE.Vector3();
    this.prevParentPos = new THREE.Vector3();
    this.parentVel = new THREE.Vector3();
    this.parentAccel = new THREE.Vector3();
    this.init = false;
    this.squeeze = 1;                              // last squeeze factor (proof/tests)
    this.restQuat = bone.quaternion.clone();
    this.restPos = bone.position.clone();
  }
  update(dt, intensity, capsules) {
    const bone = this.bone;
    const parent = bone.parent;
    if (!parent) return;
    const p = this.params;
    const k = p.stiffness * 90.0;
    const c = p.damping * 6.0;
    const g = p.gravityScale * 2.2 * intensity;

    const pw = new THREE.Vector3();
    parent.getWorldPosition(pw);
    if (!this.init) { this.prevParentPos.copy(pw); this.init = true; }
    const pv = pw.clone().sub(this.prevParentPos).divideScalar(Math.max(dt, 1e-4));
    const pa = pv.clone().sub(this.parentVel).divideScalar(Math.max(dt, 1e-4));
    this.parentVel.copy(pv);
    this.prevParentPos.copy(pw);
    this.parentAccel.lerp(pa, 0.35);

    // excitation = -parentAccel (inertia), rotated into parent-local
    // space with the parent world quaternion (a direction transform;
    // worldToLocal would wrongly include translation).
    const pq = new THREE.Quaternion();
    parent.getWorldQuaternion(pq);
    const local = this.parentAccel.clone().negate()
      .applyQuaternion(pq.invert());
    const acc = this.offset.clone().multiplyScalar(-k)
      .addScaledVector(this.vel, -c)
      .addScaledVector(local, 0.9 * intensity);
    acc.y -= g * dt * 60 * 0.016;
    this.vel.addScaledVector(acc, dt);
    this.offset.addScaledVector(this.vel, dt);
    if (this.offset.length() > MAX_OFFSET)
      this.offset.setLength(MAX_OFFSET);

    // Squeeze anti-clip: pull travel in when a limb capsule
    // penetrates the tissue volume. Applied to the applied
    // offset only — spring state keeps integrating so release
    // is smooth when the limb moves away.
    let applied = this.offset;
    this.squeeze = 1;
    if (capsules && capsules.length) {
      const tip = new THREE.Vector3();
      bone.getWorldPosition(tip);
      const worldOff = this.offset.clone()
        .applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().extractRotation(parent.matrixWorld)));
      tip.add(worldOff);
      this.squeeze = squeezeFactor(tip, capsules);
      if (this.squeeze < 1) applied = this.offset.clone().multiplyScalar(this.squeeze);
    }

    const restDirLocal = new THREE.Vector3(0, 1, 0);
    const target = restDirLocal.clone().add(applied.clone()
      .divideScalar(Math.max(bone.position.length(), 0.02)));
    const q = new THREE.Quaternion()
      .setFromUnitVectors(restDirLocal, target.normalize());
    bone.quaternion.copy(this.restQuat).multiply(q);
  }
  restore() {
    this.bone.quaternion.copy(this.restQuat);
    this.bone.position.copy(this.restPos);
  }
}

export class JiggleRig {
  constructor() {
    this.chains = [];
    this.capsuleBones = [];
    this.intensity = INTENSITY.natural;
  }
  /** Attach to a fighter root (Group or SkinnedMesh). family:
      'auto' default = all soft-tissue chains present on the rig;
      legacy female/male/male_fat filters still honoured; explicit
      chainIds (e.g. ['pelvic'] for Torch) wins over family. */
  static fromMesh(root, family = 'auto', chainIds = null) {
    const rig = new JiggleRig();
    const ids = chainIds || FAMILIES[family] || FAMILIES.auto;
    const bones = [];
    root.traverse((o) => { if (o.isBone) bones.push(o); });
    const classified = bones
      .map((bone) => ({ bone, family: classifySoftTissueBone(bone.name) }))
      .filter((x) => x.family);
    const hasBreast = classified.some((x) => x.family === 'breast');
    for (const { bone, family: fam } of classified) {
      const id = fam === 'pectoral' ? 'breast' : fam;
      if (fam === 'pectoral' && hasBreast) continue;   // satellite of a driven mass
      if (!ids.includes(id)) continue;
      rig.chains.push(new SpringChain(bone, id, CHAIN_DEFAULTS[id]));
    }
    rig.capsuleBones = limbCapsules(root);
    return rig;
  }
  setIntensity(preset) {
    if (preset in INTENSITY) this.intensity = INTENSITY[preset];
  }
  _capsuleShapes() {
    return this.capsuleBones.map((c) => {
      const a = new THREE.Vector3(), b = new THREE.Vector3();
      c.from.getWorldPosition(a); c.to.getWorldPosition(b);
      return { a, b, r: c.radius };
    });
  }
  update(dt) {
    const capsules = this.chains.length ? this._capsuleShapes() : [];
    let remaining = Math.min(dt, 0.1);
    while (remaining > 1e-4) {
      const h = Math.min(remaining, 1 / 30);
      for (const ch of this.chains) ch.update(h, this.intensity, capsules);
      remaining -= h;
    }
  }
  dispose() {
    for (const ch of this.chains) ch.restore();
    this.chains.length = 0;
    this.capsuleBones.length = 0;
  }
  get activeBones() { return this.chains.map((c) => c.bone.name); }
  /** Bones this rig drives — handed to springbones autoDiscover
      as the exclusion set (single-driver ownership). */
  get claimedBones() { return new Set(this.chains.map((c) => c.bone)); }
  get families() {
    const out = {};
    for (const c of this.chains) out[c.family] = (out[c.family] || 0) + 1;
    return out;
  }
}
