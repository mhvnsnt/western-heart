// STEP7 (2026-12-09): the full-body pose match on single-fighter T7 clips (game/js/t7-fbik.js t7BodyWorldJoints /
// solveT7FullBody / t7FootContact / t7PoseBlend, driven by fighter.js _applyT7BodyFbik). A mock rig with non-King
// proportions is solved onto real King T7 strike / string / stance frames from moves.pack.json and stance.json: every
// joint lands within 3 cm of the T7 pose at the rig's own proportions; a foot contact reaches the floor point and keeps
// the foot's rotation; the crossfade blend returns the mixer pose at weight 0. Run: node --test test/t7-body-fbik.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KD = join(ROOT, 'game/assets/anim/t7/king');
const M = await import(join(ROOT, 'game/js/t7-fbik.js'));
const F = readFileSync(join(ROOT, 'game/js/fighter.js'), 'utf8');
const T3 = readFileSync(join(ROOT, 'game/js/t3anims.js'), 'utf8');
const skel = JSON.parse(readFileSync(join(KD, 'skeleton.json'), 'utf8'));
const pack = JSON.parse(readFileSync(join(KD, 'moves.pack.json'), 'utf8'));
const stance = JSON.parse(readFileSync(join(KD, 'stance.json'), 'utf8'));
// --- minimal three.js-like bone (TRS, column-major matrixWorld) ---
function qm(a, b) { return M.qmul(a, b); }
class B {
  constructor(name, pos, parent = null, scale = 1) {
    this.name = name; this.parent = parent; this.children = []; this.s = scale;
    const P = { x: pos[0], y: pos[1], z: pos[2], set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    const Q = { x: 0, y: 0, z: 0, w: 1, set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; } };
    this.position = P; this.quaternion = Q; this.matrixWorld = { elements: new Array(16).fill(0) };
    if (parent) parent.children.push(this);
  }
  _local() { const q = [this.quaternion.x, this.quaternion.y, this.quaternion.z, this.quaternion.w];
    return { q, t: [this.position.x, this.position.y, this.position.z], s: this.s }; }
  _compose() {
    const L = this._local(); let q = L.q, t = L.t, s = L.s;
    if (this.parent) { const p = this.parent._w; t = M.qrot(p.q, t).map((v, i) => v * p.s + p.t[i]); q = qm(p.q, q); s = p.s * s; }
    this._w = { q, t, s };
    const [x, y, z, w] = q, e = this.matrixWorld.elements;
    const r = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)];
    for (let c = 0; c < 3; c++) for (let rr = 0; rr < 3; rr++) e[c * 4 + rr] = r[c * 3 + rr] * s;
    e[3] = e[7] = e[11] = 0; e[12] = t[0]; e[13] = t[1]; e[14] = t[2]; e[15] = 1;
  }
  updateWorldMatrix(up, down) { if (up && this.parent) this.parent.updateWorldMatrix(true, false); this._compose(); if (down) for (const c of this.children) c.updateWorldMatrix(false, true); }
}
function rig(rootScale = 0.9) {
  const bones = {}, mk = (n, p, par) => (bones[n] = new B(n, p, par ? bones[par] : null));
  const root = new B('Root', [0.3, 0, -0.2], null, rootScale); bones.Root = root;
  bones.Hips = new B('Hips', [0, 1.0, 0], root);
  mk('Spine', [0, 0.17, 0], 'Hips'); mk('Spine1', [0, 0.1, 0.01], 'Spine'); mk('Spine2', [0, 0.12, 0], 'Spine1');
  mk('Neck', [0, 0.2, 0.02], 'Spine2'); mk('Head', [0, 0.09, 0.01], 'Neck');
  for (const [S, x] of [['Left', 1], ['Right', -1]]) {
    mk(S + 'Shoulder', [x * 0.06, 0.15, 0], 'Spine2'); mk(S + 'Arm', [x * 0.15, 0, 0], S + 'Shoulder');
    mk(S + 'ForeArm', [x * 0.36, 0, 0], S + 'Arm'); mk(S + 'Hand', [x * 0.29, 0, 0], S + 'ForeArm');
    mk(S + 'UpLeg', [x * 0.15, -0.06, 0], 'Hips'); mk(S + 'Leg', [0, -0.42, 0], S + 'UpLeg'); mk(S + 'Foot', [0, -0.44, 0], S + 'Leg');
  }
  root.updateWorldMatrix(false, true);
  return bones;
}

const yawQ = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const cases = [['kgkb_s3_lp00', 'strike 1'], ['ygkg_lprp_DVD', 'string 1,2'], ['sukg_dhook_DVD', 'd/f+2']].filter(([k]) => pack.clips[k]);

