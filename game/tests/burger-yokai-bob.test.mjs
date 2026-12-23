/* Burger Yokai/Kusaregedo + Bob completion (2026-12-23): every Yokai row slotted,
 * every SamSho special a real row+slot, Bob T7 throw pairs on all 4 kits.
 * Denominators exact at landing; update docs/anim/BURGER-YOKAI-BOB-20261223.md with changes.
 * — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const kits = [
  ['burger', 486, 0, 0],
  ['burger-speed-demon', 493, 20, 3],
  ['burger-the-mouth', 494, 20, 5],
  ['burger-demon', 514, 42, 10],
];
for (const [fid, rows, yokai, specials] of kits) {
  test(`${fid}: rows/yokai/specials/throws`, () => {
    const ms = J(`../assets/movesets/${fid}.json`);
    assert.equal(Object.keys(ms.moves).length, rows);
    const targets = new Set(Object.values(ms.slots));
    const yok = Object.entries(ms.moves).filter(([, m]) => String(m.anim_ref || '').includes('kusaregedo'));
    assert.equal(yok.length, yokai);
    for (const [k] of yok) assert.ok(targets.has(k), `${fid} yokai ${k} slotted`);
    const sp = (ms.specials || []).filter((s) => s.samsho_move);
    assert.equal(sp.length, specials);
    for (const s of sp) {
      const row = ms.moves[ms.slots[s.input]];
      assert.ok(row && String(row.anim_ref).includes('kusaregedo'), `${fid} special ${s.name} row+slot`);
    }
    for (const inp of ['1+3', '2+4', 'f+1+3', 'f+2+4', 'n,f,n,f+1+2']) {
      const row = ms.moves[ms.slots[inp]];
      assert.ok(row && row.t7_throw && row.isGrab, `${fid} throw ${inp}`);
      assert.match(row.t7_throw.table, /bob-graph\/throws\/pairs\.json/);
    }
    if (fid !== 'burger') {
      const t8 = Object.entries(ms.moves).filter(([, m]) => String(m.merge_source || '').startsWith('t8:'));
      assert.equal(t8.length, 161);
      for (const [k] of t8) assert.ok(targets.has(k), `${fid} t8 ${k} slotted`);
    }
  });
}
test('throw runtime: burger registered, pantera unchanged defaults', () => {
  const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
  assert.match(fighter, /T7_THROW_FIGHTERS = new Set\(\['pantera', 'burger'\]\)/);
  const clips = fs.readFileSync(new URL('../js/t7-throw-clips.js', import.meta.url), 'utf8');
  assert.match(clips, /burger: 'assets\/anim\/t7\/bob-graph\/throws\/'/);
  assert.match(clips, /pantera: T7_THROW_CLIP_DIR/);
  const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
  assert.match(t3, /burger: \{ bank: 't7_bob', dir: 'assets\/anim\/t7\/bob-graph\/'/);
  const pairs = J('../assets/anim/t7/bob-graph/throws/pairs.json');
  assert.deepEqual(Object.keys(pairs.inputs).sort(), ['1+3', '2+4', 'f+1+3', 'f+2+4', 'n,f,n,f+1+2']);
  assert.equal(Object.keys(pairs.clips).length, 28);
});
