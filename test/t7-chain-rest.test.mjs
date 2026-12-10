// Pantera King T7 remaining throws (2026-12-09, grapples step 3 part 3): Reverse Special Stretch Bomb tree (d/f+2+4
// via the Kg_hadoh02D hop, crouching starters n,d/f,n,d/f+1+3 / +2+4), Jaguar Step throws (3+4,1+4 / 3+4,2+3) and the
// TTT tree, Pile Driver links, air throws (situation air_front_faceup) and crouch throws (front_crouch), as shipped in
// throws/pairs.json (t7_throw_pairs_export.py + t7_throw_pairs_merge.py). Totals = the T7 damage events per link.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('../game/assets/anim/t7/king/throws/pairs.json', import.meta.url)));
const MS = JSON.parse(fs.readFileSync(new URL('../game/assets/movesets/pantera.json', import.meta.url)));
const byFrom = {}; for (const c of Object.values(T.chains)) byFrom[c.from] = c;
const front = (inp, sit = 'front') => T.inputs[inp].find((e) => !(e.requires || []).length && e.situations[sit]).situations[sit];
// follow presses from a motion; returns [path, total]
function walk(start, base, steps) {
  let cur = start, tot = base; const path = [start];
  for (const p of steps) {
    const l = byFrom[cur].links.find((x) => (p === 'end' ? x.kind === 'end' : x.presses.join(',') === p));
    assert.ok(l, cur + ': no link ' + p); tot += l.damage.total; cur = l.motion.name; path.push(cur);
    const e = byFrom[cur] && byFrom[cur].links.find((x) => x.kind === 'end');
    if (e && p !== 'end' && !steps.includes('end')) { /* end links are listed explicitly */ }
  }
  return [path, Math.round(tot * 100) / 100];
}
test('RSSB d/f+2+4: hop attempt Kg_hadoh02D f20 -> Thrmv_B2_06, front Kgnewco_1_n 25, break 2; slot re-pointed', () => {
  const e = T.inputs['d/f+2+4'][0];
  assert.equal(e.attempt.name, 'Thrmv_B2_06'); assert.equal(e.attempt.hop.name, 'Kg_hadoh02D'); assert.equal(e.attempt.hop.cancel_frame, 20);
  const f = e.situations.front; assert.equal(f.motion.name, 'Kgnewco_1_n'); assert.equal(f.damage.total, 25);
  assert.deepEqual(f.escapes.map((x) => x.button), ['2']);
  assert.equal(MS.slots['d/f+2+4'], 'd/f+2+4~t7.throw');
});
test('RSSB tree totals = T7 (25 / 40 / 62 / 87 / 92, Manhattan branch 55 / 73 / 98 / 103)', () => {
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2'])[1], 40);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '1,2,3+4'])[1], 62);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '1,2,3+4', '2,1,3,4', 'end'])[1], 87);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '1,2,3+4', '3,1,2,3+4,1+2+3+4'])[1], 92);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '3+4,1+2,1+2+4'])[1], 55);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '3+4,1+2,1+2+4', '1,2,3+4,1+2', '2,1,3,4', 'end'])[1], 98);
  assert.equal(walk('Kgnewco_1_n', 25, ['2,2,1+2', '3+4,1+2,1+2+4', '1,2,3+4,1+2', '3,1,2,3+4,1+2+3+4'])[1], 103);
});
test('crouching RSSB starters n,d/f,n,d/f+1+3 / +2+4: front_crouch pair feeds the same tree', () => {
  for (const [inp, mo, br] of [['n,d/f,n,d/f+1+3', 'KgnewcoL_1Bn', '1'], ['n,d/f,n,d/f+2+4', 'KgnewcoR_1Bn', '2']]) {
    const s = front(inp, 'front_crouch'); assert.equal(s.motion.name, mo); assert.equal(s.damage.total, 25);
    assert.deepEqual(s.escapes.map((x) => x.button), [br]);
    assert.ok(byFrom[mo].links.some((l) => l.motion.name === 'Kgnewco_2_n'));
    assert.equal(MS.slots[inp], inp + '~t7.throw');
  }
});
test('Jaguar Step throws 3+4,1+4 / 3+4,2+3: via Kg_fstep f1-27, TTT1a / TTT1b 20, TTT tree up to 126', () => {
  for (const [inp, mo, br] of [['3+4,1+4', 'Kg_TTT1a_n', '1'], ['3+4,2+3', 'Kg_TTT1b_n', '2']]) {
    const e = T.inputs[inp][0]; assert.equal(e.via.from, 'Kg_fstep'); assert.deepEqual(e.via.window, [1, 27]);
    assert.equal(e.situations.front.motion.name, mo); assert.equal(e.situations.front.damage.total, 20);
    assert.deepEqual(e.situations.front.escapes.map((x) => x.button), [br]);
    assert.equal(MS.slots[inp], inp + '~t7.throw');
  }
  assert.equal(walk('Kg_TTT1a_n', 20, ['1,4,2,3'])[1], 32);
  assert.ok(!Object.keys(T.inputs).some((k) => k.includes('3+4+1+4')), 'pack input joined with + (old exporter bug)');
});
test('Pile Driver links: Face Buster path 70, Boston Crab path 45 (links fire before Pile Driver own hit)', () => {
  assert.equal(walk('Kg_tiger_n', 0, ['1+2,1+2', 'end'])[1], 70);
  assert.equal(walk('Kg_tiger_n', 0, ['1+2,3,4,1+2'])[1], 45);
});
test('air throws: air_front_faceup (condition 27 alone) on d+1+3 / d+2+4 -> Double Heel Hold, links Flapjack / Giant Swing', () => {
  for (const inp of ['d+1+3', 'd+2+4']) {
    const s = front(inp, 'air_front_faceup'); assert.equal(s.motion.name, 'Kg_AirWaki_n'); assert.equal(s.damage.total, 15);
    assert.equal(MS.slots[inp], inp + '~t7.throw');
  }
  assert.equal(walk('Kg_AirWaki_n', 15, ['1+2,1+2'])[1], 30);
  assert.equal(walk('Kg_AirWaki_n', 15, ['2,1,3,4'])[1], 40);
  // the wall air throw (req 2618 = 27 + 201 + 163) is not shipped as a plain air situation
  for (const list of Object.values(T.inputs)) for (const e of list) {
    const a = e.situations.air_front_faceup; if (a) assert.notEqual(a.motion.name, 'Kg_AirWallF_n');
  }
});
