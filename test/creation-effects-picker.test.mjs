// Lane 2 picker/host proof gate — Muse Fringe, Dec 26 2026.
// Run: node test/creation-effects-picker.test.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { pickerModel, applyPickerChange, fightManPickerModel, applyFightManPick, effectLabel }
  from '../game/js/creation-effects-picker.js';
import { resolveContact } from '../game/js/hit-effects-actual.js';

const mem = () => { const m = new Map(); return {
  getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const storage = mem();

// Both surfaces identical slots/options (Character + Moveset Creation)
const cc = pickerModel({ surface: 'character-creation', charId: 'pantera', storage });
const mc = pickerModel({ surface: 'moveset-creation', charId: 'pantera', storage });
assert.deepEqual(cc.slots.map(s => [s.slot, s.options.map(o => o.id)]),
                 mc.slots.map(s => [s.slot, s.options.map(o => o.id)]));
assert.deepEqual(cc.slots.map(s => s.label), ['Hit Effect', 'Aura', 'Trail', 'K.O. Effect']);
assert.equal(cc.tekken8EffectAssetsHeld, 0);
assert.ok(cc.auraLibraryParts.every(p => p.playable === false));
// Was-unused now selectable + labeled
for (const id of ['arrow1', 'toon-water', 'alpha-blend-texture01', 'curve01'])
  assert.match(effectLabel(id), /was unused, now selectable/);

// Pick in Character Creation, read back in Moveset Creation (shared persist)
applyPickerChange({ charId: 'pantera', slot: 'hitEffect', value: 'arrow1', storage });
applyPickerChange({ charId: 'pantera', slot: 'aura', value: 'toon-water', storage });
applyPickerChange({ charId: 'pantera', slot: 'trail', value: 'curve01', storage });
applyPickerChange({ charId: 'pantera', slot: 'koEffect', value: 'blow', storage });
const mc2 = pickerModel({ surface: 'moveset-creation', charId: 'pantera', storage });
assert.deepEqual(Object.fromEntries(mc2.slots.map(s => [s.slot, s.value])),
  { hitEffect: 'arrow1', aura: 'toon-water', trail: 'curve01', koEffect: 'blow' });
// In-match resolution carries the picks (contact + KO)
const hit = resolveContact('hit', { selection: { hitEffect: 'arrow1', aura: 'toon-water', trail: 'curve01', koEffect: 'blow' } });
assert.equal(hit.hitEffect, 'arrow1'); assert.equal(hit.aura, 'toon-water'); assert.equal(hit.trail, 'curve01');
assert.equal(resolveContact('ko', { selection: { koEffect: 'blow' } }).koEffect, 'blow');
// Invented/procedural rejected
assert.throws(() => applyPickerChange({ charId: 'pantera', slot: 'aura', value: 'procedural-splat', storage }), /unknown Aura/);

// FightMan shelf: 429 selectable, host = Western Heart, FightMan host rejected
const registry = JSON.parse(readFileSync(new URL(
  '../game/data/mugen3d/fightman-shelf-moveset-creator-registry.json', import.meta.url)));
const fm = fightManPickerModel(registry);
assert.equal(fm.totalSelectable, 429);
assert.equal(fm.source.playable, false); assert.equal(fm.source.rosterSelectable, false);
const attacks = fightManPickerModel(registry, 'attack');
assert.equal(attacks.shown, 11);
const pick = applyFightManPick({ registry, westernHeartHost: 'pantera',
  entryIds: attacks.entries.slice(0, 3).map(e => e.id) });
assert.equal(pick.host, 'pantera'); assert.equal(pick.entries.length, 3);
assert.throws(() => applyFightManPick({ registry, westernHeartHost: 'fightman',
  entryIds: [attacks.entries[0].id] }), /shelved, not playable/);
console.log('PASS creation-effects-picker: surfaces identical, was-unused selectable,',
  'persist shared, contact/KO resolve, procedural rejected, FightMan 429/host-gated');
