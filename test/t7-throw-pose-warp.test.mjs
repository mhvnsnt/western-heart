// Pantera T7 throw pose fix (2026-12-04): paired-animation warp helpers + the T7 contact table.
// UE5 Contextual Animation / Motion Warping method: receiver lift follows the thrower's scale while the T7 receiver's
// hips are above standing height; thrower hands get a two-bone IK pull toward the receiver's T7-relative grab joint,
// capped at 0.15 m, on T7 contact frames only. Node only. Run: node --test test/t7-throw-pose-warp.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const THROWS = join(ROOT, 'game/assets/anim/t7/king/throws');
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));
const contacts = JSON.parse(readFileSync(join(THROWS, 'contacts.json'), 'utf8'));
const pairs = JSON.parse(readFileSync(join(THROWS, 'pairs.json'), 'utf8'));

test('lift weight: 0 grounded, smoothstep to 1 over 0.15 m of T7 lift', () => {
  assert.equal(M.t7LiftWeight(1.0, 1.09), 0);
  assert.equal(M.t7LiftWeight(1.09, 1.09), 0);
  assert.ok(M.t7LiftWeight(1.0910, 1.09) < 1e-3); // no pop
  assert.ok(Math.abs(M.t7LiftWeight(1.09 + 0.075, 1.09) - 0.5) < 1e-9);
  assert.equal(M.t7LiftWeight(1.5, 1.09), 1);
});

test('lift warp: w x (target - current), 0 when grounded or inputs bad', () => {
  assert.equal(M.t7LiftWarp(1.18, 1.49, 0), 0);
  assert.ok(Math.abs(M.t7LiftWarp(1.18, 1.49, 1) - 0.31) < 1e-9);
  assert.ok(Math.abs(M.t7LiftWarp(1.18, 1.48, 0.5) - 0.15) < 1e-9);
  assert.equal(M.t7LiftWarp(NaN, 1.4, 1), 0);
});

test('hand IK correction is capped at 0.15 m', () => {
  assert.equal(M.T7_HAND_IK_MAX_M, 0.15);
  const v = M.t7ClampVec({ x: 0.3, y: 0.4, z: 0 });
  assert.ok(Math.abs(Math.hypot(v.x, v.y, v.z) - 0.15) < 1e-9);
  const s = M.t7ClampVec({ x: 0.05, y: 0, z: 0 });
  assert.equal(s.x, 0.05);
});

test('contact table: format, covers 1+3 / 2+4 / Giant Swing pairs, gaps under contact_max', () => {
  assert.equal(contacts.format, 'wh-t7-throw-contacts-1');
  for (const k of ['rotsm_574|rotsm_575', 'rotsm_578|rotsm_579', 'rotsm_598|rotsm_599']) {
    const p = contacts.pairs[k];
    assert.ok(p, k);
    for (const h of ['LeftHand', 'RightHand']) {
      assert.ok(p[h].length > 10, `${k} ${h} has contact frames`);
      for (const r of p[h]) { assert.equal(r.length, 6); assert.ok(r[5] < contacts.contact_max_m); assert.ok(Math.abs(Math.hypot(r[2], r[3], r[4]) - r[5]) < 2e-3); }
    }
  }
});

test('contact lookup: weight 1 inside 0.22 m, fades to 0 at contact_max, null off-contact', () => {
  M.setT7ThrowContacts(contacts);
  const rows = contacts.pairs['rotsm_578|rotsm_579'].LeftHand;
  const near = rows.find((r) => r[5] <= 0.22);
  const c = M.t7ThrowContact('rotsm_578', 'rotsm_579', 'LeftHand', near[0]);
  assert.equal(c.w, 1); assert.equal(c.joint, near[1]);
  const far = rows.find((r) => r[5] > 0.25);
  if (far) { const c2 = M.t7ThrowContact('rotsm_578', 'rotsm_579', 'LeftHand', far[0]); assert.ok(c2.w < 1 && c2.w >= 0); }
  assert.equal(M.t7ThrowContact('rotsm_578', 'rotsm_579', 'LeftHand', 99999), null);
  assert.equal(M.t7ThrowContact('nope', 'nope', 'LeftHand', 1), null);
  M.setT7ThrowContacts(null);
});

test('every contact pair is a real motion|receiver pair of pairs.json', () => {
  const keys = new Set();
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') {
    if (o.motion && o.receiver && o.motion.key && o.receiver.key) keys.add(o.motion.key + '|' + o.receiver.key);
    Object.values(o).forEach(walk); } };
  walk(pairs);
  for (const k of Object.keys(contacts.pairs)) assert.ok(keys.has(k), k);
});
