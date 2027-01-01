/* Western Heart — joint restrictions / limits (Dec 26, 2026, Muse Fringe)
   Owner Dec 26 17:58 CST: bring everything from Tekken 8 wiring to
   models/characters — joint restrictions/limits, bone/rig, weights
   (own bone weights per model if needed), targeting, IK,
   collision/self-collision, fingers/hands, physics, abilities/
   mechanics, cleaner fighting/looking better, no shortcuts.
   Chimera law: systems exact, look/identity = owner characters.

   HONEST HELD (Tekken 8): 0 skeletons / 0 Physics Assets / 0 joint-
   limit values / 0 meshes / 0 clips held (Xbox Season 2 Ultimate
   owned, install encrypted; Steam not owned, no buy without owner
   money word). Nothing in this file is a Tekken 8 value and nothing
   here is labelled as one.

   WHAT THIS IS: the WH-side joint-limit layer in the same data shape
   Unreal's Physics Asset uses (per-joint swing cone + twist limit,
   degrees, hard or soft), so that (a) WH's own IK / limb-collision /
   hand-pose solvers stop producing anatomically impossible bends
   (the Chatur ankle-spike / handcuff / knee-backwards defect family),
   and (b) the day a readable owned T8 install is extracted, its
   per-character Physics Asset values drop into the SAME fields as
   per-model overrides with no code change — source-exact then,
   WH-authored anatomical defaults until then, labelled as such.

   Defaults are conservative human ranges (fighting-game readable,
   slightly wider than clinical ROM so stylised moves survive).
   Per-model overrides win over defaults, field by field: a model
   with its own rig/weights gets its own limits, never a cousin's.
   Pure math, no three.js import: quaternions are [x,y,z,w]. */

export const JOINT_LIMITS_VERSION = 'wh-joint-limits/1 (2026-12-26)';

/* swing1/swing2 = elliptical cone half-angles (deg) around the bone
   axis; twist = +/- rotation about the bone axis (deg); hinge joints
   additionally carry flex:[min,max] for the single bend axis solvers
   use directly (elbow/knee/finger). soft:true = springy limit
   (UE bSwingLimitSoft), solvers may push in with resistance. */
export const DEFAULT_JOINT_LIMITS = {
  Hips:      { swing1: 45, swing2: 45, twist: 45 },
  Spine:     { swing1: 30, swing2: 25, twist: 25 },
  Spine1:    { swing1: 25, swing2: 20, twist: 20 },
  Chest:     { swing1: 25, swing2: 20, twist: 25 },
  Spine2:    { swing1: 25, swing2: 20, twist: 25 },
  Neck:      { swing1: 40, swing2: 35, twist: 40 },
  Head:      { swing1: 35, swing2: 30, twist: 45 },
  Shoulder:  { swing1: 25, swing2: 25, twist: 30 },   // clavicle
  Arm:       { swing1: 170, swing2: 170, twist: 90 }, // ball joint
  ForeArm:   { swing1: 10, swing2: 10, twist: 80, hinge: true, flex: [-5, 150] },
  Hand:      { swing1: 70, swing2: 35, twist: 20 },
  UpLeg:     { swing1: 120, swing2: 90, twist: 45 },
  Leg:       { swing1: 8, swing2: 8, twist: 10, hinge: true, flex: [-5, 140] }, // knee
  Foot:      { swing1: 50, swing2: 30, twist: 25, hinge: true, flex: [-45, 45] }, // ankle: dorsiflexion-/plantarflexion+; Chatur source-clip residual 56-60deg = excess, clamped (Dec 26 lane B)
  ToeBase:   { swing1: 45, swing2: 15, twist: 10, hinge: true, flex: [-30, 60] },
  // fingers: seg1 knuckle, seg2/3 interphalangeal; thumb wider cone
  Finger1:   { swing1: 90, swing2: 20, twist: 10, hinge: true, flex: [-15, 90] },
  Finger2:   { swing1: 100, swing2: 10, twist: 5, hinge: true, flex: [0, 105] },
  Finger3:   { swing1: 70, swing2: 10, twist: 5, hinge: true, flex: [0, 75] },
  Thumb1:    { swing1: 60, swing2: 45, twist: 30, hinge: true, flex: [-10, 60] },
  Thumb2:    { swing1: 80, swing2: 15, twist: 10, hinge: true, flex: [0, 85] },
  Thumb3:    { swing1: 80, swing2: 10, twist: 5, hinge: true, flex: [0, 90] },
};

