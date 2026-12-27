// T7 FULL-BODY PAIR POSE MATCH (2026-12-09, owner: "the dotted lines must sit on the orange/cyan T7 lines").
//
// Industry method, two stages (the same split Unreal Engine 5 uses for paired animation on differently sized bodies):
//  1) IK Retargeter, chain mapping in GLOBAL mode: every bone chain of the WH rig (root/hips, spine, neck, head,
//     L/R arm, L/R leg) takes the SOURCE (King T7) bone's world direction, at the TARGET rig's own bone length, from
//     a root placed in the shared pair space ("UE5 IK Rig / IK Retargeter: Retarget Chains, FK Rotation Mode Global",
//     https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine).
//  2) Full Body IK pass: each joint is driven to that per-rig target position, parent first (root -> spine -> neck ->
//     head, clavicle -> upper arm -> forearm -> hand, thigh -> shin -> foot), each bone swung about its own pivot onto
//     the target of its child, root/hips placed and twisted onto the pelvis line, chest twisted onto the shoulder line
//     ("Full Body IK" Control Rig solver, https://dev.epicgames.com/documentation/en-us/unreal-engine/control-rig-full-body-ik-in-unreal-engine;
//     same sweep as FABRIK's forward pass, Aristidou & Lasenby 2011, "FABRIK: A fast, iterative solver for the Inverse
//     Kinematics problem", Graphical Models 73(5)).
//  Pairing: both actors share ONE scene frame scaled to the thrower ("Contextual Animation" scene + Motion Warping,
//     https://dev.epicgames.com/documentation/en-us/unreal-engine/contextual-animation-in-unreal-engine and
//     https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine), then the
//     thrower's hand contacts are re-solved on the receiver's solved body (fighter.js, throws/contacts.json).
//
// Nothing here edits a model or a bone definition: it writes the per-frame local pose only (bone.quaternion and the
// hips bone.position), after the mixer posed the frame; the next mixer.update rewrites every touched bone.
// Pure math (no three.js import): bones are any objects with { position, quaternion, parent, matrixWorld.elements,
// updateWorldMatrix(updateParents, updateChildren) } — three.js Bones, or the mock in test/t7-fbik.test.mjs.
// Generic: any fighter wiring calls solveT7FullBody(bones, t7World, opts) with its own bone map; nothing is
// Pantera- or King-specific except the T7 joint names, which every T7 character shares.

import { clampChainFlex, measureFlexDeg, overridesForModel, auditFlexAngles } from './joint-limits.js';

export const T7_FBIK_JOINTS = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm',
  'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
// WH rig bone names for a T7 joint (first that exists wins): Pantera-style rigs have Chest, Demonio-style Spine2.
export const T7_FBIK_ALIAS = { Chest: ['Chest', 'Spine2'], Spine: ['Spine', 'Spine1'] };
// Target chain: [joint, parent joint in the target chain, T7 direction from, T7 direction to]. T7's Spine sits on the
// Hips (zero-length bone), so Hips->Spine and Spine->Chest both take the T7 Hips->Chest direction.
export const T7_FBIK_CHAIN = [
  ['Spine', 'Hips', 'Hips', 'Chest'], ['Chest', 'Spine', 'Hips', 'Chest'], ['Neck', 'Chest', 'Chest', 'Neck'], ['Head', 'Neck', 'Neck', 'Head'],
  ['LeftArm', 'Chest', 'Chest', 'LeftArm'], ['LeftForeArm', 'LeftArm', 'LeftArm', 'LeftForeArm'], ['LeftHand', 'LeftForeArm', 'LeftForeArm', 'LeftHand'],
  ['RightArm', 'Chest', 'Chest', 'RightArm'], ['RightForeArm', 'RightArm', 'RightArm', 'RightForeArm'], ['RightHand', 'RightForeArm', 'RightForeArm', 'RightHand'],
  ['LeftUpLeg', 'Hips', 'Hips', 'LeftUpLeg'], ['LeftLeg', 'LeftUpLeg', 'LeftUpLeg', 'LeftLeg'], ['LeftFoot', 'LeftLeg', 'LeftLeg', 'LeftFoot'],
  ['RightUpLeg', 'Hips', 'Hips', 'RightUpLeg'], ['RightLeg', 'RightUpLeg', 'RightUpLeg', 'RightLeg'], ['RightFoot', 'RightLeg', 'RightLeg', 'RightFoot']];
