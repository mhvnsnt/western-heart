// DRAFT SUGGESTIONS gate: suggestions stay non-selectable, out of game.
// Base-assign lane C part 2 gate. Run: node --test test/base-assign-lane-c.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
// Sparse CI checkout omits docs/suggestions/ (see #2021); verify on a full
// tree, skip loudly in sparse CI. Removing skip = workflow sparse list.
const regUrl = new URL('../docs/suggestions/lane-c-originals-registry.js', import.meta.url);
const reg = existsSync(regUrl) ? await import(regUrl) : null;
const LANE_C_ORIGINALS = reg?.LANE_C_ORIGINALS;
const laneCSelectable = reg?.laneCSelectable;
const SKIP = reg ? false : 'sparse CI checkout without docs/suggestions — verified on full tree';
test('lane C: exactly 6 new originals, unique ids/banks', { skip: SKIP }, () => {
  assert.equal(LANE_C_ORIGINALS.length, 6);
  assert.equal(new Set(LANE_C_ORIGINALS.map(f=>f.id)).size, 6);
  assert.deepEqual(LANE_C_ORIGINALS.map(f=>f.baseCode).sort(), ['kaz','knm','leo','mar','mrz','nsd']);
});
test('lane C: none selectable / no model claimed before build+owner gate', { skip: SKIP }, () => {
  assert.equal(laneCSelectable().length, 0);
  for (const f of LANE_C_ORIGINALS) { assert.equal(f.model, null); assert.equal(f.selectable, false); }
});
test('lane C: frame-data honesty knm+nsd only missing', { skip: SKIP }, () => {
  assert.deepEqual(LANE_C_ORIGINALS.filter(f=>!f.frameDataHeld).map(f=>f.baseCode).sort(), ['knm','nsd']);
});
// — Muse Cape (base-assign lane C; sparse guard PR-stack lane 2026-12-23)
