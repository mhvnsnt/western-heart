/* Lane C (2026-12-23): Burger all-Bob + form packs + Rin Kunimitsu pack.
 * Denominators are exact at landing; a change here must update docs/anim/LANE-C-BURGER-RIN-20261223.md.
 * — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const kits = [
  ['burger', '../assets/anim/t7/bob-graph/moves.pack.json', 486, 140, 112],
  ['burger-speed-demon', '../assets/anim/t7/bob-graph/moves.burger-speed-demon.pack.json', 488, 133, 109],
  ['burger-the-mouth', '../assets/anim/t7/bob-graph/moves.burger-the-mouth.pack.json', 491, 134, 110],
  ['burger-demon', '../assets/anim/t7/bob-graph/moves.burger-demon.pack.json', 506, 132, 108],
  ['rin', '../assets/anim/t7/knm/moves.pack.json', 248, 93, 62],
];
for (const [fid, packPath, rows, wired, clips] of kits) {
  test(`${fid}: rows/pack denominators`, () => {
    const ms = J(`../assets/movesets/${fid}.json`);
    const pack = J(packPath);
    assert.equal(Object.keys(ms.moves).length, rows);
    assert.equal(Object.keys(pack.moves).length, wired);
    assert.equal(Object.keys(pack.clips).length, clips);
    for (const [k, m] of Object.entries(pack.moves)) {
      assert.ok(ms.moves[k], `pack row ${k} exists in moveset`);
      assert.ok(pack.clips[m.clip], `pack clip ${m.clip} embedded`);
    }
  });
}
test('rin is Kunimitsu, never Jin', () => {
  const ms = J('../assets/movesets/rin.json');
  assert.equal(ms.tekken_base, 'Kunimitsu');
  assert.ok(!JSON.stringify(ms.moves).includes('t7.jin'));
  assert.ok(!JSON.stringify(ms.moves).includes('t3:jin'));
  const idx = J('../assets/movesets/index.json');
  assert.equal(idx.fighters.rin.tekken_base, 'Kunimitsu');
  assert.equal(idx.fighters.rin.anim_bank, 'kunimitsu');
});
test('runtime entries: rin + Burger forms own packs', () => {
  const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
  assert.match(t3, /rin: \{ bank: 't7_kunimitsu', dir: 'assets\/anim\/t7\/knm\/' \}/);
  for (const f of ['burger-speed-demon', 'burger-the-mouth', 'burger-demon'])
    assert.ok(t3.includes(`'${f}': { bank: 't7_bob'`), f);
  const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
  assert.ok(fighter.includes('t7MoveClip(this._movesetId'));
  assert.ok(!fighter.includes("rin: 'demonio'"));
});
test('grapple pairs held for bob + knm', () => {
  const bob = J('../assets/anim/t7/bob-graph/throws/pairs.json');
  const knm = J('../assets/anim/t7/knm/throws/pairs.json');
  assert.deepEqual(Object.keys(bob.inputs).sort(), ['1+3', '2+4', 'f+1+3', 'f+2+4', 'n,f,n,f+1+2']);
  assert.equal(Object.keys(knm.inputs).length, 8);
});
