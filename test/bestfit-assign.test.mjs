import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const reg = JSON.parse(readFileSync(new URL('../game/data/bestfit-assign-20261222.json', import.meta.url)));
// Sparse CI checkout (game-checks.yml) does not include docs/suggestions/,
// so the draft-originals module is absent there. Verify it on a full tree;
// in sparse CI skip only that subtest, loudly (same pattern as
// announcer-pack). Removing the skip = add docs/suggestions to the
// workflow sparse-checkout (needs workflow-scope/browser upload).
const origUrl = new URL('../docs/suggestions/roster-bestfit-originals.js', import.meta.url);
const BESTFIT_ORIGINALS = existsSync(origUrl)
  ? (await import(origUrl)).BESTFIT_ORIGINALS
  : null;
test('bestfit primary 15/15 assigned 0/15 wired', () => {
  assert.equal(reg.primary.length, 15);
  assert.equal(new Set(reg.primary.map(p => p.bank)).size, 15);
  assert.equal(new Set(reg.primary.map(p => p.fighter_id)).size, 15);
  assert.ok(reg.primary.every(p => p.status === 'assigned-not-wired'));
  assert.equal(reg.denominators.wired_codes, '36/51');
});
test('bestfit originals 13 not selectable, frame data 11/15', { skip: BESTFIT_ORIGINALS ? false : 'sparse CI checkout without docs/suggestions — verified on full tree' }, () => {
  assert.equal(BESTFIT_ORIGINALS.length, 13);
  assert.ok(BESTFIT_ORIGINALS.every(o => o.selectable === false && o.modelStatus === 'REPLACE-owed'));
  assert.equal(reg.primary.filter(p => p.frame_data_held).length, 11);
  assert.equal(reg.secondary_shared_donor.length, 32);
});
// — Muse Cape (PR-stack green-merge lane, sparse-checkout guard 2026-12-23)
