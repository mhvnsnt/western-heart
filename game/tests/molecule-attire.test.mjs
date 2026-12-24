// Molecule look attire option (owner 2026-12-24): default OFF (clean)
// for every model; ON is per-fighter opt-in only.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = {
  _m: {},
  getItem(k) { return this._m[k] ?? null; },
  setItem(k, v) { this._m[k] = v; },
};
const { moleculeLook, setMoleculeLook, resolveFighterAttire, MOLECULE_REPEAT } =
  await import('../js/attires.js');

test('molecule look defaults OFF (clean) for all models', () => {
  assert.equal(moleculeLook({ id: 'dio', model: 'dio-attire1' }), false);
  assert.equal(moleculeLook({ id: 'charger', model: 'charger' }), false);
  assert.equal(moleculeLook(null), false);
  assert.equal(MOLECULE_REPEAT, 16);
});

test('molecule ON is per-fighter and rides resolveFighterAttire', () => {
  const dio = { id: 'dio', model: 'dio-attire1' };
  setMoleculeLook(dio, true);
  assert.equal(moleculeLook(dio), true);
  assert.equal(moleculeLook({ id: 'charger', model: 'charger' }), false);
  assert.equal(resolveFighterAttire(dio).moleculeLook, true);
  setMoleculeLook(dio, false);
  assert.equal(moleculeLook(dio), false);
  assert.equal(resolveFighterAttire(dio).moleculeLook, false);
});
