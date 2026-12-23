import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BESTFIT_ORIGINALS } from '../docs/suggestions/roster-bestfit-originals.js';
const reg = JSON.parse(readFileSync(new URL('../game/data/bestfit-assign-20261222.json', import.meta.url)));
test('bestfit primary 15/15 assigned 0/15 wired', () => {
  assert.equal(reg.primary.length, 15);
  assert.equal(new Set(reg.primary.map(p => p.bank)).size, 15);
  assert.equal(new Set(reg.primary.map(p => p.fighter_id)).size, 15);
  assert.ok(reg.primary.every(p => p.status === 'assigned-not-wired'));
  assert.equal(reg.denominators.wired_codes, '36/51');
});
test('bestfit originals 13 not selectable, frame data 11/15', () => {
  assert.equal(BESTFIT_ORIGINALS.length, 13);
  assert.ok(BESTFIT_ORIGINALS.every(o => o.selectable === false && o.modelStatus === 'REPLACE-owed'));
  assert.equal(reg.primary.filter(p => p.frame_data_held).length, 11);
  assert.equal(reg.secondary_shared_donor.length, 32);
});
// — Muse Cape
