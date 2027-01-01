/* Cage weapon-select UI gate (Dec 28 2026) — Muse Cape.
   Owner stage rule: cage = selected weapons inside at start, the
   rest outside the cage wall to bring in; ring = full set.
   Run: node test/cage-weapon-select-dec28.test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CAGE_WEAPON_IDS, DEFAULT_CAGE_WEAPONS, sanitizeCageWeapons,
  toggleCageWeapon, cageWeaponSplit, cageWeaponSummary,
} from '../game/js/cage-weapon-select.js';
import { PROP_IDS, stageWeapons, createFieldState, RING }
  from '../game/js/weapons-inferno-field.js';
import { RULE_DEFAULTS } from '../game/js/rules.js';

/* Picker ids are exactly the fielded props, same order. */
assert.deepEqual([...CAGE_WEAPON_IDS], [...PROP_IDS]);
assert.deepEqual([...DEFAULT_CAGE_WEAPONS], ['chair', 'kendo']);
assert.deepEqual(RULE_DEFAULTS.cageWeapons, ['chair', 'kendo']);

/* Sanitize: unset -> default; explicit none stays none; junk and
   duplicates dropped; canonical field order restored. */
assert.deepEqual(sanitizeCageWeapons(undefined), ['chair', 'kendo']);
assert.deepEqual(sanitizeCageWeapons(null), ['chair', 'kendo']);
assert.deepEqual(sanitizeCageWeapons('chair'), ['chair', 'kendo']);
assert.deepEqual(sanitizeCageWeapons([]), []);
assert.deepEqual(sanitizeCageWeapons(['bat', 'chair', 'bat', 'nope']),
  ['chair', 'bat']);
assert.deepEqual(toggleCageWeapon(['chair'], 'table'), ['chair', 'table']);
assert.deepEqual(toggleCageWeapon(['chair', 'table'], 'chair'), ['table']);
assert.deepEqual(toggleCageWeapon(['chair'], 'nope'), ['chair']);

/* Split: inside + outside always partition the full set. */
for (const pick of [undefined, [], ['table'], [...CAGE_WEAPON_IDS],
  ['ladder', 'bat', 'thumbtacks']]) {
  const { inside, outside } = cageWeaponSplit(pick);
  assert.equal(inside.length + outside.length, PROP_IDS.length);
  assert.ok(inside.every((id) => !outside.includes(id)));
}
assert.match(cageWeaponSummary([]).insideText, /^NONE/);
assert.match(cageWeaponSummary([...CAGE_WEAPON_IDS]).outsideText, /^NONE/);

/* The pick drives the real field: cage inside spawns on the mat,
   outside spawns stored beyond the cage wall (bring-in set). */
const pick = ['table', 'bat'];
const en = stageWeapons({
  stageId: 'nm-cage', stage: { id: 'nm-cage', cage: true },
  opts: { cageWeapons: pick },
});
assert.equal(en.mode, 'cage');
assert.deepEqual(en.cageInside, pick);
const field = createFieldState(4.6, { mode: 'cage', cageInside: en.cageInside });
for (const p of field.props) {
  if (pick.includes(p.id)) {
    assert.equal(p.state, 'ground', `${p.id} inside`);
    assert.ok(Math.abs(p.x) < RING.cageHalf, `${p.id} inside cage wall`);
  } else {
    assert.equal(p.state, 'stored', `${p.id} outside`);
    assert.ok(Math.abs(p.x) > RING.cageHalf, `${p.id} outside cage wall`);
  }
}
/* Explicit none-inside and full-set-inside both survive the field. */
assert.deepEqual(stageWeapons({ stageId: 'nm-cage', stage: { cage: true },
  opts: { cageWeapons: [] } }).cageInside, []);
assert.equal(stageWeapons({ stageId: 'nm-cage', stage: { cage: true },
  opts: { cageWeapons: [...PROP_IDS] } }).cageInside.length, PROP_IDS.length);

/* Stage rules unchanged around the cage: ring full set, backstage
   subset, plain arena none yet. */
const ring = stageWeapons({ stageId: 'nm-no-mercy', stage: { ropes: true } });
assert.equal(ring.mode, 'ring');
assert.deepEqual(ring.props, [...PROP_IDS]);
assert.equal(stageWeapons({ stageId: 'nm-bar' }).mode, 'backstage');
assert.equal(stageWeapons({ stageId: 'shrine', stage: {} }).mode, 'none');

/* Wiring: both setup screens build the picker, modes pass the pick
   as opts.cageWeapons for versus AND wrestling (rematch reuses
   both), arena confirm stamps it, game.js feeds opts to the field. */
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
assert.match(read('game/js/versus-setup.js'), /buildCageWeaponSelect/);
assert.match(read('game/js/versus-setup.js'), /setRules\(\{ cageWeapons: ids \}\)/);
assert.match(read('game/index.html'), /id="cage-weapon-select"/);
assert.match(read('game/js/main.js'), /syncCageWeaponSelect/);
assert.match(read('game/js/main.js'), /cageWeapons: sanitizeCageWeapons/);
const modes = read('game/js/modes.js');
assert.equal(modes.match(/cageWeapons: sanitizeCageWeapons/g).length, 2,
  'versus + wrestling both pass the cage pick');
assert.match(read('game/js/game.js'), /fieldEnabled\(\{ opts,/);
assert.match(read('game/js/weapons-inferno-field.js'), /opts\.cageWeapons/);

console.log('cage-weapon-select-dec28: PASS '
  + `(ids ${CAGE_WEAPON_IDS.length}/${PROP_IDS.length}, `
  + 'inside/outside partition, field spawns, wiring x2 screens)');
