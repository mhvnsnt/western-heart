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
assert.match(LIMINAL_CHAMBER.source.route, /Sketchfab CC-BY interim owner-approved/);
const cats = Object.values(LIMINAL_CHAMBER.source.categories);
assert.equal(cats.length, 9, 'geometry/materials/lighting/collision/breakables/audio/effects/stageData/spawnCamera');
assert.ok(cats.every(c => c.identified && c.held === 0), 'identified 9/9, bytes held 0/9 honest');
console.log('sparking Map006 denominator PASS');
// — Muse Cape

// Owner 2026-12-25 flat procedural liminal builder rejected: extract-only gate
assert.equal(LIMINAL_CHAMBER.fieldable, true);
assert.equal(LIMINAL_CHAMBER.selectable, true);
assert.equal(LIMINAL_CHAMBER.status, 'interim-sketchfab-ccby-china-reskin-awaiting-map006-extract');
assert.match(LIMINAL_CHAMBER.interimModel.credit, /Daisie/);
assert.equal(LIMINAL_CHAMBER.interimModel.license, 'CC-BY');
assert.match(LIMINAL_CHAMBER.interimModel.path, /liminal-chamber-china-reskin\.glb$/);
assert.equal(LIMINAL_CHAMBER.proceduralBuilder.banned, true);
assert.equal(LIMINAL_CHAMBER.proceduralBuilder.status, 'owner-rejected-disabled');
assert.equal(LIMINAL_CHAMBER.source.builder, null);
assert.equal(LIMINAL_CHAMBER.source.extractOnly, false);
assert.ok(LIMINAL_CHAMBER.source.communityPackageSearch20261225.length >= 3);
console.log('liminal interim Sketchfab CC-BY wired / procedural builder disabled PASS');
// — Muse Cape

// Owner 2026-12-25 fine-china dragon dome reskin, kept parts locked
assert.match(LIMINAL_CHAMBER.interimModel.reskin.owner, /fine-china Asian-dragon/);
assert.deepEqual(LIMINAL_CHAMBER.interimModel.reskin.kept, ['street lamps','green hourglasses','pink roof parts','blue platform','white walls','yellow finial/hourglass caps/lamp stems']);
console.log('liminal china-dragon reskin PASS');
// — Muse Cape
