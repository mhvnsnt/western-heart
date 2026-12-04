// Pantera T7 throw damage (2026-12-04): a 0x821c / 0x821d 'Hit with Scaled Damage' row with value 0 deals the
// REMAINDER of the 0x821b amount (TKMovesets2 editor_t7_properties ids; rule checked against published T7 data:
// Argentina Backbreaker 40, Muscle Buster 50, Triple Arm Breaker 30, Rolling Death Cradle 70). Before this the
// exporter skipped value-0 rows, so the left-side throw dealt 20 instead of T7's 40.
// Node only. Run: node --test test/t7-throw-damage-remainder.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const T = readJson('game/assets/anim/t7/king/throws/pairs.json');
const R = readJson('game/assets/anim/t7/king/graph.reactions.json');
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));
M.setT7ThrowTable(T);
const AMOUNT = 0x821b, HIT = new Set([0x821c, 0x821d]);

// the full 0x821b amount of a clip's damage props (each amount list is dealt in full: partial rows + value-0 remainder)
const amounts = (clip) => clip.damage_props.filter(([, id]) => id === AMOUNT).map(([, , v]) => v)
  .filter((v, i, a) => clip.damage_props.some(([, id, val]) => HIT.has(id)));

test('left-side throw (Kg_Lnage, Argentina Backbreaker) deals T7 40 on every input', () => {
  let n = 0;
  for (const [input, list] of Object.entries(T.inputs)) for (const e of list) {
    const s = e.situations.left;
    if (!s || s.motion.name !== 'Kg_Lnage_n') continue;
    n++;
    assert.equal(s.damage.total, 40, `${input} left`);
    const r = M.resolveT7Throw(input, 'left', { opponentBackturned: (e.requires || []).includes('opponent_backturned') });
    if (r && r.sit.motion.name === 'Kg_Lnage_n') {
      const ev = M.t7ThrowDamageEvents(r.sit);
      assert.equal(+ev.reduce((a, x) => a + x.amount, 0).toFixed(3), 40, `${input} runtime events`);
    }
  }
  assert.ok(n > 0);
});

test('Muscle Buster (Kg_Dbuster) deals T7 50', () => {
  const e = T.inputs['f,n,b,d/b,d,f+2'][0];
  assert.equal(e.situations.front.motion.name, 'Kg_Dbuster_n');
  assert.equal(e.situations.front.damage.total, 50);
});

test('every shipped pair deals its full 0x821b amounts (no partial lists)', () => {
  const byPair = new Map();
  for (const t of R.throws) for (const c of t.connects) if (c.receiver.length === 1)
    byPair.set(`${c.thrower_motion.id}/${c.receiver[0].id}`, c);
  for (const [input, list] of Object.entries(T.inputs)) for (const e of list) for (const [sit, s] of Object.entries(e.situations)) {
    const c = byPair.get(`${s.motion.id}/${s.receiver.id}`);
    assert.ok(c, `${input} ${sit}: pair not in graph.reactions.json`);
    const want = [...amounts(c.thrower_motion), ...amounts(c.receiver[0])].reduce((a, b) => a + b, 0);
    if (want) assert.equal(s.damage.total, want, `${input} ${sit} ${s.motion.name}`);
  }
});
