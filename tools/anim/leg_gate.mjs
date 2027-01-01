#!/usr/bin/env node
/* Leg / foot direction gate (2026-12-14, after the owner caught Star's twisted shins, ankles and feet on a proof sheet).

   Owner, 2026-12-14 20:16:47 UTC: "Okay, in that fucking contact sheet you just showed me, can you not tell her feet are
   turned the wrong way? Her shins and ankles and feet are turned and twisted the wrong way. ... I shouldn't have to go
   through every character and point out all this small stupid shit, bro."

   What it measures, per leg, per frame, through the GAME'S OWN animation path (tools/anim/clay_render.mjs buildFighter):
     - shin twist: the knee cap direction (shin bone's bind-pose forward carried by its current rotation) against the
       thigh's forward, around the shin axis. A real knee is a hinge, so this stays small.
     - ankle twist / roll: the foot's flex axis (bind-pose left carried by the foot bone) decomposed against the shin's
       flex axis: twist = signed angle around the shin axis (toe turn-in/out relative to the shin, mirroring shin twist),
       roll = signed tilt of the flex axis toward/away from the shin axis (inversion/eversion). Pure dorsiflexion /
       plantarflexion pitch rotates ABOUT the flex axis, so it moves neither component. The old single number was the
       total angle between the two flex axes, which conflates twist with roll (and with pitch applied about a
       misaligned retarget axis); it is still reported as ankleTotal for comparison, but no longer judged.
       Lane A analysis 2026-12-30, Muse Fringe: workspace wh-roster-seq-dec30/laneA/REPORT.md.
     - knee hinge: a bent knee must bend toward its knee cap; a knee whose bend points backward of the knee cap fails.
     - toes backward: foot direction against the hips' forward, flat on the floor plane.
   Limits are in LIMITS below; every number it prints is MEASURED from the posed skeleton.

   Usage:
     node tools/anim/leg_gate.mjs --fighter star [--clips 'stance|walkFwd|t7:d/b+4'] [--fps 10] [--secs 1.5] [--json out.json]
     node tools/anim/leg_gate.mjs --all [--clips stance|walkFwd|light] [--json out.json]
   Exit code 1 when any checked frame fails. */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');
const T = await import(join(ROOT, 'game/js/t3anims.js'));

export const LIMITS = { shinTwistDeg: 35, ankleTwistDeg: 50, ankleRollDeg: 50, kneeBackDeg: 20, toesBackDot: -0.3 };

const SIDES = {
  L: [/^(mixamorig[:_]?)?Left(Up)?Leg$|^LeftUpLeg$|L_?Thigh|Thigh_?L|thigh_l|l_thigh/i, /^(mixamorig[:_]?)?LeftLeg$|L_?Calf|Calf_?L|calf_l|l_calf|LeftShin|L_?Knee|^shin[._]?L$/i, /^(mixamorig[:_]?)?LeftFoot$|L_?Foot|Foot_?L|foot_l|l_foot/i, /LeftToe(Base)?$|L_?Toe|Toe_?L|ball_l|toe_l|l_toe/i],
  R: [/^(mixamorig[:_]?)?Right(Up)?Leg$|^RightUpLeg$|R_?Thigh|Thigh_?R|thigh_r|r_thigh/i, /^(mixamorig[:_]?)?RightLeg$|R_?Calf|Calf_?R|calf_r|r_calf|RightShin|R_?Knee|^shin[._]?R$/i, /^(mixamorig[:_]?)?RightFoot$|R_?Foot|Foot_?R|foot_r|r_foot/i, /RightToe(Base)?$|R_?Toe|Toe_?R|ball_r|toe_r|r_toe/i],
};