// Solve order: [driven WH bone (or a T7 joint name resolved through the alias), child joint it carries onto its target].
const SWINGS = [['Spine', 'Chest'], ['Chest', 'Neck'], ['Neck', 'Head'],
  ['LeftShoulder', 'LeftArm'], ['LeftArm', 'LeftForeArm'], ['LeftForeArm', 'LeftHand'],
  ['RightShoulder', 'RightArm'], ['RightArm', 'RightForeArm'], ['RightForeArm', 'RightHand'],
  ['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot']];

/* ---------- tiny vector / quaternion math (xyzw, three.js conventions) ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => { const l = len(a); return l > 1e-9 ? scl(a, 1 / l) : null; };
export function qmul(a, b) {
  return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}
const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
export function qrot(q, v) { const p = qmul(qmul(q, [v[0], v[1], v[2], 0]), qinv(q)); return [p[0], p[1], p[2]]; }
function qnorm(q) { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }
/** Shortest-arc rotation taking unit a onto unit b (three.js Quaternion.setFromUnitVectors). */
export function qFromUnit(a, b) {
  let r = dot(a, b) + 1, q;
  if (r < 1e-8) { r = 0; q = Math.abs(a[0]) > Math.abs(a[2]) ? [-a[1], a[0], 0, r] : [0, -a[2], a[1], r]; }
  else { const c = cross(a, b); q = [c[0], c[1], c[2], r]; }
  return qnorm(q);
}
function qAxis(axis, ang) { const s = Math.sin(ang / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(ang / 2)]; }
/** Rotation (quaternion) of a 4x4 column-major world matrix with uniform/positive scale. */
function mRot(e) {
  const sx = Math.hypot(e[0], e[1], e[2]) || 1, sy = Math.hypot(e[4], e[5], e[6]) || 1, sz = Math.hypot(e[8], e[9], e[10]) || 1;
  const m11 = e[0] / sx, m12 = e[4] / sy, m13 = e[8] / sz, m21 = e[1] / sx, m22 = e[5] / sy, m23 = e[9] / sz, m31 = e[2] / sx, m32 = e[6] / sy, m33 = e[10] / sz;
  const tr = m11 + m22 + m33; let s;
  if (tr > 0) { s = 0.5 / Math.sqrt(tr + 1); return qnorm([(m32 - m23) * s, (m13 - m31) * s, (m21 - m12) * s, 0.25 / s]); }
  if (m11 > m22 && m11 > m33) { s = 2 * Math.sqrt(1 + m11 - m22 - m33); return qnorm([0.25 * s, (m12 + m21) / s, (m13 + m31) / s, (m32 - m23) / s]); }
  if (m22 > m33) { s = 2 * Math.sqrt(1 + m22 - m11 - m33); return qnorm([(m12 + m21) / s, 0.25 * s, (m23 + m32) / s, (m13 - m31) / s]); }
  s = 2 * Math.sqrt(1 + m33 - m11 - m22); return qnorm([(m13 + m31) / s, (m23 + m32) / s, 0.25 * s, (m21 - m12) / s]);
}
const wpos = (b) => { const e = b.matrixWorld.elements; return [e[12], e[13], e[14]]; };
const wrot = (b) => mRot(b.matrixWorld.elements);
const wscale = (b) => { const e = b.matrixWorld.elements; return Math.hypot(e[0], e[1], e[2]) || 1; };

