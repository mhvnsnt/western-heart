// Attack animation selection + timing (lane D, 2026-10-24). Node, no browser.
// Run: node --test test/attack-anim.test.mjs
// Owner: "the different move inputs from the move lists ... aren't working ... just random stuff is
// happening ... I need them to be able to actually make contact". The move that resolves must play
// ITS clip (own decoded T3 row, else the closest real clip of the fighter's own bank by limb and
// height), and the clip's hit frame must land on the move's first active frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const M = await import(join(ROOT, 'game/js/movesets.js'));
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
const quiet = { log: console.log, warn: console.warn };
console.log = () => {}; console.warn = () => {};
await M.loadFighterMovesets();
const IDS = FULL_ROSTER.map(c => c.id);
await M.ensureMovesets(IDS);
console.log = quiet.log; console.warn = quiet.warn;

async function fighter(id) {
  const bank = F.bankIdFor(id, id);
  const save = console.log; console.log = () => {};
  const clips = bank ? await T.loadT3Clips(THREE, bank) : null;
  console.log = save;
  const f = Object.create(F.Fighter.prototype);
  f.char = { id }; f._movesetId = id; f.t3actions = {};
  f._t3 = bank ? { bank, clips } : null;
  return f;
}
const plan = (f, n) => f._attackClipPlan(F.getRealMove(f._movesetId, n), n);

// KNOWN BANK GAP - megami / jun, ROW SURFACE ONLY (narrowed 2026-11-04;
// the plan surfaces are CLOSED and their excuses deleted - see below).
// Jun's standing basics were baked from the shared Kazama core carried
// by Unknown's motbin once Unknown's bank-1 table base was pinpointed by
// clip-fingerprint matching (data005 @198828228: 27/28 shared-anim
// fingerprints identical to Jun's own table, 26/28 clips byte-identical;
// docs/handoffs/TTT2-BANKS-2026-11-04.md, gap-close addendum). With real
// strike clips in the bank (t3_light / t3_medium / t3_heavy, plus
// t3_backdash / t3_crouch_hold), Megami's anim_ref-only moves and her
// stance-family moves (SPIRIT./KESSHOU./SOUL9./REIHOU./SEAL.) resolve
// through the planner unaided, so the excuses for those two surfaces
// were deleted in the same PR that landed the clips.
// What remains is exactly one surface: the 2026-10-23 anim-fix class
// stamp anim_t3 {bank: 'jun'|'tekken-wiki', row: 48} on Megami's moves.
// Row 48 is a Tekken 3 table row number used as a class marker; it has
// no TTT2-Jun counterpart clip (in Jun's join table, record 48 is a tag
// change-in record), and the jun bank is a slot bank with no
// rows.pack.json. Filling 'row:48' would mean inventing a row mapping,
// so the stamp stays a logged absence in the row-coverage test only.
// The predicate below only ever excuses that stamp; any wrong-but-
// nonnull plan still fails the assertions below.
// Dio (2026-12-14): the same 2026-10-23 anim-fix class stamps
// anim_t3 {bank: 'akuma', row: 37|40|52|62|72|179} sit on Dio's
// ~t7.akuma moves. No 'akuma' row bank ever existed (Akuma is not a
// Tekken 3 character), so the stamps were dead until the akuma slot
// bank landed; that bank is built from Akuma's own Tekken 7 graph
// (tools/anim/t7_bank_from_graph.py) and the moves play their own
// T7 clips through T7_MOVES. Filling these rows would mean inventing
// a T3 row mapping for a fighter that has none, so they are logged
// absences like Megami's row 48.
const KNOWN_BANK_GAPS = [{
  id: 'megami', bank: 'jun',
  row: 48, rowBanks: ['jun', 'tekken-wiki'],
}, ...[37, 40, 52, 62, 72, 179].map(row => ({ id: 'dio', bank: 'akuma', row, rowBanks: ['akuma'] }))];
const isKnownRowGap = (id, bank, mv) => {
  if (!mv || mv.animRow == null) return false;
  const r = Array.isArray(mv.animRow) ? mv.animRow[mv.animRow.length - 1] : mv.animRow;
  return KNOWN_BANK_GAPS.some(g => g.id === id && g.bank === bank && g.row === r && g.rowBanks.includes(mv.animBank));
};

