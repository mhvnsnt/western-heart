import assert from 'node:assert';
import { VOID_GRID, LIMINAL_CHAMBER, ARENA_RENAME_LAW, assertArenaRename } from '../js/arenas-void-grid-liminal.js';
import { RIN_ZUI_OPENING } from '../js/opening-fight-scene.js';
assert.equal(VOID_GRID.name, 'VOID GRID');
assert.equal(VOID_GRID.practice, true);
assert.equal(LIMINAL_CHAMBER.name, 'LIMINAL CHAMBER');
assert.match(LIMINAL_CHAMBER.modeledAfter, /Hyperbolic Time Chamber/);
assert.equal(LIMINAL_CHAMBER.source.extractedBytesHeld, 0);
assert.equal(RIN_ZUI_OPENING.arena, 'void-grid', 'Opening proof arena renamed liminal -> void-grid');
assert.equal(ARENA_RENAME_LAW.voidGrid, 'void-grid');
assertArenaRename();
console.log('arenas-void-grid-liminal PASS');
// — Muse Cape
// Sparking! ZERO Map006 everything-arena denominator (owner 2026-12-25)
assert.equal(LIMINAL_CHAMBER.source.stageId, 'Map006');
assert.match(LIMINAL_CHAMBER.source.route, /modding-community/);
assert.match(LIMINAL_CHAMBER.source.route, /Sketchfab substitute banned/);
const cats = Object.values(LIMINAL_CHAMBER.source.categories);
assert.equal(cats.length, 9, 'geometry/materials/lighting/collision/breakables/audio/effects/stageData/spawnCamera');
assert.ok(cats.every(c => c.identified && c.held === 0), 'identified 9/9, bytes held 0/9 honest');
console.log('sparking Map006 denominator PASS');
// — Muse Cape
