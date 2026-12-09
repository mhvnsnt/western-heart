// Pantera King T7 Reverse Arm Slam chain (grapples step 3, 2026-12-04): d/f+1+3 -> Kg_hadoh02B (lunge) which
// state-cancels at f20 into Thrmv_B2_04 (active f12) = T7 startup 32 (geppopotamus King T7: Reverse Arm Slam
// Th(H) 22, 32F), shipped as one hop attempt clip by tools/anim/t7_throw_pairs_export.py --hop Kg_hadoh02B; the
// chain from Kg_Wgyak_n as shipped in pairs.json 'chains' (--chain-roots Kg_Wgyak_n).
// geppo RAS combos: Backdrop 15, German Suplex 15, Power Bomb 22, Giant Swing 25 / Muscle Buster 30;
// Backdrop > Cannonball Buster 15 > Manhattan Drop 15 > Victory Bomb 18 > Giant Swing 25 / Muscle Buster 30;
// Cannonball Buster > Power Bomb 22 > Giant Swing 25 / Muscle Buster 30.
// Node only. Run: node --test test/t7-chain-ras.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'game/assets/anim/t7/king/throws');
const T = JSON.parse(readFileSync(join(DIR, 'pairs.json'), 'utf8'));
const M = await import(join(ROOT, 'game/js/t7-throw-clips.js'));
M.setT7ThrowTable(T);
const MS = JSON.parse(readFileSync(join(ROOT, 'game/assets/movesets/pantera.json'), 'utf8'));

test('RAS starter: d/f+1+3 -> hop Kg_hadoh02B f20 -> Thrmv_B2_04, startup 32 (T7), front Kg_Wgyak_n 22, break 1', () => {
  const r = M.resolveT7Throw('d/f+1+3', 'front');
  assert.ok(r);
  assert.equal(r.attempt.name, 'Thrmv_B2_04');
  assert.equal(r.attempt.hop.name, 'Kg_hadoh02B');
  assert.equal(r.attempt.hop.cancel_frame, 20);
  assert.equal(r.attempt.first_active, 32);
  assert.equal(r.sit.motion.name, 'Kg_Wgyak_n');
  assert.equal(r.sit.receiver.name, 'Kg_Wgyak_y');
  assert.equal(r.sit.damage.total, 22);
  assert.deepEqual(r.sit.escapes.map((e) => e.button), ['1']);
});

test('hop attempt clip: hadoh02B f1..20 + Thrmv_B2_04 (40 f), valid wh-anim/1, root channel continuous', () => {
  const key = 'hop_rotsm_237_f20_rotsm_551';
  const rec = JSON.parse(readFileSync(join(DIR, key + '.json'), 'utf8'));
  assert.ok(M.validateT7ThrowClip(key, rec, T).ok);
  assert.equal(rec.root_t.length, 60);
  assert.equal(T.clips[key].frames, 60);
  const f = rec.root_motion_fwd_m;
  assert.ok(f[19] > 0.85 && f[19] < 0.95, 'lunge ~0.89 m by f20');
  assert.ok(Math.abs(f[20] - f[19]) < 0.05, 'no snap at the cancel');
});

test('moveset slot d/f+1+3 fires the T7 RAS row (startup 32/60, damage 22, break 1); Honest Hold stays on 1+4', () => {
  assert.equal(MS.slots['d/f+1+3'], 'd/f+1+3~t7.throw');
  const row = MS.moves['d/f+1+3~t7.throw'];
  assert.equal(Math.round(row.startup * 60), 32);
  assert.equal(row.damage, 22);
  assert.equal(row.throw_break, '1');
  assert.equal(row.t7_throw.attempt_key, 'hop_rotsm_237_f20_rotsm_551');
  assert.ok(!String(MS.slots['1+4'] || '').includes('t7.throw'), '1+4 keeps Honest Hold');
});

const byName = {};
for (const c of Object.values(T.chains)) for (const l of c.links) byName[l.motion.name] = { from: c.from, ...l };

test('RAS chain links: parents, presses and per-link T7 damage', () => {
  const want = {
    Kg_Wbd2_n: ['Kg_Wgyak_n', ['2', '1', '1+2'], 15],          // Backdrop
    Kg_Wgm3_n: ['Kg_Wbd2_n', ['3+4', '1+2'], 15],              // German Suplex
    Kg_Wpb4_n: ['Kg_Wgm3_n', ['1', '2', '3+4'], 22],           // Power Bomb
    Kg_Wbus5_n: ['Kg_Wpb4_n', ['3', '1', '2', '3+4', '1+2+3+4'], 30], // Muscle Buster
    Kg_MEX2_1_n: ['Kg_Wbd2_n', ['2', '2', '1+2'], 15],         // Cannonball Buster
    Kg_MEX232_n: ['Kg_MEX2_1_n', ['3+4', '1+2', '1+2+4'], 15], // Manhattan Drop
    Kg_MEX233_n: ['Kg_MEX232_n', ['1', '2', '3+4', '1+2'], 18], // Victory Bomb
    Kg_MEX331_n: ['Kg_MEX2_1_n', ['1', '2', '3+4'], 22],       // Power Bomb (from Cannonball)
  };
  for (const [name, [from, presses, dmg]] of Object.entries(want)) {
    const l = byName[name];
    assert.ok(l, name);
    assert.equal(l.from, from, name);
    assert.deepEqual(l.presses, presses, name);
    assert.equal(l.damage.total, dmg, name);
  }
  // Giant Swing: input link (0 dmg) whose end transition deals 25
  assert.equal(byName.Kg_Wgs5A_n.damage.total + byName.Kg_Wgs5B_n.damage.total, 25);
  assert.equal(byName.Kg_Wgs5B_n.kind, 'end');
});