/* ---------- T7 source: FK + shared pair space ---------- */
/** King T7 FK of clip record rec (wh-anim/1: rot_xyzw per joint, root_t) at frame f, in T7 skeleton space. */
export function t7FkPose(skel, rec, f) {
  const out = {}, G = {}, rest = {};
  for (const j of skel.joints) rest[j.name] = j.rest;
  for (const j of skel.joints) {
    const arr = rec.rot_xyzw && rec.rot_xyzw[j.name];
    const L = arr && arr.length ? qnorm(arr[Math.max(0, Math.min(f, arr.length - 1))]) : [0, 0, 0, 1]; // stored quats are rounded: normalise
    if (j.parent == null) { G[j.name] = L; const rt = rec.root_t[Math.max(0, Math.min(f, rec.root_t.length - 1))]; out[j.name] = [rt[0], rt[1], rt[2]]; }
    else { G[j.name] = qmul(G[j.parent], L); out[j.name] = add(out[j.parent], qrot(G[j.parent], sub(j.rest, rest[j.parent]))); }
  }
  return out;
}
/**
 * T7 world joints of one actor of a pair, in the WH world: pair frame pf ({Zw, Xw}) anchored at anchor ({x, z},
 * ground y gy), origin o = receiver root_t[0], whole scene scaled by s (the thrower's scale). Same mapping as
 * t7PairPos and tools/promo-capture/throw-pose/compare.py: fwd = root_t.x - o.x + (joint.z - hips.z),
 * lat = root_t.z - o.z + (joint.x - hips.x), up = joint.y.
 */
export function t7PairWorldJoints(skel, rec, f, pf, anchor, o, s = 1, gy = 0) {
  const p = t7FkPose(skel, rec, f), rt = rec.root_t[Math.max(0, Math.min(f, rec.root_t.length - 1))], h = p.Hips, out = {};
  for (const k in p) {
    const v = p[k], fwd = rt[0] - o[0] + (v[2] - h[2]), lat = rt[2] - o[2] + (v[0] - h[0]);
    out[k] = [anchor.x + s * (pf.Zw.x * fwd + pf.Xw.x * lat), gy + s * v[1], anchor.z + s * (pf.Zw.z * fwd + pf.Xw.z * lat)];
  }
  return out;
}

/* ---------- WH rig side ---------- */
export function rigBone(bones, joint) {
  for (const n of T7_FBIK_ALIAS[joint] || [joint]) if (bones[n]) return bones[n];
  return null;
}
function upd(b) { b.updateWorldMatrix(false, true); }
function setWorldRot(b, q) {
  const pq = b.parent ? wrot(b.parent) : [0, 0, 0, 1];
  const l = qnorm(qmul(qinv(pq), q));
  b.quaternion.set(l[0], l[1], l[2], l[3]); upd(b);
}
function setWorldPos(b, p) {
  if (!b.parent) { b.position.set(p[0], p[1], p[2]); upd(b); return; }
  const e = b.parent.matrixWorld.elements, s = wscale(b.parent), q = wrot(b.parent);
  const l = scl(qrot(qinv(q), sub(p, [e[12], e[13], e[14]])), 1 / s);
  b.position.set(l[0], l[1], l[2]); upd(b);
}
/** Swing bone b about its own pivot so the world point of childBone (a descendant joint) lands on the ray toward tgt. */
function swing(b, childBone, tgt) {
  const p = wpos(b), cur = nrm(sub(wpos(childBone), p)), want = nrm(sub(tgt, p));
  if (!cur || !want) return;
  setWorldRot(b, qmul(qFromUnit(cur, want), wrot(b)));
}
/** After the main axis is set, twist bone b about axis (unit) so the line a->c (two descendants) best matches tgtLine. */
function twist(b, axis, aBone, cBone, tgtLine) {
  const proj = (v) => sub(v, scl(axis, dot(v, axis)));
  const cur = nrm(proj(sub(wpos(cBone), wpos(aBone)))), want = nrm(proj(tgtLine));
  if (!cur || !want) return;
  const ang = Math.atan2(dot(cross(cur, want), axis), dot(cur, want));
  setWorldRot(b, qmul(qAxis(axis, ang), wrot(b)));
}

