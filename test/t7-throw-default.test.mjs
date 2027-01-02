// Pantera T7 throw rows (2026-12-04): the moveset contract fighter.js wires.
// Node only. Run: node --test test/t7-throw-default.test.mjs
// Replaces the Lane 5 default/T3-fallback test: Pantera's re-pointed throw slots (tools/moveset-merge/
// t7_throw_slot_fix.py --throws) carry a 't7_throw' block that names the table attempt, take the attempt's own
// frame data, and fire the T7 pair; a T7 row never falls back to a T3 King pair (owner rule: no T3 King on Pantera).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const MS = readJson('game/assets/movesets/pantera.json');
const T = readJson('game/assets/anim/t7/king/throws/pairs.json');
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));
M.setT7ThrowTable(T);

const t7Rows = Object.entries(MS.slots).filter(([, k]) => MS.moves[k] && MS.moves[k].t7_throw);

test('re-pointed slots: each fires its T7 attempt with the attempt frame data and T7 front damage', () => {
  assert.ok(t7Rows.length >= 3, `only ${t7Rows.length} T7 throw slots`);
  for (const [slot, key] of t7Rows) {
    const row = MS.moves[key];
    assert.equal(key, `${slot}~t7.throw`);
    assert.equal(row.input, slot);
    assert.ok(row.isGrab && row.throw && row.unblockable, `${slot}: not a grab`);
    const e = M.t7ThrowEntry(null, slot, { opponentBackturned: (row.t7_throw.requires || []).includes('opponent_backturned') });
    assert.ok(e, `${slot}: no table entry`);
    assert.equal(e.attempt.name, row.t7_throw.attempt);
    assert.equal(row.startup, +(e.attempt.first_active / 60).toFixed(4));
    assert.equal(row.active, +((e.attempt.last_active - e.attempt.first_active + 1) / 60).toFixed(4));
    // front pair, else the crouching / air pair a crouch- or air-only throw slots on (t7_throw_slot_fix.py, 2026-12-09)
    const rep = e.situations.front || e.situations.front_crouch || e.situations.air_front_faceup;
    assert.equal(row.damage, rep.damage.total);
  }
});

test('owner decisions: Honest Hold stays on 1+4; u/f+1+2 keeps Capital Punishment', () => {
  assert.ok(!MS.moves[MS.slots['1+4']].t7_throw);
  assert.ok(!MS.moves[MS.slots['u/f+1+2']].t7_throw);
});

test('no row is removed by the re-point: every previous slot row is still in the file', () => {
  for (const pass of (MS.t7_throw_slot_fix.passes || []).filter((p) => p.reason === 't7_throw_pair')) {
    for (const r of pass.reslotted) if (r.from) assert.ok(MS.moves[r.from], `${r.from} was removed`);
  }
});

// Dec 30, 2026: Ryusan's held dnc throw pairs wired the same route (T7_THROW_FIGHTERS += ryusan).
test('wiring presence: fighter.js gates T7 throws on the row and never takes the T3 pair for one', () => {
  const src = readFileSync(join(ROOT, 'game/js/fighter.js'), 'utf8');
  for (const marker of ["from './t7-throw-clips.js'", "T7_THROW_FIGHTERS = new Set(['pantera', 'ryusan', ", 'preloadT7Throws',
    '!move || !move.t7_throw || !move.isGrab', '_startT7ThrowPair(pair, this)', '? attacker._throwPairFor(move, this) : null'])
    assert.ok(src.includes(marker), `fighter.js missing: ${marker}`);
});

test('command-throw breaks from the motbin (2026-12-04): receiver cancels gated on 131/132/133 into nuke30/36', () => {
  // t7_graph_import.py --reactions now also takes a receiver cancel gated on a 'Pressed ONLY ...' requirement as an
  // escape (King's command throws break into the shared Bco_nuke_n escape, not an Esc_* move).
  const want = { 'b+1+2': '1+2', 'd/f+2+3': '2', 'd/b+2+3': '1+2' };
  for (const [slot, btn] of Object.entries(want)) {
    const key = MS.slots[slot];
    if (!key || !MS.moves[key] || !MS.moves[key].t7_throw) continue;
    assert.equal(MS.moves[key].throw_break, btn, `${slot}: break`);
    const e = M.t7ThrowEntry(null, slot, {});
    assert.deepEqual(M.t7ThrowBreaks(e.situations.front).map((b) => b.input), [btn], `${slot}: table break`);
  }
});

test('part 2B (2026-12-04): u+1+2 / u/b+1+2 neck throw, b,n,f+1+2 only on a back-turned opponent', () => {
  for (const s of ['u+1+2', 'u/b+1+2']) {
    const r = MS.moves[MS.slots[s]];
    assert.equal(r.t7_throw.attempt, 'Thrmv_B3_00', s); assert.equal(r.throw_break, '1+2', s);
  }
  const b = MS.moves[MS.slots['b,n,f+1+2']];
  assert.equal(b.t7_throw.attempt, 'Thrmv_B0_01');
  assert.deepEqual(b.t7_throw.requires, ['opponent_backturned']); // King motbin req 99 'Opponent facing Backwards'
  assert.equal(M.t7ThrowEntry(null, 'b,n,f+1+2', {}), null, 'no throw on a facing opponent');
  const e = M.t7ThrowEntry(null, 'b,n,f+1+2', { opponentBackturned: true });
  assert.equal(e.situations.back.damage.total, 75); assert.deepEqual(e.situations.back.escapes, []);
  // the facing fallback (fighter.js T7 throw state gate) plays the last press's own row
  assert.ok(MS.slots['f+1+2'] && !MS.moves[MS.slots['f+1+2']].t7_throw);
});
