/* Tou = Geese (owner locked 2026-12-23). Gyou Paul sole. — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
test('tou moveset is Geese, never Paul', () => {
  const ms = J('../assets/movesets/tou.json');
  assert.equal(ms.tekken_base, 'Geese Howard');
  assert.equal(ms.anim_bank, 't7_geese');
  assert.equal(Object.keys(ms.moves).length, 110); // 106 Geese + 4 WH
  assert.ok(!JSON.stringify(ms.moves).includes('t7.paul'));
  const idx = J('../assets/movesets/index.json');
  assert.equal(idx.fighters.tou.tekken_base, 'Geese Howard');
  assert.equal(idx.fighters.gyou.tekken_base, 'Paul Phoenix'); // Paul sole
});
test('tou Geese pack denominators', () => {
  const ms = J('../assets/movesets/tou.json');
  const pack = J('../assets/anim/t7/mry/moves.tou.pack.json');
  assert.equal(Object.keys(pack.moves).length, 31);
  assert.equal(Object.keys(pack.clips).length, 25);
  assert.equal(Object.keys(pack.skipped).length, 75);
  for (const [k, m] of Object.entries(pack.moves)) {
    assert.ok(ms.moves[k]); assert.ok(pack.clips[m.clip]);
  }
});
test('tou generic bank 20/20 + runtime', () => {
  assert.equal(J('../assets/anim/t3/t7_geese/bake-report.json').baked_20_with_grab, '20/20');
  const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
  assert.ok(t3.includes("tou: { bank: 't7_geese', dir: 'assets/anim/t7/mry/', pack: 'moves.tou.pack.json' }"));
  assert.ok(t3.includes("gyou: { bank: 'paul'"));
  assert.ok(!t3.includes("tou: { bank: 'paul'"));
  const f = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
  assert.ok(f.includes("tou: 't7_geese', gyou: 'paul'"));
});