/** Orthonormal frame [x, y, z] from a main axis and a secondary line (Gram-Schmidt), or null. */
function basis(axis, line) {
  const x = nrm(axis); if (!x) return null;
  const y = nrm(sub(line, scl(x, dot(line, x)))); if (!y) return null;
  return [x, y, cross(x, y)];
}
/** v expressed in frame Fw (rig) re-expressed in frame F7 (T7): the rigid offset carried by the T7 group rotation. */
function carry(F7, Fw, v) {
  const a = dot(v, Fw[0]), b = dot(v, Fw[1]), c = dot(v, Fw[2]);
  return add(add(scl(F7[0], a), scl(F7[1], b)), scl(F7[2], c));
}
const P = (bones, j) => { const b = rigBone(bones, j); return b ? wpos(b) : null; };
/**
 * Per-rig targets = the T7 pose at THIS rig's proportions (IK Retargeter, global chain mode):
 *  - rigid groups (pelvis: hips + both thighs; chest: neck base + both clavicles) take the T7 group rotation (frame
 *    from the T7 spine axis + pelvis / shoulder line) applied to the rig's own offsets;
 *  - every limb / spine / neck bone takes the T7 bone's world direction at the rig's own length.
 * Lengths and offsets are measured on the posed rig before the solve. Returns { joint: [x,y,z] } (T7_FBIK_JOINTS that
 * the rig has, plus LeftShoulder / RightShoulder pivots when the rig has clavicles).
 */
export function t7RigTargets(bones, t7w, hipsTarget) {
  const T = { Hips: hipsTarget.slice() }, hw = P(bones, 'Hips'), sw = P(bones, 'Spine');
  const L = (a, b) => { const pa = P(bones, a), pb = P(bones, b); return pa && pb ? len(sub(pb, pa)) : null; };
  const dir = (a, b) => (t7w[a] && t7w[b] ? nrm(sub(t7w[b], t7w[a])) : null);
  const chainTo = (j, par, a, b) => { const d = dir(a, b), l = L(par, j); if (T[par] && d && l != null && rigBone(bones, j)) T[j] = add(T[par], scl(d, l)); };
  // pelvis group
  const lu = P(bones, 'LeftUpLeg'), ru = P(bones, 'RightUpLeg');
  const F7p = basis(sub(t7w.Chest, t7w.Hips), sub(t7w.RightUpLeg, t7w.LeftUpLeg));
  const Fwp = sw && lu && ru ? basis(sub(sw, hw), sub(ru, lu)) : null;
  if (F7p && Fwp) {
    T.Spine = add(T.Hips, carry(F7p, Fwp, sub(sw, hw)));
    T.LeftUpLeg = add(T.Hips, carry(F7p, Fwp, sub(lu, hw))); T.RightUpLeg = add(T.Hips, carry(F7p, Fwp, sub(ru, hw)));
  } else { chainTo('Spine', 'Hips', 'Hips', 'Chest'); chainTo('LeftUpLeg', 'Hips', 'Hips', 'LeftUpLeg'); chainTo('RightUpLeg', 'Hips', 'Hips', 'RightUpLeg'); }
  chainTo('Chest', 'Spine', 'Hips', 'Chest'); // T7 Spine sits on the Hips
  // chest group (neck base + clavicle pivots; arms directly when the rig has no clavicles)
  const cw = P(bones, 'Chest'), nw = P(bones, 'Neck');
  const ls = bones.LeftShoulder ? wpos(bones.LeftShoulder) : P(bones, 'LeftArm'), rs = bones.RightShoulder ? wpos(bones.RightShoulder) : P(bones, 'RightArm');
  const l7 = t7w.LeftShoulder ? 'LeftShoulder' : 'LeftArm', r7 = t7w.RightShoulder ? 'RightShoulder' : 'RightArm';
  const F7c = basis(sub(t7w.Neck, t7w.Chest), sub(t7w[r7], t7w[l7]));
  const Fwc = cw && nw && ls && rs ? basis(sub(nw, cw), sub(rs, ls)) : null;
  if (T.Chest && F7c && Fwc) {
    T.Neck = add(T.Chest, carry(F7c, Fwc, sub(nw, cw)));
    for (const S of ['Left', 'Right']) {
      const sh = bones[S + 'Shoulder'];
      if (sh && t7w[S + 'Shoulder']) {
        T[S + 'Shoulder'] = add(T.Chest, carry(F7c, Fwc, sub(wpos(sh), cw)));
        const d = dir(S + 'Shoulder', S + 'Arm'), arm = rigBone(bones, S + 'Arm');
        if (d && arm) T[S + 'Arm'] = add(T[S + 'Shoulder'], scl(d, len(sub(wpos(arm), wpos(sh)))));
      } else { const a = P(bones, S + 'Arm'); if (a) T[S + 'Arm'] = add(T.Chest, carry(F7c, Fwc, sub(a, cw))); }
    }
  } else { chainTo('Neck', 'Chest', 'Chest', 'Neck'); chainTo('LeftArm', 'Chest', 'Chest', 'LeftArm'); chainTo('RightArm', 'Chest', 'Chest', 'RightArm'); }
  chainTo('Head', 'Neck', 'Neck', 'Head');
  for (const S of ['Left', 'Right']) {
    chainTo(S + 'ForeArm', S + 'Arm', S + 'Arm', S + 'ForeArm'); chainTo(S + 'Hand', S + 'ForeArm', S + 'ForeArm', S + 'Hand');
    chainTo(S + 'Leg', S + 'UpLeg', S + 'UpLeg', S + 'Leg'); chainTo(S + 'Foot', S + 'Leg', S + 'Leg', S + 'Foot');
  }
  return T;
}