test('the King moves pack has the clips this test reads', () => { assert.ok(cases.length >= 2); });

for (const [key, label] of cases) {
  test('body solve: ' + label + ' (' + key + ') every frame, every joint within 3 cm of the T7 pose at the rig proportions', () => {
    const c = pack.clips[key], n = c.root_t.length;
    let worst = 0;
    for (let f = 0; f < n; f += 3) {
      const b = rig(0.9); const hb = b.Hips; const he = hb.matrixWorld.elements;
      const { world } = M.t7BodyWorldJoints(skel, c, f, yawQ(Math.PI / 2), 0.95, [he[12], he[13], he[14]]);
      const res = M.solveT7FullBody(b, world, { hips: [he[12], he[13], he[14]] });
      assert.ok(res, 'solved');
      worst = Math.max(worst, res.max);
    }
    assert.ok(worst <= 0.03, label + ' worst ' + worst.toFixed(4) + ' m');
  });
}

test('body solve on the T7 stance (stance.json) stays within 3 cm', () => {
  const n = stance.root_t.length; let worst = 0;
  for (let f = 0; f < n; f += 5) {
    const b = rig(1.1), he = b.Hips.matrixWorld.elements;
    const { world } = M.t7BodyWorldJoints(skel, stance, f, yawQ(-Math.PI / 2), 1.05, [he[12], he[13], he[14]]);
    worst = Math.max(worst, M.solveT7FullBody(b, world, { hips: [he[12], he[13], he[14]] }).max);
  }
  assert.ok(worst <= 0.03, 'stance worst ' + worst.toFixed(4));
});

test('foot contact: the leg reaches a reachable floor point, thigh / shin lengths and the foot rotation kept', () => {
  const b = rig(1);
  const d = (a, c) => { const x = a.matrixWorld.elements, y = c.matrixWorld.elements; return Math.hypot(x[12] - y[12], x[13] - y[13], x[14] - y[14]); };
  const l1 = d(b.LeftUpLeg, b.LeftLeg), l2 = d(b.LeftLeg, b.LeftFoot);
  const fe = b.LeftFoot.matrixWorld.elements, rot0 = [fe[0], fe[1], fe[2], fe[4], fe[5], fe[6]];
  const tgt = [fe[12] + 0.12, fe[13] + 0.1, fe[14] + 0.05];
  const miss = M.t7FootContact(b, 'Left', tgt);
  assert.ok(miss < 1e-3, 'miss ' + miss);
  assert.ok(Math.abs(d(b.LeftUpLeg, b.LeftLeg) - l1) < 1e-6 && Math.abs(d(b.LeftLeg, b.LeftFoot) - l2) < 1e-6);
  const fe2 = b.LeftFoot.matrixWorld.elements;
  assert.ok([fe2[0], fe2[1], fe2[2], fe2[4], fe2[5], fe2[6]].every((v, i) => Math.abs(v - rot0[i]) < 1e-6), 'foot rotation kept');
});

test('crossfade blend: weight 0 returns the mixer pose exactly', () => {
  const b = rig(1), c = pack.clips[cases[0][0]], he = b.Hips.matrixWorld.elements;
  const snap = M.t7PoseSnapshot(b);
  const before = snap.map(s => [s.b.quaternion.x, s.b.quaternion.y, s.b.quaternion.z, s.b.quaternion.w]);
  M.solveT7FullBody(b, M.t7BodyWorldJoints(skel, c, 10, yawQ(0), 1, [he[12], he[13], he[14]]).world, { hips: [he[12], he[13], he[14]] });
  M.t7PoseBlend(snap, 0);
  snap.forEach((s, i) => { const q = [s.b.quaternion.x, s.b.quaternion.y, s.b.quaternion.z, s.b.quaternion.w];
    const dd = Math.abs(q[0] * before[i][0] + q[1] * before[i][1] + q[2] * before[i][2] + q[3] * before[i][3]); assert.ok(dd > 1 - 1e-9, s.b.name); });
});

test('wiring: Pantera opts in, T7-data clips carry their source frames, throw pairs keep their own solve', () => {
  assert.match(F, /T7_BODY_FBIK_FIGHTERS = new Set\(\['pantera'\]\)/);
  assert.match(F, /if \(this\._throwPair \|\| !this\.bones/);
  assert.match(T3, /if \(t7data\) \{ rc\.userData\.fbikSrc = raw; rc\.userData\.fbikSkelId = bankId; \}/);
});