test('attackClipTime: hit window lands on the first active frame, recovery fills the move', () => {
  const tm = { S: 0.2, A: 0.05, R: 0.5, t0: 0.4, t1: 0.45, D: 1.2 };
  assert.equal(T.attackClipTime(tm, 0), 0);
  assert.ok(Math.abs(T.attackClipTime(tm, 0.2) - 0.4) < 1e-9, 'startup -> clip hit frame');
  assert.ok(Math.abs(T.attackClipTime(tm, 0.25) - 0.45) < 1e-9, 'end of active -> end of hit window');
  assert.ok(T.attackClipTime(tm, 0.75) > 1.19, 'move end -> clip end');
  let prev = -1;
  for (let g = 0; g <= 0.8; g += 0.01) { const c = T.attackClipTime(tm, g); assert.ok(c >= prev - 1e-9); prev = c; }
});

test('decoded attack levels', () => {
  assert.equal(T.attackLevelOfWord(0x412), 'h');
  assert.equal(T.attackLevelOfWord(0x217), 'm');
  assert.equal(T.attackLevelOfWord(0x10f), 'l');
  assert.equal(T.attackLevelOfWord(0x31f), 's');
  assert.equal(T.attackLevelOfWord(0x607), 'u');
  assert.equal(F.Fighter.attackLimb({ limb: 'both' }, '3'), 'legL');
  assert.equal(F.Fighter.attackLimb({}, 'd/f+2'), 'armR');
});

test('Skull: different inputs play different clips of his own bank, own rows first', async () => {
  const f = await fighter('skull');
  assert.equal(f._t3.bank, 'bryan');
  const names = {};
  for (const n of ['1', '2', '3', '4', 'd/f+1', 'd/b+4', 'f+2', 'd/f+2']) {
    const p = plan(f, n);
    assert.ok(p && p.name, `${n}: no clip`);
    assert.notEqual(p.kind, 'generic', `${n}: generic clip`);
    assert.ok(p.name.startsWith('row:'), `${n}: ${p.name}`);
    names[n] = p.name;
  }
  assert.equal(new Set(Object.values(names)).size, Object.keys(names).length, JSON.stringify(names));
  const df1 = plan(f, 'd/f+1');
  assert.equal(df1.kind, 'own');
  assert.equal(df1.limb, 'armL');
});

test('every bound fighter: non-throw moves never fall back to a generic clip when the bank has a matching row', async () => {
  for (const id of IDS) {
    const ms = M.getFighterMoveset(id);
    if (!ms || !ms.moves) continue;
    const f = await fighter(id);
    if (!f._t3) continue;
    const pool = T.bankAttackPool(f._t3.bank);
    for (const n of Object.keys(ms.slots || ms.moves)) {
      const mv = F.getRealMove(id, n);
      const p = f._attackClipPlan(mv, n);
      // Owner contract (2026-10-29, real-moves lane): a step-planned string whose
      // steps have no VERIFIED real row plays NO bank row (kind 'step-plan', name
      // null, unmapped steps listed) - never a donor/match/generic row. That is a
      // pass here, distinct from an unplanned move resolving to nothing.
      assert.ok(p && ((p.name && f._t3.clips[p.name]) || (p.kind === 't7throw' && /^t7throw:[a-z0-9_-]+:/.test(p.name || '')) || (p.kind === 'step-plan' && p.name === null && Array.isArray(p.unmapped) && p.unmapped.length > 0)), `${id} ${n}: no clip`); // t7throw: attempt clip lives in the held throws bank (legacy-tekken gate), not the T3 bank
      if (p.kind === 'generic' && !(mv && mv.isGrab) && p.level !== 't' && !/^(1\+3|2\+4)$/.test(n))
        assert.ok(!pool.some(c => c.limb === p.limb), `${id} ${n}: generic ${p.name} though the bank has ${p.limb} rows`);
    }
  }
});

test('timing: the clip hit frame lands on the move startup (decoded T3 active frame)', async () => {
  let checked = 0;
  for (const id of ['skull', 'pantera', 'chatur', 'buffalo-bill', 'demonio']) {
    const f = await fighter(id);
    const ms = M.getFighterMoveset(id);
    for (const n of Object.keys(ms.slots || ms.moves)) {
      const mv = F.getRealMove(id, n);
      const p = f._attackClipPlan(mv, n);
      if (!p || !p.timing || p.timing.src !== 'decoded') continue;
      const tm = p.timing;
      assert.ok(Math.abs(T.attackClipTime(tm, tm.S) - Math.min(tm.t0, tm.D - 1e-4)) < 1e-6, `${id} ${n}`);
      const endWant = tm.R > 1e-4 ? tm.D - 2e-4 : Math.min(tm.t1, tm.D - 1e-4) - 1e-6; // no recovery: the move ends on its hit
      assert.ok(T.attackClipTime(tm, tm.S + tm.A + tm.R) >= endWant, `${id} ${n}: clip not finished at move end`);
      checked++;
    }
  }
  assert.ok(checked > 500, `only ${checked} decoded timings`);
});

