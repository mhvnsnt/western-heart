/* Arena registry + Liminal/Void wiring gate. Static text checks on
   stages.js (no THREE import) + pure registry derivation.
   Run: node game/tests/arena-registry.test.mjs — Muse Cape */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { ARENA_DENOMINATOR, buildArenaRegistry, assertArenaRegistry }
  from '../js/arena-registry.js';
import { assertArenaRename, LIMINAL_CHAMBER, VOID_GRID }
  from '../js/arenas-void-grid-liminal.js';

assert.equal(assertArenaRename(), true);
assert.equal(VOID_GRID.practice, true);
assert.equal(LIMINAL_CHAMBER.source.extractedBytesHeld, 0);
assert.match(LIMINAL_CHAMBER.interimModel.credit, /Daisie/);
assert.equal(ARENA_DENOMINATOR.mainBefore, 49);
assert.equal(ARENA_DENOMINATOR.mainAfter, 51);
assert.equal(ARENA_DENOMINATOR.rinStoryUnmerged.length, 6);
assert.equal(ARENA_DENOMINATOR.last5UntexturedOnMain.length, 5);
assert.equal(ARENA_DENOMINATOR.sparkingMap006.categoriesHeld, 0);

const stages = readFileSync(new URL('../js/stages.js', import.meta.url), 'utf8');
for (const needle of [
  "id: 'liminal-chamber'", "id: 'void-grid'",
  "builder: 'glbstage'", "builder: 'voidgrid'",
  'liminal-chamber-china-reskin.glb', 'Daisie on Sketchfab, CC-BY',
  "'RIN STORY', 'PRACTICE'", 'groundCircle: true',
  "'liminal-chamber': ['real-glB-interim-ccby', false]",
  "'void-grid': ['practice-grid', false]",
]) assert.ok(stages.includes(needle), `stages.js missing: ${needle}`);
// Exactly one groundCircle:true stage wired on main (liminal).
assert.equal(stages.match(/groundCircle: true/g).length, 1);

const fake = (id, extra = {}) => ({
  id, name: id.toUpperCase(), tier: 'X', builder: 'b', assetClass: 'real-glB',
  dims: { width: 16.8, depth: 6, wallDistance: 8.4 }, spawns: { p1: -3.5, p2: 3.5 },
  lighting: { sky: [], fog: [], hemi: [], sun: [], rim: [], fill: [] }, ...extra,
});
const reg = assertArenaRegistry([
  fake('shrine'),
  fake('void-grid', { practice: true }),
  fake('liminal-chamber', { interim: true, groundCircle: true,
    credit: 'Hyperbolic Time Chamber by Daisie on Sketchfab, CC-BY' }),
]);
assert.equal(reg.total, 3);
assert.equal(reg.withCollision, 3);
assert.equal(reg.withSpawn, 3);
assert.deepEqual(reg.groundCircles, ['liminal-chamber']);
assert.throws(() => assertArenaRegistry([fake('shrine', { groundCircle: true }),
  fake('void-grid', { practice: true }),
  fake('liminal-chamber', { interim: true, credit: 'Daisie CC-BY' })]),
  /ground circle banned/);
console.log('arena-registry.test PASS denominator 49->51 rin-unmerged=6 last5=5 map006=0/9');
