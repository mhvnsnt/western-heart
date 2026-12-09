// Pantera T7 throw pairs: standalone wh-anim/1 clips + pairs.json table + resolver.
// (Lane 3 2026-11-20; rewritten 2026-12-04 for the role fix: attacker = attempt then *_n, opponent = *_y.)
// Node only: no browser, no THREE. Run: node --test test/t7-throw-clips.test.mjs
// Proves the table (tools/anim/t7_throw_pairs_export.py, from King's motbin reaction lists) ties every clip to
// a file whose bytes/frames/sha256 match, the roles are the motbin's (attacker *_n, receiver *_y, escaper Esc_*_n),
// the T7 damage / escape data come through, and the side-throw mapping follows the clips' own pair frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KING = join(ROOT, 'game/assets/anim/t7/king');
const THROWS = join(KING, 'throws');
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const manifest = readJson(join(THROWS, 'index.json'));
const skel = readJson(join(KING, 'skeleton.json'));

// ---- FK (same math as tools/anim/t3_bank_facing.py + Lane M probe) ----
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qrot = (q, v) => { const [x, y, z, w] = q; const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const deg = (r) => r * 180 / Math.PI;
const P = {}, par = {}, order = skel.joints.map((j) => j.name);
for (const j of skel.joints) { P[j.name] = j.rest; par[j.name] = j.parent; }
function fkShape(rec) {
  let maxPitch = 0, maxPitchF = -1, maxChestUp = 0, maxChestUpF = -1;
  const n = rec.root_t.length;
  for (let f = 0; f < n; f++) {
    const G = {}, X = {};
    for (const j of order) {
      const arr = rec.rot_xyzw[j];
      const q = arr && arr.length ? arr[Math.min(f, arr.length - 1)] : [0, 0, 0, 1];
      const p = par[j];
      if (p && G[p]) { G[j] = qmul(G[p], q); const o = qrot(G[p], [P[j][0] - P[p][0], P[j][1] - P[p][1], P[j][2] - P[p][2]]); X[j] = [X[p][0] + o[0], X[p][1] + o[1], X[p][2] + o[2]]; }
      else { G[j] = q; X[j] = P[j].slice(); }
    }
    const torso = norm(sub(X.Head, X.Hips));
    const pitch = deg(Math.acos(Math.max(-1, Math.min(1, torso[1]))));
    if (pitch > maxPitch) { maxPitch = pitch; maxPitchF = f; }
    const cu = deg(Math.acos(Math.max(-1, Math.min(1, qrot(G.Chest, [0, 1, 0])[1]))));
    if (cu > maxChestUp) { maxChestUp = cu; maxChestUpF = f; }
  }
  const ys = rec.root_t.map((t) => t[1]);
  return { n, maxPitch, maxPitchF, maxChestUp, maxChestUpF, rootYmin: Math.min(...ys), rootYmax: Math.max(...ys) };
}


const T = readJson(join(THROWS, 'pairs.json'));
M.setT7ThrowTable(T);
const front = (inp, ctx = {}) => M.resolveT7Throw(inp, 'front', ctx);

test('table: format + provenance, every clip file matches bytes/frames/sha256 and validates', () => {
  assert.equal(T.format, 'wh-t7-throw-pairs/1');
  assert.equal(T.fighter, 'pantera');
  assert.equal(T.fps, 60);
  assert.equal(T.graph_sha256, sha256(readFileSync(join(KING, 'graph.json'))));
  assert.equal(T.reactions_sha256, sha256(readFileSync(join(KING, 'graph.reactions.json'))));
  const keys = new Set();
  for (const list of Object.values(T.inputs)) for (const e of list) for (const k of M.t7ThrowEntryKeys(e)) keys.add(k);
  for (const k of M.t7ChainKeys(T)) keys.add(k); // chain-throw link clips (pairs.json 'chains')
  assert.deepEqual([...keys].sort(), Object.keys(T.clips).sort());
  for (const k of keys) {
    const buf = readFileSync(join(THROWS, `${k}.json`));
    const rec = JSON.parse(buf.toString('utf8'));
    const v = M.validateT7ThrowClip(k, rec);
    assert.ok(v.ok, `${k}: ${v.errors.join('; ')}`);
    assert.equal(sha256(buf), T.clips[k].sha256, `${k}: sha256`);
    assert.equal(buf.length, T.clips[k].bytes, `${k}: bytes`);
    assert.equal(rec.root_t.length, T.clips[k].frames, `${k}: frames`);
  }
});

test('roles: attacker plays the attempt then the *_n motion, the opponent the *_y receiver (motbin ReactionList)', () => {
  const a = front('1+3');
  assert.equal(a.attempt.name, 'ThrmvLB2_00'); assert.equal(a.attempt.key, 'common_709');
  assert.equal(a.sit.motion.name, 'Kg_FLnage00_n'); assert.equal(a.sit.motion.key, 'rotsm_574');
  assert.equal(a.sit.receiver.name, 'Kg_FLnage00_y'); assert.equal(a.sit.receiver.key, 'rotsm_575');
  const b = front('2+4');
  assert.equal(b.attempt.name, 'ThrmvRB2_00'); assert.equal(b.attempt.key, 'rotsm_534');
  assert.equal(b.sit.motion.name, 'Kg_FRnage00_n'); assert.equal(b.sit.receiver.name, 'Kg_FRnage00_y');
  const g = front('f,n,b,d/b,d,f+1');
  assert.equal(g.attempt.name, 'Thrmv_B0_00');
  assert.equal(g.sit.motion.name, 'Kg_gsw_00n'); assert.equal(g.sit.receiver.name, 'Kg_gsw_00y');
  for (const list of Object.values(T.inputs)) for (const e of list) for (const s of Object.values(e.situations)) {
    assert.match(s.motion.name, /n\d?$/, `${s.motion.name} is not a thrower (_n) motion`);
    assert.match(s.receiver.name, /y\d?$/, `${s.receiver.name} is not a receiver (_y) motion`);
    // escapers: Esc_* pairs, the shared command-throw escape nuke30/nuke36 and the side escapes SideEscL/R (receiver
    // cancels gated on 131/132/133; Kg_CREsc = King's crouch-throw escape, 2026-12-09); the escaper is always the _n half, the thrower the _y half (ReactionList partner)
    for (const x of s.escapes) { assert.match(x.escaper.name, /^(Esc_|SideEsc|nuke\d|Kg_CREsc).*n$/); assert.match(x.thrower.name, /^(Esc_|SideEsc|nuke\d|Kg_CREsc).*y$/); }
  }
});

test('T7 damage and escapes: 1+3/2+4 35 and breakable by 1 or 2 in f1-15; Giant Swing 65 breakable by 1 only', () => {
  for (const inp of ['1+3', '2+4']) {
    const r = front(inp);
    assert.equal(r.sit.damage.total, 35);
    assert.deepEqual(M.t7ThrowBreaks(r.sit).map((b) => [b.input, b.windowSec]), [['1', [0, 0.25]], ['2', [0, 0.25]]]);
  }
  const ev = M.t7ThrowDamageEvents(front('1+3').sit);
  assert.equal(ev.length, 1); assert.equal(ev[0].amount, 35); assert.equal(ev[0].tSec, 61 / 60);
  const g = front('f,n,b,d/b,d,f+1');
  assert.equal(g.sit.damage.total, 65);
  assert.deepEqual(M.t7ThrowBreaks(g.sit).map((b) => b.input), ['1']);
  assert.deepEqual(M.t7ThrowDamageEvents(g.sit).map((e) => e.amount), [45, 20]);
});

test('entry selection: requirements gate (back-turned 1+3, b,n,f+1+2 needs a back-turned opponent)', () => {
  assert.equal(M.t7ThrowEntry(null, '1+3', {}).attempt.name, 'ThrmvLB2_00');
  assert.equal(M.t7ThrowEntry(null, '1+3', { selfBackturned: true }).attempt.name, 'ThrmvBB2_L0');
  assert.equal(M.t7ThrowEntry(null, 'b,n,f+1+2', {}), null);
  assert.equal(M.t7ThrowEntry(null, 'b,n,f+1+2', { opponentBackturned: true }).attempt.name, 'Thrmv_B0_01');
  assert.equal(M.t7ThrowEntry(null, 'df+2+3', {}).attempt.name, M.t7ThrowEntry(null, 'd/f+2+3', {}).attempt.name);
  assert.equal(M.t7ThrowEntry(null, '1+2', {}), null);
  assert.equal(M.t7ThrowEntry(null, '', {}), null);
  assert.equal(M.resolveT7Throw('1+3', 'sideways'), null);
  for (const sit of M.T7_THROW_SITUATIONS) assert.ok(M.resolveT7Throw('1+3', sit), `1+3/${sit}`);
});

test('situation: attacker position relative to the receiver facing (left = receiver left, three.js frame)', () => {
  const o = { x: 0, z: 0 }, f = { x: 1, z: 0 }; // receiver faces +x; its left (fz, -fx) = (0, -1)
  assert.equal(M.t7ThrowSituation(o, f, { x: 1, z: 0 }), 'front');
  assert.equal(M.t7ThrowSituation(o, f, { x: -1, z: 0 }), 'back');
  assert.equal(M.t7ThrowSituation(o, f, { x: 0, z: -1 }), 'left');
  assert.equal(M.t7ThrowSituation(o, f, { x: 0, z: 1 }), 'right');
});

test('pair frame (from the clips): front thrower starts ahead-negative on the forward axis; left thrower on -lateral', () => {
  const r13 = readJson(join(THROWS, 'rotsm_574.json')), y13 = readJson(join(THROWS, 'rotsm_575.json'));
  assert.ok(r13.root_t[0][0] - y13.root_t[0][0] < -0.9, 'front thrower is not in front of the receiver');
  const rl = readJson(join(THROWS, 'rotsm_588.json')), yl = readJson(join(THROWS, 'rotsm_589.json'));
  assert.ok(rl.root_t[0][2] - yl.root_t[0][2] < -0.5, 'left thrower is not on the receiver left (-lateral)');
  // World: a receiver facing +x has its left at -z; t7PairPos puts the left thrower there.
  const pf = M.t7PairFrame({ x: 1, z: 0 });
  const p = M.t7PairPos({ x: 0, z: 0 }, pf, rl, 0, yl.root_t[0]);
  assert.ok(p.z < -0.5, `left thrower world z ${p.z}`);
  const q = M.t7PairPos({ x: 0, z: 0 }, pf, r13, 0, y13.root_t[0]);
  assert.ok(q.x > 0.9, `front thrower world x ${q.x} (must stand in front of a +x-facing receiver)`);
});

test('shape (FK): attempt clips stay on their feet; front receivers go over', () => {
  for (const k of ['common_709', 'rotsm_534']) {
    const s = fkShape(readJson(join(THROWS, `${k}.json`)));
    assert.equal(s.n, 40); assert.ok(s.maxPitch < 45, `${k} pitch ${s.maxPitch}`);
  }
  for (const k of ['rotsm_575', 'rotsm_579']) {
    const s = fkShape(readJson(join(THROWS, `${k}.json`)));
    assert.ok(s.maxPitch > 90, `${k} receiver pitch max ${s.maxPitch.toFixed(1)} <= 90`);
  }
});

test('loader: stub fetch loads a clip; missing/invalid -> null', async () => {
  const stubFetch = async (path) => ({ ok: true, json: async () => readJson(join(ROOT, 'game', path)) });
  const rec = await M.loadT7ThrowClip('rotsm_575', stubFetch);
  assert.equal(rec.root_t.length, 130);
  assert.equal(M.getT7ThrowClipRecord('rotsm_575').root_t.length, 130);
  assert.equal(await M.loadT7ThrowClip('rotsm_99999', stubFetch), null);
  const badFetch = async () => ({ ok: true, json: async () => ({ format: 'nope' }) });
  assert.equal(await M.loadT7ThrowClip('rotsm_590', badFetch), null);
  const good = readJson(join(THROWS, 'rotsm_534.json'));
  const nan = JSON.parse(JSON.stringify(good)); nan.rot_xyzw.Hips[0] = [0, 0, 0, NaN];
  assert.ok(!M.validateT7ThrowClip('rotsm_534', nan).ok);
  assert.ok(!M.validateT7ThrowClip('rotsm_534', null).ok);
});

test('escape frame: fitted from the break positions, attacker stays put, escaper lands on its world side', () => {
  for (const [esc, atk] of [['rotsm_576', 'rotsm_577'], ['rotsm_600', 'rotsm_601'], ['rotsm_582', 'rotsm_583']]) {
    const e = readJson(join(THROWS, esc + '.json')), a = readJson(join(THROWS, atk + '.json'));
    for (const [wx, wz] of [[0.9, 0.05], [-0.7, 0.2], [0.1, -0.8]]) {
      const atkPos = { x: 1, z: 2 }, escPos = { x: 1 + wx, z: 2 + wz };
      const pf = M.t7EscapeFrame(e.root_t[0], a.root_t[0], atkPos, escPos);
      assert.ok(Math.abs(Math.hypot(pf.Zw.x, pf.Zw.z) - 1) < 1e-9);
      const pa = M.t7PairPos(atkPos, pf, a, 0, a.root_t[0]);
      assert.ok(Math.hypot(pa.x - atkPos.x, pa.z - atkPos.z) < 1e-9, 'attacker does not move at frame 0');
      const pe = M.t7PairPos(atkPos, pf, e, 0, a.root_t[0]);
      const dx = pe.x - atkPos.x, dz = pe.z - atkPos.z;
      // same direction as the world offset (no 180 flip)
      assert.ok((dx * wx + dz * wz) / (Math.hypot(dx, dz) * Math.hypot(wx, wz)) > 0.999, `${esc} direction`);
    }
  }
  const fb = { Zw: { x: 1, z: 0 }, Xw: { x: 0, z: -1 }, yaw: Math.PI / 2 };
  assert.equal(M.t7EscapeFrame([0, 0, 0], [0, 0, 0], { x: 0, z: 0 }, { x: 1, z: 0 }, fb), fb);
});