const SIDE = /^(Left|Right)/;
const FINGER = /(Thumb|Index|Middle|Ring|Pinky)(\d)$/;

/* Resolve a rig bone name (any WH naming scheme) to its limit row.
   Per-model overrides: { [boneNameOrClass]: partialLimit } win. */
export function limitForJoint(boneName, overrides = {}) {
  if (overrides[boneName]) return { ...classLimit(boneName), ...overrides[boneName], source: 'per-model' };
  const cls = jointClass(boneName);
  if (cls && overrides[cls]) return { ...DEFAULT_JOINT_LIMITS[cls], ...overrides[cls], source: 'per-model-class' };
  const base = classLimit(boneName);
  return base ? { ...base, source: 'wh-default' } : null;
}

export function jointClass(boneName) {
  // Rigify DEF deform bones (Chatur waist arms etc.): DEF-upper_armL002,
  // DEF-forearmL003, DEF-handL001, DEF-thigh/shin/foot/toe/spine/neck/head.
  const def = String(boneName).match(/^DEF-([a-z_]+?)[LR]?\d*$/i);
  if (def) {
    const m = { upper_arm: 'Arm', forearm: 'ForeArm', hand: 'Hand', thigh: 'UpLeg',
      shin: 'Leg', foot: 'Foot', toe: 'ToeBase', spine: 'Spine', neck: 'Neck',
      head: 'Head', shoulder: 'Shoulder', pelvis: 'Hips', hips: 'Hips' };
    if (m[def[1].toLowerCase()]) return m[def[1].toLowerCase()];
  }
  const n = String(boneName).replace(/^mixamorig:/, '').replace(SIDE, '');
  const f = n.match(FINGER) || String(boneName).match(FINGER);
  if (f) return (f[1] === 'Thumb' ? 'Thumb' : 'Finger') + f[2];
  if (DEFAULT_JOINT_LIMITS[n]) return n;
  const alias = { UpperArm: 'Arm', LowerArm: 'ForeArm', Thigh: 'UpLeg', Shin: 'Leg',
    Calf: 'Leg', Clavicle: 'Shoulder', Pelvis: 'Hips', Toe: 'ToeBase' };
  return alias[n] || null;
}
function classLimit(boneName) {
  const cls = jointClass(boneName);
  return cls ? DEFAULT_JOINT_LIMITS[cls] : null;
}

export const clampDeg = (deg, min, max) => Math.min(max, Math.max(min, deg));

/* Audit solver/clip bend angles: {boneName: flexDeg} ->
   [{bone, deg, flex, excess}] for every hinge outside its range.
   This is the gate column for ankle-spike / knee-backwards /
   handcuff defects: excess > 0 is a named defect, never silent. */
export function auditFlexAngles(angles, overrides = {}) {
  const out = [];
  for (const [bone, deg] of Object.entries(angles)) {
    const lim = limitForJoint(bone, overrides);
    if (!lim?.flex) continue;
    const [min, max] = lim.flex;
    if (deg < min || deg > max)
      out.push({ bone, deg, flex: [min, max], excess: deg < min ? min - deg : deg - max, source: lim.source });
  }
  return out.sort((a, b) => b.excess - a.excess);
}

/* Swing-twist clamp of a quaternion about `axis` (bone direction,
   unit [x,y,z]): twist component clamped to +/- limit.twist, swing
   cone clamped to max(swing1,swing2) as a circular cone (elliptical
   refinement needs the bone's local frame — per-model override hook).
   Returns a new [x,y,z,w]; identity-safe, sign-stable. */
