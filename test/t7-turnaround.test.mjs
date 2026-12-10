// Pantera = King T7 back-turned moves (turnaround, 2026-12-09): every damaging BT strike the motbin's neutral stance
// reaches while back-turned (tools/anim/t7_bt_inventory.mjs, game interpreter, list order) is a Pantera row + slot playing
// that move's own clip with its T7 damage, and carries the T7 opponent reaction list (tools/anim/t7_bt_fill.py).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const R = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const inv = R('game/assets/anim/t7/king/bt.inventory.json');
const pack = R('game/assets/anim/t7/king/moves.pack.json');
const ms = R('game/assets/movesets/pantera.json');

test('every damaging BT strike in the motbin inventory is slotted, plays its own T7 move and deals the T7 damage', () => {
  const strikes = inv.moves.filter((m) => m.wh_notation && m.damage && m.damage !== 16384);
  assert.ok(strikes.length >= 14, 'inventory lists the BT strikes');
  const seen = new Set();
  for (const m of strikes) {
    if (seen.has(m.wh_notation)) continue; seen.add(m.wh_notation);
    const key = ms.slots[m.wh_notation];
    assert.ok(key, m.wh_notation + ' has a slot');
    const pm = pack.moves[key];
    assert.ok(pm, m.wh_notation + ' -> ' + key + ' has a pack move');
    assert.equal(pm.motbin_move, m.motbin_move, m.wh_notation + ' plays ' + m.motbin_move);
    assert.equal(pm.damage, m.damage, m.wh_notation + ' T7 damage');
    assert.ok(pack.clips[pm.clip], m.wh_notation + ' clip ' + pm.clip + ' is in the pack');
    assert.ok(pm.reaction && pm.reaction.default, m.wh_notation + ' carries the T7 opponent reaction');
  }
});

test('BT throws are the self_backturned entries of the T7 throw table (1+3 / 2+4 while back-turned)', () => {
  const t = R('game/assets/anim/t7/king/throws/pairs.json');
  for (const [inp, name] of [['1+3', 'ThrmvBB2_L0'], ['2+4', 'ThrmvBB2_R0']]) {
    const e = t.inputs[inp].find((x) => (x.requires || []).includes('self_backturned'));
    assert.ok(e && e.attempt.name === name, inp + ' back-turned = ' + name);
    assert.ok(Object.keys(e.situations).length > 0, inp + ' back-turned has pairs');
  }
  assert.ok(inv.moves.some((m) => m.notation === 'BT.1+3' && m.motbin_move === 'ThrmvBB2_L0'));
  assert.ok(inv.moves.some((m) => m.notation === 'BT.2+4' && m.motbin_move === 'ThrmvBB2_R0'));
});

test('BT.1 / BT.2 share the T7 move Co_R_lp00R (one row), as the motbin cancel list says', () => {
  assert.equal(pack.moves[ms.slots['BT.1']].motbin_move, 'Co_R_lp00R');
  assert.equal(pack.moves[ms.slots['BT.2']].motbin_move, 'Co_R_lp00R');
});

test('BT rows react like the T7 reaction list: launch -> launch, down -> knockdown, counter-hit down -> knockdown on CH', () => {
  for (const [notation, key] of Object.entries(ms.slots)) {
    if (!notation.startsWith('BT.')) continue;
    const row = ms.moves[key]; const c = row && row.reaction_class_t7;
    if (!c) continue;
    if (c.default === 'launch') assert.equal(row.launch, true, notation + ' launches (T7 ' + row.reaction_t7.default + ')');
    if (c.default === 'down') assert.ok(row.knock >= 6, notation + ' knocks down (T7 ' + row.reaction_t7.default + ')');
    if (c.default === 'hit') {
      assert.ok(!row.launch && (row.knock || 0) < 6, notation + ' is a hitstun hit (T7 ' + row.reaction_t7.default + ')');
      assert.equal(!!row.knockdown, c.counter_hit === 'down', notation + ' counter-hit knockdown = T7 ' + row.reaction_t7.counter_hit);
    }
  }
  // Kg_kinlk00: standing defender -> sDm_Kin00_ (hitstun); aDw_vertical only under its conditional entry (req 614)
  const bt3 = ms.moves[ms.slots['BT.3']];
  assert.ok(!bt3.launch && bt3.reaction_t7.default === 'sDm_Kin00_');
  assert.equal(bt3.reaction_t7.conditional[0].default, 'aDw_vertical');
  assert.ok(ms.moves[ms.slots['BT.1+2']].knock >= 6); // Kg_Tnrpsp -> dw_rarixk
});
