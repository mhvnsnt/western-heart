// Rin locked-aura gate — aura is an after-effect on the OWNER-APPROVED
// rin-approved-combined base; FAILS if base hash, goo, or aura system drift.
// — Muse Cape
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const root = new URL('../../', import.meta.url);
const man = JSON.parse(readFileSync(new URL('roster/rin/source/rin-approved-combined-manifest.json', root)));
const auraMan = JSON.parse(readFileSync(new URL('roster/rin/source/rin-aura-manifest.json', root)));
assert.equal(man.sha256, '7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b', 'approved base hash unchanged');
assert.equal(auraMan.base_sha256, man.sha256, 'aura applied to approved base only');
assert.equal(auraMan.glb_modified, false, 'aura after-effect, GLB not coated/rebaked');
assert.deepEqual(man.goo_meshes_remaining, [], 'goo stays deleted');
assert.deepEqual(man.goo_anims_remaining, [], 'goo clip stays deleted');
assert.equal(man['weight_changed_arm_hand_verts_absz_gt_0.13'], 0, 'approved arms/hands untouched');
const shell = readFileSync(new URL('game/js/aura-shell.js', root), 'utf8');
for (const tok of ['fres', 'flame', 'noise', 'uExpand', '900', 'setEnabled', 'rin_locked_aura'])
  assert.ok(shell.includes(tok), `locked aura token ${tok}`);
assert.ok(shell.includes('[0.015, 0.0, 0.03]') && shell.includes('[0.30, 0.05, 0.55]'),
  'locked black core / violet rim params');
const wire = readFileSync(new URL('game/js/rin-aura.js', root), 'utf8');
assert.ok(wire.includes('attachRinAura') && wire.includes(man.sha256), 'rin aura wiring pinned to approved base');
assert.ok(auraMan.body_interior_max_diff_on_vs_off <= 4, 'body clean underneath (interior pixels unchanged)');
console.log('rin-aura-approved gate PASS');