export function clampSwingTwist(q, axis, limit) {
  if (!limit) return [...q];
  const [x, y, z, w] = q, [ax, ay, az] = axis;
  const dot = x * ax + y * ay + z * az;
  // twist quaternion: projection of vector part on axis
  let tx = ax * dot, ty = ay * dot, tz = az * dot, tw = w;
  const tl = Math.hypot(tx, ty, tz, tw) || 1;
  tx /= tl; ty /= tl; tz /= tl; tw /= tl;
  if (tw < 0) { tx = -tx; ty = -ty; tz = -tz; tw = -tw; }
  const twistDeg = 2 * Math.atan2(Math.hypot(tx, ty, tz), tw) * 180 / Math.PI
    * (Math.sign(tx * ax + ty * ay + tz * az) || 1);
  const clampedTwist = clampDeg(twistDeg, -limit.twist, limit.twist);
  const half = clampedTwist * Math.PI / 360, s = Math.sin(half);
  const twistQ = [ax * s, ay * s, az * s, Math.cos(half)];
  // swing = q * twist^-1
  const swing = qmul(q, qconj([tx, ty, tz, tw]));
  const sw = Math.abs(swing[3]) >= 1 ? 0
    : 2 * Math.acos(Math.min(1, Math.abs(swing[3]))) * 180 / Math.PI;
  const cone = Math.max(limit.swing1, limit.swing2);
  let swingQ = swing;
  if (sw > cone && sw > 0) {
    const t = cone / sw, v = Math.hypot(swing[0], swing[1], swing[2]) || 1;
    const h = cone * Math.PI / 360, sh = Math.sin(h) / v;
    swingQ = [swing[0] * sh, swing[1] * sh, swing[2] * sh, Math.cos(h)];
    if (swing[3] < 0) swingQ = swingQ.map((c) => -c);
    void t;
  }
  const out = qmul(swingQ, twistQ);
  const l = Math.hypot(...out) || 1;
  return out.map((c) => c / l);
}

export function qmul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [aw * bx + ax * bw + ay * bz - az * by,
          aw * by - ax * bz + ay * bw + az * bx,
          aw * bz + ax * by - ay * bx + az * bw,
          aw * bw - ax * bx - ay * by - az * bz];
}
export const qconj = ([x, y, z, w]) => [-x, -y, -z, w];
export const axisAngleQ = ([ax, ay, az], deg) => {
  const h = deg * Math.PI / 360, s = Math.sin(h);
  return [ax * s, ay * s, az * s, Math.cos(h)];
};
export const angleDegOfQ = (q) =>
  2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 180 / Math.PI;

/* ---- Dec 26 lane B: solver wiring (clamp + audit + per-model) ---- */

/* Per-model overrides: own rig/weights => own limits, field by field.
   Named defect families only; unmeasured stays absent (= default).
   Values are WH anatomical/gate defaults, NOT Tekken 8 values
   (T8 bytes held 0; extracted values drop into these same fields). */
export const PER_MODEL_JOINT_OVERRIDES = Object.freeze({
  // Chatur: R ankle 56-60deg residual in source light clip (Dec 23/24
  // gate) + Rigify DEF waist-arm pair. Ankle clamped to gate range in
  // every solver; extra arms get elbow limits via DEF mapping above.
  chatur: { Foot: { flex: [-45, 45] }, ForeArm: { flex: [-5, 150] } },
  // Megami: spine/facing defect named Dec 26 — spine twist tightened
  // until re-gated in-engine; facing stays gateFrame facing column.
  megami: { Spine: { twist: 20 }, Spine1: { twist: 18 }, Chest: { twist: 20 } },
  // Okashii: finger channels 0/19 measured (Dec 26) — limits ready,
  // no channels claimed until skinned-vert proof lands.
  okashii: { Finger1: { flex: [-15, 90] }, Finger2: { flex: [0, 105] }, Finger3: { flex: [0, 75] } },
  // Dio robe / Charger / Burger: defect named, joint values UNMAPPED
  // (robe is cloth physics, not a joint limit) — empty = defaults,
  // never invented per-model numbers.
  dio: {}, charger: {}, burger: {},
});
export const overridesForModel = (id) =>
  PER_MODEL_JOINT_OVERRIDES[String(id || '').toLowerCase()] || {};

/** Clamp one hinge flex angle (deg) to its limit. Unknown joint = pass. */
export function clampFlexAngle(boneName, deg, overrides = {}) {
  const lim = limitForJoint(boneName, overrides);
  if (!lim?.flex || !Number.isFinite(deg)) return deg;
  return clampDeg(deg, lim.flex[0], lim.flex[1]);
}

/** Finger segment angles clamped per segment (handPoses driver). */
export function clampFingerAngles(finger, anglesDeg, overrides = {}) {
  return anglesDeg.map((d, i) =>
    clampFlexAngle(`${finger}${i + 1}`, d, overrides));
}

const _sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const _len = (a) => Math.hypot(a[0], a[1], a[2]);
const _cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const _dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Flexion (deg) at the middle joint of [root, mid, end] positions:
    0 = straight, positive = bent. Sign-free (hinge plane from cross). */
