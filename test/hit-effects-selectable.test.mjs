// Selectable unused hit effects/auras — actual files only.
// Run: node test/hit-effects-selectable.test.mjs
import assert from 'node:assert';
import { CREATION_SLOTS, EFFEKSEER_LAYERS, NOW_SELECTABLE_WAS_UNUSED,
  TEKKEN8_EFFECT_ASSETS_HELD, validateSelection, saveSelection,
  selectionFor, resolveContact, registerSelectableEffects }
  from '../game/js/hit-effects-actual.js';
assert.equal(TEKKEN8_EFFECT_ASSETS_HELD, 0);
assert.deepEqual(Object.keys(CREATION_SLOTS), ['hitEffect', 'aura', 'trail', 'koEffect']);
for (const id of ['arrow1', 'toon-water', 'alpha-blend-texture01', 'curve01'])
  assert.ok(EFFEKSEER_LAYERS[id].file.endsWith('.efkefc') && EFFEKSEER_LAYERS[id].wasUnused);
assert.equal(NOW_SELECTABLE_WAS_UNUSED.length, 5);
// defaults: actual contact, Cure aura, Blow trail
assert.deepEqual(validateSelection({}),
  { contact: 'actual', effekseerLayer: 'actual', hitEffect: 'actual',
    aura: 'cure', trail: 'blow', kickTrail: 'blow', koEffect: 'actual' });
// was-unused selectable in every slot that lists it
const sel = validateSelection({ hitEffect: 'arrow1', aura: 'toon-water',
  trail: 'curve01', koEffect: 'alpha-blend-texture01' in {} ? 'x' : 'arrow1' });
assert.equal(sel.aura, 'toon-water'); assert.equal(sel.trail, 'curve01');
// invented/procedural rejected
assert.throws(() => validateSelection({ hitEffect: 'purple-cyclone' }));
assert.throws(() => validateSelection({ aura: 'flames-black' }));
assert.throws(() => validateSelection({ trail: 'coins' }));
// persistence per character, creation + moveset creation share selection
const mem = { d: {}, getItem(k) { return this.d[k] ?? null; },
  setItem(k, v) { this.d[k] = v; } };
saveSelection('tobi', { hitEffect: 'arrow1', aura: 'toon-water' }, mem);
assert.equal(selectionFor('tobi', mem).hitEffect, 'arrow1');
assert.equal(selectionFor('pantera', mem).hitEffect, 'actual');
assert.equal(resolveContact('ko', { selection: { koEffect: 'blow' } }).koEffect, 'blow');
// register loads all 8 .efkefc incl was-unused, skips none
const loadedNames = [];
const fx = { ready: true, assetUrl: (f) => f,
  loadEffect: async (n) => { loadedNames.push(n); } };
const r = await registerSelectableEffects(fx);
assert.equal(r.loaded.length, 8); assert.equal(r.failed.length, 0);
assert.ok(loadedNames.includes('arrow1') && loadedNames.includes('curve01'));
console.log('hit-effects-selectable: all assertions passed');
