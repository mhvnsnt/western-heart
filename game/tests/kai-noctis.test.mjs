/* Kai = Noctis (owner locked 2026-12-23). King Tyrant Eddy sole, Star Christie sole.
 * Denominators exact at landing; update docs/anim/KAI-NOCTIS-20261223.md with changes.
 * — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
test('kai moveset is Noctis, never Eddy', () => {
  const ms = J('../assets/movesets/kai.json');
  assert.equal(ms.tekken_base, 'Noctis Lucis Caelum');
  assert.equal(ms.anim_bank, 't7_noctis');
  assert.equal(Object.keys(ms.moves).length, 110); // 106 Noctis rows + 4 WH signatures
  assert.ok(!JSON.stringify(ms.moves).includes('t7.eddy'));
  assert.ok(!JSON.stringify(ms.moves).includes('t8:Eddy'));
  const idx = J('../assets/movesets/index.json');
  assert.equal(idx.fighters.kai.tekken_base, 'Noctis Lucis Caelum');
  assert.equal(idx.fighters.kingtyrant.tekken_base, 'Eddy Gordo'); // Eddy sole
  assert.equal(idx.fighters.star.tekken_base, 'Christie'); // Christie sole
});
test('kai Noctis pack denominators', () => {
  const ms = J('../assets/movesets/kai.json');
  const pack = J('../assets/anim/t7/mrz/moves.kai.pack.json');
  assert.equal(Object.keys(pack.moves).length, 55);
  assert.equal(Object.keys(pack.clips).length, 48);
  assert.equal(Object.keys(pack.skipped).length, 51);
  for (const [k, m] of Object.entries(pack.moves)) {
    assert.ok(ms.moves[k], `pack row ${k} in moveset`);
    assert.ok(pack.clips[m.clip], `clip ${m.clip} embedded`);
  }
});
test('kai generic bank 20/20 + runtime entries', () => {
  const report = J('../assets/anim/t3/t7_noctis/bake-report.json');
  assert.equal(report.baked_20_with_grab, '20/20');
  const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
  assert.ok(t3.includes("kai: { bank: 't7_noctis', dir: 'assets/anim/t7/mrz/', pack: 'moves.kai.pack.json' }"));
  assert.ok(t3.includes("kingtyrant: { bank: 'eddy'"));
  assert.ok(!t3.includes("kai: { bank: 'eddy'"));
  const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
  assert.ok(fighter.includes("kai: 't7_noctis'"));
  assert.ok(!fighter.includes("kai: 'eddy'"));
});
