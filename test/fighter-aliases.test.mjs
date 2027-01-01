// One person, one fighter: ids, display names and aliases never collide across roster entries,
// and every alias resolves to its own fighter (owner 2026-12-14: Cape Jones and Cyborg X are the same person).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FULL_ROSTER, getFighter, resolveFighterId } from '../game/js/roster-full.js';

const key = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');

test('Cape Jones and Cyborg X resolve to the same single fighter', () => {
  for (const n of ['cyborgx', 'CAPE JONES', 'Cape Jones', 'cape-jones', 'CYBORG X', 'cyborg-x']) {
    assert.equal(resolveFighterId(n), 'cyborgx', n);
    assert.equal(getFighter(n).name, 'CAPE JONES', n);
  }
  assert.deepEqual(getFighter('cyborgx').aliases.includes('CYBORG X'), true);
});

test('no name or alias belongs to two roster entries', () => {
  const owner = new Map();
  for (const f of FULL_ROSTER) {
    for (const n of new Set([f.id, f.name, ...(f.aliases || [])].map(key))) {
      if (!n) continue;
      assert.ok(!owner.has(n) || owner.get(n) === f.id, `"${n}" names both ${owner.get(n)} and ${f.id}`);
      owner.set(n, f.id);
    }
  }
});

test('unknown ids still fall back to the model-pending stub', () => {
  assert.equal(getFighter('no-such-fighter').modelPending, true);
});