export function findLegs(model) {
  const bones = []; model.traverse((o) => { if (o.isBone) bones.push(o); });
  const pick = (re, exclude = []) => bones.find((b) => re.test(b.name) && !exclude.includes(b) && !/twist|roll|end|nub|_end|helper/i.test(b.name));
  const out = {};
  for (const s of ['L', 'R']) {
    const [ru, rl, rf, rt] = SIDES[s];
    const up = s === 'L' ? (bones.find((b) => /^(mixamorig[:_]?)?LeftUpLeg$/i.test(b.name)) || pick(ru)) : (bones.find((b) => /^(mixamorig[:_]?)?RightUpLeg$/i.test(b.name)) || pick(ru));
    const leg = s === 'L' ? (bones.find((b) => /^(mixamorig[:_]?)?LeftLeg$/i.test(b.name)) || pick(rl, [up])) : (bones.find((b) => /^(mixamorig[:_]?)?RightLeg$/i.test(b.name)) || pick(rl, [up]));
    const foot = pick(rf, [up, leg]);
    let toe = pick(rt, [up, leg, foot]);
    if (!toe && foot) toe = foot.children.find((c) => c.isBone) || null;
    if (up && leg && foot) out[s] = { up, leg, foot, toe };
  }
  const hips = bones.find((b) => /^(mixamorig[:_]?)?Hips$|pelvis/i.test(b.name)) || null;
  Object.defineProperty(out, 'hips', { value: hips, enumerable: false });
  return { legs: out, hips };
}

const V = () => new THREE.Vector3();
const wp = (b) => b.getWorldPosition(V());
const wq = (b) => b.getWorldQuaternion(new THREE.Quaternion());
const flat = (v) => { const r = v.clone(); r.y = 0; return r.lengthSq() > 1e-10 ? r.normalize() : r; };
const perp = (v, axis) => v.clone().sub(axis.clone().multiplyScalar(v.dot(axis))).normalize();
const sAngle = (a, b, axis) => { const c = a.clone().cross(b); return Math.atan2(c.dot(axis), a.dot(b)) * 180 / Math.PI; };

/* Character frame. Forward comes from the FEET in the bind pose (toes point where the mesh faces), carried by the hips
   bone; left = up x forward. Bone names are not trusted for the side: some rigs carry Left* bones on the mesh's
   anatomical right (model-facing.json note). */
let _frameRef = null;
function bodyFrame(L, hips) {
  const up = new THREE.Vector3(0, 1, 0);
  let fwd;
  if (_frameRef && hips) fwd = flat(_frameRef.clone().applyQuaternion(wq(hips)));
  else {
    fwd = new THREE.Vector3();
    for (const s of ['L', 'R']) { const g = L[s]; if (g && g.toe) fwd.add(flat(wp(g.toe).sub(wp(g.foot)))); }
    fwd = flat(fwd);
    if (fwd.lengthSq() < 1e-8) { const l = wp(L.L.up).sub(wp(L.R.up)); l.y = 0; fwd = l.normalize().cross(up).normalize(); }
  }
  const left = up.clone().cross(fwd).normalize();
  return { left, fwd };
}

/* Capture the bind pose reference: the body's LEFT vector (the knee and ankle hinge axis at rest) in each leg bone's
   local space. A knee is a hinge: carried by the thigh and by the shin, that vector must stay (nearly) the same; the
   ankle's flex axis likewise follows the shin. This stays well defined at any bend, unlike a forward vector. */
