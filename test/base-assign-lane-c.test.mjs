// DRAFT SUGGESTIONS gate: suggestions stay non-selectable, out of game.
// Base-assign lane C part 2 gate. Run: node --test test/base-assign-lane-c.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { LANE_C_ORIGINALS, laneCSelectable } from '../docs/suggestions/lane-c-originals-registry.js';
test('lane C: exactly 6 new originals, unique ids/banks', () => {
  assert.equal(LANE_C_ORIGINALS.length, 6);
  assert.equal(new Set(LANE_C_ORIGINALS.map(f=>f.id)).size, 6);
  assert.deepEqual(LANE_C_ORIGINALS.map(f=>f.baseCode).sort(), ['kaz','knm','leo','mar','mrz','nsd']);
});
test('lane C: none selectable / no model claimed before build+owner gate', () => {
  assert.equal(laneCSelectable().length, 0);
  for (const f of LANE_C_ORIGINALS) { assert.equal(f.model, null); assert.equal(f.selectable, false); }
});
test('lane C: frame-data honesty knm+nsd only missing', () => {
  assert.deepEqual(LANE_C_ORIGINALS.filter(f=>!f.frameDataHeld).map(f=>f.baseCode).sort(), ['knm','nsd']);
});
// — Muse Cape (base-assign lane C)
