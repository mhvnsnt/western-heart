// Pantera King T7 chain throws (grapples step 3, 2026-12-04): the Arm Breaker chain as shipped in
// game/assets/anim/t7/king/throws/pairs.json 'chains' (tools/anim/t7_graph_import.py --reactions chain links ->
// t7_throw_pairs_export.py --chain-roots Kg_com01_n) and the link matcher in game/js/t7-throw-clips.js.
// Values checked against geppopotamus King T7 Ver.5.01 (Arm Breaker 20, Triple Arm Breaker 30, Head Jammer 20,
// Struggle Combination 25, Chicken Wing Face Lock 20, Dragon Sleeper Finish 30, Rolling Death Cradle 70).
// Node only. Run: node --test test/t7-chain-throws.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = JSON.parse(readFileSync(join(ROOT, 'game/assets/anim/t7/king/throws/pairs.json'), 'utf8'));
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));
M.setT7ThrowTable(T);
const byName = {};
for (const c of Object.values(T.chains)) for (const l of c.links) byName[l.motion.name] = { from: c.from, ...l };

test('Arm Breaker starter: CD+1+4 (f,n,d,D/F+1+4) via Kg_shoryu01 -> Thrmv_B2_03, front Kg_com01_n 20, break 1', () => {
  const r = M.resolveT7Throw('f,n,d,D/F+1+4', 'front');
  assert.ok(r);
  assert.equal(r.attempt.name, 'Thrmv_B2_03');
  assert.equal(r.entry.via.from, 'Kg_shoryu01');
  assert.equal(r.sit.motion.name, 'Kg_com01_n');
  assert.equal(r.sit.damage.total, 20);
  assert.deepEqual(r.sit.escapes.map((e) => e.button), ['1']);
});

test('Arm Breaker chain links: inputs, windows and per-link T7 damage', () => {
  const want = {
    Kg_com02_n: ['Kg_com01_n', ['1+2', '1+2'], [1, 67], 67, 30, ['1']],
    Kg_com03_n: ['Kg_com01_n', ['1+2', '4', '2+4'], [1, 67], 67, 20, ['2']],
    Kg_com05_n: ['Kg_com01_n', ['2', '1', '1+2+3'], [1, 67], 67, 20, ['1+2']],
    Kg_com04_n: ['Kg_com03_n', ['4', '3', '4', '3+4', '1+2'], [1, 156], 156, 25, []],
    Kg_com06_n: ['Kg_com05_n', ['2', '1', '3', '1+2+4', '1+2+4'], [1, 138], 138, 30, ['1']],
    Kg_com07_n: ['Kg_com05_n', ['1+3', '3+4', '2+4', '1+2', '1+2+3'], [1, 138], 138, 26, ['2']],
  };
  for (const [name, [from, presses, win, cf, dmg, brk]] of Object.entries(want)) {
    const l = byName[name];
    assert.ok(l, name);
    assert.equal(l.from, from, name);
    assert.equal(l.kind, 'seq', name);
    assert.deepEqual(l.presses, presses, name);
    assert.deepEqual(l.cancel_window, win, name);
    assert.equal(l.cancel_frame, cf, name);
    assert.equal(l.damage.total, dmg, name);
    assert.deepEqual(l.escapes.map((e) => e.button), brk, name);
  }
  // Rolling Death Cradle part 2 is the end transition of part 1: 26 + 44 = 70
  const rdc2 = byName.Kg_com08_n;
  assert.equal(rdc2.from, 'Kg_com07_n'); assert.equal(rdc2.kind, 'end'); assert.deepEqual(rdc2.presses, []);
  assert.equal(byName.Kg_com07_n.damage.total + rdc2.damage.total, 70);
});

test('no hit-condition fallback on any chain link (damage comes only from 0x821c / 0x821d events)', () => {
  for (const c of Object.values(T.chains)) for (const l of c.links)
    for (const e of l.damage.events) assert.ok(e.prop === '0x821c' || e.prop === '0x821d', `${l.motion.name} ${e.prop}`);
});

test('link matcher: correct presses inside the window fire; wrong, late or too slow do not', () => {
  const links = M.t7ChainLinks(byName.Kg_com02_n.motion.id ? T.inputs['f,n,d,D/F+1+4'][0].situations.front.motion.id : 0);
  assert.equal(links.length, 3);
  const P = (...xs) => xs.map(([input, f]) => ({ input, f }));
  assert.equal(M.t7ChainPressMatch(links, P(['1+2', 20], ['1+2', 24])).motion.name, 'Kg_com02_n');
  assert.equal(M.t7ChainPressMatch(links, P(['1+2', 20], ['4', 24], ['2+4', 28])).motion.name, 'Kg_com03_n');
  assert.equal(M.t7ChainPressMatch(links, P(['2', 20], ['1', 24], ['1+2+3', 28])).motion.name, 'Kg_com05_n');
  assert.equal(M.t7ChainPressMatch(links, P(['1+2', 20], ['2', 24])), null, 'wrong input');
  assert.equal(M.t7ChainPressMatch(links, P(['1+2', 66], ['1+2', 70])), null, 'late (past the f67 window end)');
  assert.equal(M.t7ChainPressMatch(links, P(['1+2', 1], ['1+2', 60])), null, 'slower than the 57-frame sequence window');
  assert.equal(M.t7ChainEndLink(links), null);
  assert.equal(M.t7ChainEndLink(M.t7ChainLinks(byName.Kg_com07_n.motion.id)).motion.name, 'Kg_com08_n');
});

test('every chain clip is in the table clips list (preloaded)', () => {
  for (const k of M.t7ChainKeys(T)) assert.ok(T.clips[k], k);
});