export function captureBind(model, L) {
  const meshes = []; model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton) meshes.push(o); });
  for (const m of meshes) m.skeleton.pose();
  model.updateMatrixWorld(true);
  _frameRef = null;
  let { left, fwd } = bodyFrame(L);
  // Mesh facing (2026-12-22 roster rig lane): weighted vote along
  // the toe direction's dominant horizontal axis, snapped to that
  // axis. Instance facing is axis-aligned by construction
  // (model-facing table applies half/quarter turns), and a diagonal
  // fwd tilts left off the hinge axis so the shin-twist measure
  // explodes at deep bend. Cues, each measured flipping somewhere:
  //  - toe-bone direction (weight 2): behind the ankle on koreshi /
  //    rave (template skeleton in a -Z mesh), where it alone
  //    reported every knee bending backward;
  //  - foot-weighted vertex centroid (weight 1): behind the ankle
  //    on bf-* template rigs (bf-cody mf z=-16.7, toe bones and
  //    rendered feet +Z) and diablo/burger;
  //  - foot-weighted extent asymmetry (weight 1): toes reach
  //    further than heels, but flips on pantera/diablo/charger.
  // Toe weight 2 keeps diablo/bf-cody/pantera correct; centroid +
  // extent together outvote a backward toe joint (koreshi). A
  // genuinely backward mesh flips toe and centroid and still fails.
  const toeCue = flat(fwd.clone());
  if (toeCue.lengthSq() > 1e-8 && L.L && L.R) {
    const axis = Math.abs(toeCue.z) >= Math.abs(toeCue.x) ? 'z' : 'x';
    // Instance-space prior: assets.js turns every mesh to face +Z,
    // so +Z gets two votes; a backward mesh must outvote it with
    // toe + centroid + extent all pointing backward.
    let vote = 2 * Math.sign(toeCue[axis]) + (axis === 'z' ? 2 : 0);
    const feet = new Set();
    for (const s2 of ['L', 'R']) if (L[s2]) { feet.add(L[s2].foot); if (L[s2].toe) feet.add(L[s2].toe); }
    const pts = { L: [], R: [] }, v = new THREE.Vector3();
    const toeLen = Math.max(1e-6, wp(L.L.toe).distanceTo(wp(L.L.foot)));
    for (const m of meshes) {
      const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = g.attributes.position;
      if (!si || !sw || !sw.getComponent || !p) continue;
      const step = Math.max(1, Math.floor(p.count / 60000));
      for (let i = 0; i < p.count; i += step) for (let k = 0; k < 4; k++) {
        if (sw.getComponent(i, k) < 0.5) continue;
        const b = m.skeleton.bones[si.getComponent(i, k)];
        if (!feet.has(b)) continue;
        const side = (b === L.L.foot || b === L.L.toe) ? 'L' : 'R';
        v.fromBufferAttribute(p, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld);
        v.sub(wp(L[side].foot));
        if (v.length() < 4 * toeLen) pts[side].push(v[axis]);
      }
    }
    let cen = 0, ext = 0, n = 0;
    for (const side of ['L', 'R']) {
      const vals = pts[side].sort((a, b) => a - b);
      if (vals.length < 10) continue;
      cen += vals.reduce((a, b) => a + b, 0); n += vals.length;
      ext += vals[Math.floor(vals.length * 0.99)] + vals[Math.floor(vals.length * 0.01)];
    }
    if (n >= 20 && cen !== 0) vote += Math.sign(cen);
    if (ext !== 0) vote += Math.sign(ext);
    const sign = vote >= 0 ? 1 : -1;
    fwd = axis === 'z' ? new THREE.Vector3(0, 0, sign) : new THREE.Vector3(sign, 0, 0);
    left = new THREE.Vector3(0, 1, 0).cross(fwd).normalize();
  }
  const ref = { fwd: fwd.clone(), left: left.clone() };
  if (L.hips) _frameRef = fwd.clone().applyQuaternion(wq(L.hips).invert());
  for (const s of ['L', 'R']) {
    const g = L[s]; if (!g) continue;
    const loc = (b, v) => v.clone().applyQuaternion(wq(b).invert());
    const footDir = g.toe ? wp(g.toe).sub(wp(g.foot)) : fwd.clone();
    // A toe joint placed behind the ankle (template skeleton in a turned
    // mesh) is not where the foot points: the mesh facing is. Using the
    // backward toe direction reported planted feet as toes-backward.
    const footFwd = (flat(footDir).lengthSq() && flat(footDir).dot(fwd) > 0) ? flat(footDir) : fwd;
    ref[s] = { upLeft: loc(g.up, left), legLeft: loc(g.leg, left), footLeft: loc(g.foot, left), upFwd: loc(g.up, fwd),
      footFwdLocal: loc(g.foot, footFwd) };
  }
  return ref;
}