export function measureFlexDeg(joints) {
  const [a, b, c] = joints;
  const u = _sub(a, b), v = _sub(c, b);
  const lu = _len(u), lv = _len(v);
  if (lu < 1e-9 || lv < 1e-9) return 0;
  const cos = Math.min(1, Math.max(-1, _dot(u, v) / (lu * lv)));
  return 180 - Math.acos(cos) * 180 / Math.PI;
}

/** Position-space hinge clamp: rotate every joint distal of `mid`
    about the hinge axis through joints[mid] until flex is inside the
    limit. Segment lengths preserved exactly (rigid rotation).
    joints mutated in place. Returns {flexBefore, flexAfter, clamped,
    excess} — excess>0 before clamp is the named defect (ankle spike /
    knee-backwards / elbow hyperextension family). */
export function clampChainFlex(joints, boneName, overrides = {}, mid = 1) {
  const lim = limitForJoint(boneName, overrides);
  const flexBefore = measureFlexDeg([joints[mid - 1], joints[mid], joints[mid + 1]]);
  if (!lim?.flex) return { flexBefore, flexAfter: flexBefore, clamped: false, excess: 0 };
  const [min, max] = lim.flex;
  const target = clampDeg(flexBefore, Math.max(min, 0), max);
  const excess = flexBefore > max ? flexBefore - max : 0;
  if (Math.abs(target - flexBefore) < 1e-9)
    return { flexBefore, flexAfter: flexBefore, clamped: false, excess };
  const pivot = joints[mid];
  const u = _sub(joints[mid - 1], pivot), v = _sub(joints[mid + 1], pivot);
  let axis = _cross(u, v);
  const al = _len(axis);
  if (al < 1e-12) return { flexBefore, flexAfter: flexBefore, clamped: false, excess };
  axis = axis.map((x) => x / al);
  // Rotating v toward u increases flex; away decreases it. Pick sign
  // by testing the distal direction, never by guessing handedness.
  const delta = (flexBefore - target) * Math.PI / 180; // amount to straighten
  const rot = (p, ang) => {
    const r = _sub(p, pivot), c = Math.cos(ang), s = Math.sin(ang);
    const cr = _cross(axis, r), d = _dot(axis, r);
    return [pivot[0] + r[0] * c + cr[0] * s + axis[0] * d * (1 - c),
            pivot[1] + r[1] * c + cr[1] * s + axis[1] * d * (1 - c),
            pivot[2] + r[2] * c + cr[2] * s + axis[2] * d * (1 - c)];
  };
  const probe = rot(joints[mid + 1], delta);
  const sign = measureFlexDeg([joints[mid - 1], pivot, probe]) <= flexBefore ? 1 : -1;
  for (let j = mid + 1; j < joints.length; j++) joints[j] = rot(joints[j], sign * delta);
  const flexAfter = measureFlexDeg([joints[mid - 1], joints[mid], joints[mid + 1]]);
  return { flexBefore, flexAfter, clamped: true, excess };
}

/** Finger capability from bone NAMES only (presence, not skinning —
    dead-bone/weights proof is separate and never claimed here).
    Channels max 30 (5 fingers x 3 segments x 2 hands). Schemes:
    canonical/mixamorig, arm-finger (mariposa), single-bone
    (megami fingers.L/R), two-bone (michiko), none. */
export function fingerCapability(boneNames = []) {
  const names = boneNames.map(String);
  const norm = names.map((n) => n.replace(/^mixamorig:?/i, '').toLowerCase().replace(/[^a-z0-9]/g, ''));
  const fingers = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  let channels = 0; const perHand = { Left: 0, Right: 0 };
  for (const side of ['left', 'right'])
    for (const f of fingers)
      for (let seg = 1; seg <= 3; seg++)
        if (norm.some((n) => n === `${side}hand${f}${seg}` || n === `${side}${f}${seg}`)) {
          channels++; perHand[side === 'left' ? 'Left' : 'Right']++;
        }
  let scheme = channels ? 'canonical' : 'none';
  if (!channels && norm.some((n) => /^arm(left|right)finger[1-5][abc]$/.test(n))) {
    scheme = 'arm-finger';
    channels = norm.filter((n) => /^arm(left|right)finger[1-5][abc]$/.test(n)).length;
  }
  if (!channels && norm.some((n) => n === 'fingersl' || n === 'fingersr')) scheme = 'single-bone-not-drivable';
  if (!channels && norm.some((n) => /handfinger[12]$/.test(n))) scheme = 'two-bone-not-drivable';
  return { channels, channelsMax: 30, perHand, scheme,
           drivable: channels === 30, skinningProven: false };
}
