// Actual hit effects only — no procedural templates. Run: node test/hit-effects-actual.test.mjs
import assert from 'node:assert';
import { CONTACT_TYPES, EFFEKSEER_LAYERS, HELD_UNUSED_NOT_SELECTABLE,
  PROCEDURAL_REGISTRY_STATUS, defaultSelection, validateSelection,
  saveSelection, selectionFor, resolveContact } from '../game/js/hit-effects-actual.js';
assert.equal(PROCEDURAL_REGISTRY_STATUS, 'UNUSED_DO_NOT_USE');
assert.deepEqual(Object.keys(CONTACT_TYPES), ['hit','heavy','counter','block','grab','ko','surge']);
assert.equal(CONTACT_TYPES.hit.color, 0xffd76a);
assert.equal(CONTACT_TYPES.counter.effekseerKind, 'heavy');
assert.equal(CONTACT_TYPES.ko.effekseerKind, 'ko');
assert.ok(EFFEKSEER_LAYERS['toon-hit'].file.endsWith('ToonHit.efkefc'));
assert.deepEqual(HELD_UNUSED_NOT_SELECTABLE, []); // owner Dec25 evening: was-unused now selectable
assert.ok(EFFEKSEER_LAYERS['arrow1'].file.endsWith('Arrow1.efkefc'));
// per-character defaults: Tobi pink trim, Pantera purple surge / red trim
const tobi = { surge: { color: 0xffffff }, colors: { trim: 0xff6a9a } };
const pantera = { surge: { color: 0x8b2bd8 }, colors: { trim: 0xcc0000 } };
assert.equal(defaultSelection(tobi).trimColor, 0xff6a9a);
assert.equal(resolveContact('surge', { char: pantera }).color, 0x8b2bd8);
assert.equal(resolveContact('grab', { char: tobi }).color, 0xff6a9a);
assert.equal(resolveContact('hit', { char: pantera }).color, 0xffd76a);
// selection validation: only existing effects selectable
assert.throws(() => validateSelection({ effekseerLayer: 'purple-cyclone' }));
assert.throws(() => validateSelection({ kickTrail: 'flames' }));
assert.equal(resolveContact('ko', { selection: { effekseerLayer: 'none' } }).effekseerKind, null);
// persistence round-trip, per-character isolation
const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
saveSelection('tobi', { effekseerLayer: 'light', kickTrail: 'none' }, mem);
assert.equal(selectionFor('tobi', mem).effekseerLayer, 'light');
assert.equal(selectionFor('pantera', mem).effekseerLayer, 'actual');
console.log('hit-effects-actual: all assertions passed');
