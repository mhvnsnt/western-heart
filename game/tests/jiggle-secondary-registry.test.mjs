// Western Heart — jiggle/secondary registry gate (CI executes; not run locally per execution-risk gate)
// Validates docs/jiggle-secondary/jiggle-secondary-registry.json shape + honesty invariants.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../../docs/jiggle-secondary/jiggle-secondary-registry.json', import.meta.url), 'utf8'));
assert.equal(reg.schema, 'wh-jiggle-secondary-registry-v1');
assert.equal(reg.signed, 'Muse Fringe');
assert.match(reg.roster_clean, /20\/84/);
assert.match(reg.t8_content_bytes_held, /0\/7/);
const cats = reg.category_map.map(c => c.category);
for (const c of ['hair_long_ponytail_bangs','bust_soft_tissue_where_rigged','cloth_skirt_cape_coat','tails_accessories_straps'])
  assert.ok(cats.includes(c), 'missing category ' + c);
for (const c of reg.category_map) { assert.ok(c.wh_held && c.t8 && c.unreal && c.gap, c.category); }
const bust = reg.t8_native_reference.pheonix_dynamic_bone.params_bust;
assert.equal(bust.airResistance, 9000); assert.equal(bust.goalStrength, 700);
assert.equal(bust.gravityScale, 0.5); assert.equal(bust.horizontalVelocityLimit, 60);
assert.ok(reg.existing_systems.some(s => s.path.includes('jiggle.js') && /YES Dec30/.test(s.wired)), 'GAP-1 closed Dec 30 wiring');
assert.match(reg.wired_dec30.chain_inventory, /41\/84/);
assert.ok(reg.held_vs_missing.missing.some(m => /0/.test(m)), 'missing bytes must stay named');
assert.equal(reg.closest_done_queue_gaps.length, 5);
console.log('jiggle-secondary registry OK:', cats.length, 'categories,', reg.existing_systems.length, 'systems audited');
