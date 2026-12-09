// Full-body T7 pair pose solve (2026-12-09, game/js/t7-fbik.js): UE5 IK Retargeter global chain mapping + Full Body
// IK sweep. A mock rig with NON-King proportions (Pantera-like lengths, scaled parent) is solved onto real King T7
// throw frames; every mapped joint must land within 3 cm of its per-rig target. Node only.
// Run: node --test test/t7-fbik.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KD = join(ROOT, 'game/assets/anim/t7/king');
const M = await import(join(ROOT, 'game/js/t7-fbik.js'));
const skel = JSON.parse(readFileSync(join(KD, 'skeleton.json'), 'utf8'));
const clip = (k) => JSON.parse(readFileSync(join(KD, 'throws', k + '.json'), 'utf8'));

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
const pf = { Zw: { x: 1, z: 0 }, Xw: { x: 0, z: -1 } };

test('FK: hips = root_t; bone lengths = skeleton rest lengths', () => {
  const A = clip('rotsm_574'), p = M.t7FkPose(skel, A, 30);
  assert.deepEqual(p.Hips, A.root_t[30]);
  const rest = Object.fromEntries(skel.joints.map((j) => [j.name, j.rest]));
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  assert.ok(Math.abs(d(p.LeftArm, p.LeftForeArm) - d(rest.LeftArm, rest.LeftForeArm)) < 1e-9);
});

test('pair world: scene scale s scales offsets about the anchor', () => {
  const A = clip('rotsm_598'), B2 = clip('rotsm_599'), o = B2.root_t[0], anc = { x: 1, z: 2 };
  const w1 = M.t7PairWorldJoints(skel, A, 0, pf, anc, o, 1), w2 = M.t7PairWorldJoints(skel, A, 0, pf, anc, o, 0.8);
  for (const k of ['Hips', 'Head', 'LeftHand']) {
    assert.ok(Math.abs((w2[k][0] - anc.x) - 0.8 * (w1[k][0] - anc.x)) < 1e-9);
    assert.ok(Math.abs(w2[k][1] - 0.8 * w1[k][1]) < 1e-9);
  }
});

for (const [mk, rk] of [['rotsm_574', 'rotsm_575'], ['rotsm_578', 'rotsm_579'], ['rotsm_598', 'rotsm_599']]) {
  test('solve ' + mk + '/' + rk + ': every joint of both rigs <= 3 cm from its per-rig target, every 10th frame', () => {
    const A = clip(mk), Bc = clip(rk), o = Bc.root_t[0], anc = { x: 0.4, z: -0.3 }, n = Math.min(A.root_t.length, Bc.root_t.length);
    let worst = 0;
    for (let f = 0; f < n; f += 10) {
      for (const rec of [A, Bc]) {
        const bones = rig(0.9), w = M.t7PairWorldJoints(skel, rec, f, pf, anc, o, 0.85);
        const r = M.solveT7FullBody(bones, w);
        assert.ok(r && r.targets.Head && r.targets.LeftFoot);
        worst = Math.max(worst, r.max);
        // solved twice = same pose (absolute targets, no accumulation)
        const r2 = M.solveT7FullBody(bones, w); assert.ok(r2.max <= r.max + 1e-6);
      }
    }
    assert.ok(worst <= 0.03, 'worst joint error ' + worst);
  });
}

test('targets keep the rig bone lengths and the T7 directions', () => {
  const A = clip('rotsm_598'), bones = rig(1), w = M.t7PairWorldJoints(skel, A, 120, pf, { x: 0, z: 0 }, A.root_t[0], 1);
  const T = M.t7RigTargets(bones, w, w.Hips);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  assert.ok(Math.abs(d(T.LeftArm, T.LeftForeArm) - 0.36) < 1e-6);
  const u = (a, b) => { const l = d(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; };
  const a = u(T.LeftArm, T.LeftForeArm), b = u(w.LeftArm, w.LeftForeArm);
  assert.ok(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 1 - 1e-9);
});