/**
 * Full-body solve of one WH fighter onto the T7 pose at its own proportions.
 * bones: name -> bone (the fighter's this.bones). t7w: T7 world joints (t7PairWorldJoints). opts.hips: world hips
 * target [x,y,z] (default t7w.Hips). Returns { targets, err: { joint: metres }, max }.
 */
export function solveT7FullBody(bones, t7w, opts = {}) {
  const hips = bones.Hips;
  if (!hips || !t7w || !t7w.Hips) return null;
  // refresh the whole rig once (the mixer wrote local transforms)
  let top = hips; while (top.parent) top = top.parent;
  top.updateWorldMatrix(true, true);
  const T = t7RigTargets(bones, t7w, opts.hips || t7w.Hips);
  // 1) root: hips onto its target, its spine axis, then a twist onto the pelvis line
  setWorldPos(hips, T.Hips);
  const sp = rigBone(bones, 'Spine');
  if (sp && sp !== hips && T.Spine) {
    swing(hips, sp, T.Spine);
    const lu = bones.LeftUpLeg, ru = bones.RightUpLeg, ax = nrm(sub(wpos(sp), wpos(hips)));
    if (lu && ru && ax && T.LeftUpLeg && T.RightUpLeg) twist(hips, ax, lu, ru, sub(T.RightUpLeg, T.LeftUpLeg));
  }
  // 2) chain swings parent-first; the chest also twists onto the clavicle (or arm) line after its neck swing
  for (const [drv, child] of SWINGS) {
    const b = bones[drv] || rigBone(bones, drv), c = rigBone(bones, child);
    if (!b || !c || !T[child] || b === c) continue;
    swing(b, c, T[child]);
    if (child === 'Neck') {
      const la = bones.LeftShoulder && T.LeftShoulder ? bones.LeftShoulder : bones.LeftArm, ra = bones.RightShoulder && T.RightShoulder ? bones.RightShoulder : bones.RightArm;
      const tl = T.LeftShoulder && la === bones.LeftShoulder ? T.LeftShoulder : T.LeftArm, tr = T.RightShoulder && ra === bones.RightShoulder ? T.RightShoulder : T.RightArm;
      const ax = nrm(sub(wpos(c), wpos(b)));
      if (la && ra && ax && tl && tr) twist(b, ax, la, ra, sub(tr, tl));
    }
  }
  const jointAudit = t7ClampJointLimits(bones, opts);
  return { targets: T, jointAudit, ...t7FbikError(bones, T) };
}
/* ---------- single-fighter clips (STEP7, 2026-12-09): strikes, strings, stances ---------- */
/**
 * T7 world joints of ONE fighter playing a T7 clip, for the full-body solve: King T7 FK of rec at frame f (skeleton
 * space), every joint's offset from the T7 hips carried into the WH world by rotation q (xyzw: the retarget's facing
 * F composed with the model's world rotation, i.e. exactly the frame the mixer's retarget wrote the clip in) and
 * scale s (rig metres per T7 metre), placed on the rig's own posed hips hipsW. Directions are T7's; t7RigTargets then
 * puts them at the rig's own bone lengths.
 */
