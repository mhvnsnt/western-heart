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
  Foot:      { swing1: 50, swing2: 30, twist: 25 },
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