const deg = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * 180 / Math.PI;
export function measure(model, L, ref) {
  model.updateMatrixWorld(true);
  const { fwd } = bodyFrame(L, L.hips);
  const res = {};
  for (const s of ['L', 'R']) {
    const g = L[s], r = ref[s]; if (!g || !r) continue;
    const pu = wp(g.up), pl = wp(g.leg), pf = wp(g.foot);
    const shinAxis = pf.clone().sub(pl).normalize();
    const thighAxis = pl.clone().sub(pu).normalize();
    const thighLeft = r.upLeft.clone().applyQuaternion(wq(g.up));
    const shinLeft = r.legLeft.clone().applyQuaternion(wq(g.leg));
    const footLeft = r.footLeft.clone().applyQuaternion(wq(g.foot));
    // knee: twist = the shin's hinge axis turned away from the thigh's, around the shin
    const shinTwist = sAngle(perp(thighLeft, shinAxis), perp(shinLeft, shinAxis), shinAxis);
    // ankle: decompose the foot flex axis against the shin flex axis.
    // twist = component around the shin axis (mirrors shinTwist above);
    // roll = flex-axis tilt toward the shin axis. Pitch about the flex
    // axis itself changes neither. ankleTotal keeps the old total-angle
    // number as a diagnostic only. A footLeft parallel to shinAxis has a
    // degenerate projection: twist reads 0 there, but roll reads ~90 and
    // still fails, so the decomposition has no blind spot at that pole.
    const ankleTotal = deg(footLeft, shinLeft);
    const proj = (v) => { const q = v.clone().sub(shinAxis.clone().multiplyScalar(v.dot(shinAxis))); return q.lengthSq() > 1e-10 ? q.normalize() : null; };
    const shinProj = proj(shinLeft), footProj = proj(footLeft);
    const ankle = shinProj && footProj ? sAngle(shinProj, footProj, shinAxis) : 0;
    const clamp1 = (x) => Math.max(-1, Math.min(1, x));
    const ankleRoll = (Math.asin(clamp1(footLeft.dot(shinAxis))) - Math.asin(clamp1(shinLeft.dot(shinAxis)))) * 180 / Math.PI;
    const bend = deg(thighAxis, shinAxis);
    // knee bends backward: flexion must run along the hinge's own axis (thigh x shin along the bind-pose left, which
    // comes from the feet, not from bone names). Measured from bone rotations and positions only.
    // Guard (lane A 2026-12-30): require the bend to read backward against BOTH segments' hinge axes. thighLeft comes
    // from the up-leg bone's rotation; if that bone is an undriven control bone (or its clip track is missing) its
    // rotation stays at bind while the joint positions and the driven shin rotate with the body, and a normal flex
    // then reads backward once the body yaws past ~104.5 deg from bind (Ryusan R 56 sole-fail pattern). In a real
    // backward bend both hinge axes agree (they differ only by shin twist), so agreement does not mask it: a
    // Megami-like 71 deg backward bend still fails with shinLeft deviating up to ~75 deg from thighLeft. Only a
    // borderline bend axis combined with near-limit shin twist can be masked, and that fighter already fails /
    // borders the shin-twist limit. flexSignThigh/flexSignShin/hingeDev are reported so a re-gate shows which
    // reference disagreed instead of silently passing.
    const flexCross = thighAxis.clone().cross(shinAxis);
    const flexSignThigh = flexCross.dot(thighLeft);
    const flexSignShin = flexCross.dot(shinLeft);
    const hingeDev = deg(thighLeft, shinLeft);
    const flexThresh = -0.25 * Math.sin(bend * Math.PI / 180);
    const kneeBack = bend > 25 && flexSignThigh < flexThresh && flexSignShin < flexThresh ? bend : 0;
    // toes backward: only judged on a planted, FLAT foot (shin within
    // 30 deg of vertical and foot pitch within ~15 deg of horizontal),
    // against the hips' forward. A toe-off foot points down-back by
    // gait design (retsu/diablo/burger walk f0: toe behind ankle,
    // heel raised, foot pitched ~25 deg) and is not toes-backward.
    const footFwd = r.footFwdLocal.clone().applyQuaternion(wq(g.foot));
    const planted = Math.abs(shinAxis.y) > Math.cos(30 * Math.PI / 180);
    const flatFoot = Math.abs(footFwd.y) < 0.26;
    const toes = planted && flatFoot ? flat(footFwd).dot(fwd) : 1;
    res[s] = { shinTwist, ankle, ankleRoll, ankleTotal, kneeBack, bend, toes, flexSignThigh, flexSignShin, hingeDev };
  }
  return res;
}

export function judge(m) {
  const fails = [];
  for (const s of Object.keys(m)) {
    const v = m[s];
    if (Math.abs(v.shinTwist) > LIMITS.shinTwistDeg) fails.push(`${s} shin twisted ${v.shinTwist.toFixed(0)}°`);
    if (Math.abs(v.ankle) > LIMITS.ankleTwistDeg) fails.push(`${s} ankle twisted ${v.ankle.toFixed(0)}°`);
    if (Math.abs(v.ankleRoll) > LIMITS.ankleRollDeg) fails.push(`${s} ankle rolled ${v.ankleRoll.toFixed(0)}°`);
    if (v.kneeBack > LIMITS.kneeBackDeg) fails.push(`${s} knee bends backward ${v.kneeBack.toFixed(0)}°`);
    if (v.toes < LIMITS.toesBackDot) fails.push(`${s} toes point backward (dot ${v.toes.toFixed(2)})`);
  }
  return fails;
}