export function t7BodyWorldJoints(skel, rec, f, q, s, hipsW) {
  const p = t7FkPose(skel, rec, f), h = p.Hips, out = {};
  for (const k in p) out[k] = add(hipsW, scl(qrot(q, sub(p[k], h)), s));
  return { world: out, src: p };
}
/** Local pose snapshot of the bones the full-body solve and the foot contacts write (quaternion + hips position). */
export function t7PoseSnapshot(bones) {
  const snap = [];
  for (const n of FBIK_WRITTEN) {
    const b = bones[n] || rigBone(bones, n);
    if (b && !snap.some(x => x.b === b)) snap.push({ b, q: [b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w], p: n === 'Hips' ? [b.position.x, b.position.y, b.position.z] : null });
  }
  return snap;
}
/** Blend the solved pose back toward a snapshot: weight w of the solve (crossfades between clips), slerp / lerp. */
export function t7PoseBlend(snap, w) {
  if (w >= 0.999) return;
  for (const { b, q, p } of snap) {
    let c = [b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w];
    if (dot4(c, q) < 0) c = c.map(v => -v);
    const r = qnorm([q[0] + (c[0] - q[0]) * w, q[1] + (c[1] - q[1]) * w, q[2] + (c[2] - q[2]) * w, q[3] + (c[3] - q[3]) * w]);
    b.quaternion.set(r[0], r[1], r[2], r[3]);
    if (p) b.position.set(p[0] + (b.position.x - p[0]) * w, p[1] + (b.position.y - p[1]) * w, p[2] + (b.position.z - p[2]) * w);
  }
  let top = snap.length ? snap[0].b : null; while (top && top.parent) top = top.parent;
  if (top) top.updateWorldMatrix(true, true);
}
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
const FBIK_WRITTEN = ['Hips', 'Spine', 'Chest', 'Neck', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'RightShoulder', 'RightArm', 'RightForeArm',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
/**
 * Foot contact (two-bone leg IK, the "Leg IK" / foot-placement step every engine runs after a full-body retarget):
 * the side's UpLeg -> Leg -> Foot chain reaches world point tgt, knee bent in the plane of the solved knee (its pole),
 * thigh / shin lengths kept, the foot's solved world rotation kept. Returns the remaining foot distance (m).
 */
export function t7FootContact(bones, side, tgt) {
  const up = bones[side + 'UpLeg'], lg = bones[side + 'Leg'], ft = bones[side + 'Foot'];
  if (!up || !lg || !ft || !tgt) return null;
  const fq = wrot(ft);
  const hp = wpos(up), kp = wpos(lg), fp = wpos(ft);
  const a = len(sub(kp, hp)), b = len(sub(fp, kp));
  const toT = sub(tgt, hp), c0 = len(toT), d = nrm(toT);
  if (!d || a < 1e-6 || b < 1e-6) return null;
  const c = Math.max(Math.abs(a - b) + 1e-4, Math.min(a + b - 1e-4, c0));
  let pole = sub(sub(kp, hp), scl(d, dot(sub(kp, hp), d)));
  pole = nrm(pole) || nrm(cross(d, [1, 0, 0])) || [0, 0, 1];
  const ca = Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c))), sa = Math.sqrt(1 - ca * ca);
  const knee = add(hp, add(scl(d, a * ca), scl(pole, a * sa)));
  swing(up, lg, knee);
  swing(lg, ft, add(hp, scl(d, c)));
  setWorldRot(ft, fq);
  return len(sub(wpos(ft), tgt));
}
/** Per-joint distance (m) of the rig's posed joints to targets T. */
export function t7FbikError(bones, T) {
  const err = {}; let max = 0;
  for (const j of T7_FBIK_JOINTS) {
    const b = rigBone(bones, j);
    if (!b || !T[j]) continue;
    const e = len(sub(wpos(b), T[j])); err[j] = e; if (e > max) max = e;
  }
  return { err, max };
}