test('pressing 1 never plays a throw: Pantera Jab never plays King\'s throw-attempt row 290', async () => {
  const f = await fighter('pantera');
  const mv = F.getRealMove('pantera', '1');
  // The data pointed Pantera 1 at row 290 until main's jab fix (#984) repointed its anim_t3; the outcome is what
  // is tested here, whichever row the data names.
  assert.ok(T.clipIsThrow(f._t3.clips['row:290']), 'row 290 is a decoded throw row');
  const p = plan(f, '1');
  assert.ok(!T.clipIsThrow(f._t3.clips[p.name]), `Pantera 1 plays throw row ${p.name}`);
  assert.equal(p.limb, 'armL');
  // Row 44 was NOT a standing jab: its clip starts airborne (feet 0.75/0.78 m
  // off the ground at frame 0) — it is the T3 jumping-1 family, and the pin
  // enshrined that bug. Row 110 is T3 f+1: a standing armL jab, active 10 =
  // T7 i10 (see docs/anim/ANIM-MOTION-AUDIT-2026-10-24.md, PR #1022).
  assert.equal(p.name, 'row:110', 'King\'s T3 f+1 (standing armL jab, active 10 = T7 i10)');
  // Even with no same-input row to fall back on, the throw row is rejected, never played.
  const q = f._attackClipPlan({ ...mv, animRow: 290, animBank: mv.animBank || 'king', tekkenInput: 'zz', moveKey: null }, 'zz');
  assert.ok(q.rejected.some(r => r.includes('row:290')), JSON.stringify(q.rejected));
  assert.ok(!T.clipIsThrow(f._t3.clips[q.name]), q.name);
});

test('every bound fighter: no strike plays a throw row and no throw plays a strike row', async () => {
  const bad = [];
  for (const id of IDS) {
    const ms = M.getFighterMoveset(id);
    if (!ms || !ms.moves) continue;
    const f = await fighter(id);
    if (!f._t3) continue;
    for (const n of Object.keys(ms.slots || ms.moves)) {
      const mv = F.getRealMove(id, n);
      if (!mv) continue;
      const p = f._attackClipPlan(mv, n);
      if (!p || !p.name) continue; // step-planned step with no verified row plays no clip: nothing to mismatch
      if (p.kind === 't7throw') continue; // attempt clip in held throws bank, not T3 bank
      const c = f._t3.clips[p.name]; if (!c) continue; const h = c.userData.hit;
      if (!p.grab && T.clipIsThrow(c)) bad.push(`${id} ${n}: strike -> throw ${p.name}`);
      if (p.grab && h && h[0] > 0 && !h[4]) bad.push(`${id} ${n}: throw -> strike ${p.name}`);
    }
  }
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length} strike/throw clip mismatches`);
});

test('string moves listing one row per hit play the hit the key fires (chatur b+2,1 -> row 63)', async () => {
  const f = await fighter('chatur');
  const p = plan(f, 'b+2,1');
  assert.equal(p.kind, 'own');
  assert.equal(p.name, 'row:63');
});

test('every row a moveset references in its bound bank is baked into rows.pack.json', async () => {
  const missing = [];
  for (const id of IDS) {
    const ms = M.getFighterMoveset(id);
    if (!ms || !ms.moves) continue;
    const f = await fighter(id);
    if (!f._t3) continue;
    const last = r => (Array.isArray(r) ? r[r.length - 1] : r);
    for (const n of Object.keys(ms.slots || ms.moves)) {
      const mv = F.getRealMove(id, n);
      if (!mv) continue;
      const sb = mv.t3source ? T.SOURCE_TO_BANK[mv.t3source] : f._t3.bank;
      if (mv.t3row != null && sb === f._t3.bank && !f._t3.clips['row:' + last(mv.t3row)]) missing.push(`${id} ${n} t3_row ${last(mv.t3row)}`);
      const ab = T.SOURCE_TO_BANK[mv.animBank] || mv.animBank;
      if (mv.animRow != null && ab === f._t3.bank && !f._t3.clips['row:' + last(mv.animRow)] && !isKnownRowGap(id, f._t3.bank, mv)) missing.push(`${id} ${n} anim_t3 ${last(mv.animRow)}`);
    }
  }
  assert.deepEqual(missing.slice(0, 20), [], `${missing.length} referenced rows not baked (python3 tools/anim/t3_row_bake.py --merge --bank <b>)`);
});