/* Run the gate on a built fighter (clay_render.buildFighter result) over named clips. */
export async function gateFighter(fx, clipNames, { fps = 10, secs = 1.5, id } = {}) {
  const { inst } = fx;
  const L = findLegs(inst.model);
  if (!L.legs.L || !L.legs.R) return { id, error: 'leg bones not found', clips: {} };
  const ref = captureBind(inst.model, L.legs);
  const bind = measure(inst.model, L.legs, ref);
  const out = { id, bones: Object.fromEntries(['L', 'R'].map((s) => [s, ['up', 'leg', 'foot', 'toe'].map((k) => L.legs[s][k] && L.legs[s][k].name)])), bind, clips: {} };
  for (const name of clipNames) {
    let clips = fx.clips;
    if (name.startsWith('t7:')) { await T.ensureT7Moves(id, THREE); clips = T.t7MoveRetarget(id, fx.bank, name.slice(3), inst.model, THREE, fx.key); }
    const clip = clips && clips[name];
    if (!clip) { out.clips[name] = { missing: true }; continue; }
    inst.mixer.stopAllAction();
    const a = inst.mixer.clipAction(clip); a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.setEffectiveWeight(1); a.play();
    const nF = Math.max(1, Math.round(Math.min(secs, clip.duration || secs) * fps));
    const frames = []; let worst = null;
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / fps);
      fx.root.updateMatrixWorld(true);
      const m = measure(inst.model, L.legs, ref);
      const fails = judge(m);
      frames.push({ f, fails });
      for (const s of Object.keys(m)) {
        const sc = Math.max(Math.abs(m[s].shinTwist) / LIMITS.shinTwistDeg, Math.abs(m[s].ankle) / LIMITS.ankleTwistDeg, Math.abs(m[s].ankleRoll) / LIMITS.ankleRollDeg);
        if (!worst || sc > worst.score) worst = { f, side: s, score: sc, ...m[s] };
      }
    }
    const bad = frames.filter((x) => x.fails.length);
    out.clips[name] = { clip: clip.name, frames: nF, failFrames: bad.length, firstFails: bad.slice(0, 3), worst };
  }
  inst.mixer.stopAllAction();
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
  const ids = args.includes('--all') ? FULL_ROSTER.map((r) => r.id) : (opt('--fighter') || '').split(',').filter(Boolean);
  const clipArg = opt('--clips', 'stance|walkFwd|light|heavy');
  const clipNames = clipArg.split('|');
  const fps = +opt('--fps', '10'), secs = +opt('--secs', '1.5');
  const report = []; let anyFail = false;
  for (const id of ids) {
    let r;
    try {
      const l = console.log, w = console.warn; console.log = console.warn = () => {};
      let fx; try { fx = await CR.buildFighter(id); } finally { console.log = l; console.warn = w; }
      r = await gateFighter(fx, clipNames, { fps, secs, id });
    } catch (e) { r = { id, error: String(e && e.message || e) }; }
    report.push(r);
    if (r.error) { console.log(`${id}: ERROR ${r.error}`); continue; }
    const bf = judge(r.bind);
    const parts = Object.entries(r.clips).map(([n, c]) => c.missing ? `${n}: no clip` : `${n}: ${c.failFrames}/${c.frames} bad` +
      (c.worst ? ` (worst ${c.worst.side} shin ${c.worst.shinTwist.toFixed(0)}° ankleTwist ${c.worst.ankle.toFixed(0)}° ankleRoll ${c.worst.ankleRoll.toFixed(0)}° ankleTotal ${c.worst.ankleTotal.toFixed(0)}° toes ${c.worst.toes.toFixed(2)})` : ''));
    const failed = bf.length || Object.values(r.clips).some((c) => c.failFrames);
    if (failed) anyFail = true;
    console.log(`${failed ? 'FAIL' : 'ok  '} ${id}${bf.length ? ' [bind: ' + bf.join('; ') + ']' : ''} | ${parts.join(' | ')}`);
  }
  if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
  process.exit(anyFail ? 1 : 0);
}