/* ---- Dec 26 lane B: joint-limit clamp + audit inside the IK solve ----
   Elbow/knee/ankle hinge flex measured from solved joint positions,
   clamped by rotating the distal bone about the mid joint (segment
   lengths preserved). Ankle = shin->foot->toe when the rig has a toe
   bone; without one the ankle is audited from clip flex angles via
   auditFlexAngles and named unmeasured here, never claimed clamped.
   Chatur first case: source-clip R ankle 56-60deg vs Foot flex
   [-45,45] => excess 11-15deg, clamped to 45 when toe present. */
export function t7JointAudit(bones, opts = {}) {
  const overrides = opts.jointOverrides || overridesForModel(opts.modelId);
  const rows = [];
  for (const S of ['Left', 'Right']) {
    const chains = [
      [`${S}ForeArm`, S + 'Arm', S + 'ForeArm', S + 'Hand'],
      [`${S}Leg`, S + 'UpLeg', S + 'Leg', S + 'Foot'],
      [`${S}Foot`, S + 'Leg', S + 'Foot', S + 'ToeBase'],
    ];
    for (const [bone, a, b, c] of chains) {
      const ba = bones[a], bb = bones[b], bc = bones[c] || bones[c.replace('ToeBase', 'Toe')];
      if (!ba || !bb || !bc) { rows.push({ bone, measured: false }); continue; }
      const flex = measureFlexDeg([wpos(ba), wpos(bb), wpos(bc)]);
      const excess = auditFlexAngles({ [bone]: flex }, overrides)[0]?.excess || 0;
      rows.push({ bone, measured: true, flexDeg: +flex.toFixed(2), excess: +excess.toFixed(2) });
    }
  }
  return rows;
}

export function t7ClampJointLimits(bones, opts = {}) {
  const overrides = opts.jointOverrides || overridesForModel(opts.modelId);
  const audit = [];
  for (const S of ['Left', 'Right']) {
    const chains = [
      [S + 'Arm', S + 'ForeArm', S + 'Hand', `${S}ForeArm`],
      [S + 'UpLeg', S + 'Leg', S + 'Foot', `${S}Leg`],
      [S + 'Leg', S + 'Foot', S + 'ToeBase', `${S}Foot`],
    ];
    for (const [a, b, c, bone] of chains) {
      const ba = bones[a], bb = bones[b];
      const bc = bones[c] || bones[c.replace('ToeBase', 'Toe')];
      if (!ba || !bb || !bc) { audit.push({ bone, measured: false, clamped: false }); continue; }
      const joints = [wpos(ba), wpos(bb), wpos(bc)];
      const r = clampChainFlex(joints, bone, overrides);
      if (r.clamped) swing(bb, bc, joints[2]);
      audit.push({ bone, measured: true, flexBefore: +r.flexBefore.toFixed(2),
                   flexAfter: +r.flexAfter.toFixed(2), excess: +r.excess.toFixed(2),
                   clamped: r.clamped });
    }
  }
  return audit;
}
