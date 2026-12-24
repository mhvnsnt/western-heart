// Rin in-game gate: approved base only, Kunimitsu, aura, no goo.
// — Muse Cape
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const root = new URL('../../', import.meta.url);
const roster = readFileSync(new URL('game/js/roster-full.js', root), 'utf8');
assert.ok(roster.includes("id: 'rin'") && roster.includes("base: 'Kunimitsu'"), 'Rin selectable, Kunimitsu base');
assert.ok(!/id: 'rin'[^}]*base: '(Jin|Yoshimitsu)'/.test(roster), 'Rin not Jin/Yoshimitsu');
const assets = readFileSync(new URL('game/js/assets.js', root), 'utf8');
assert.ok(assets.includes('rin-approved-combined.glb.part00'), 'approved model loader path');
assert.ok(assets.includes('26-part GLB'), 'parts concat loader');
assert.ok(!assets.includes('rin-body-v2.glb'), 'rejected v2 body not loaded');
const wire = readFileSync(new URL('game/js/rin-in-game.js', root), 'utf8');
for (const tok of ['attachRinAura', 'kunimitsu_stance', 'finger_curl', '167/167', '0/167', '21/21'])
  assert.ok(wire.includes(tok), `rin-in-game token ${tok}`);
const man = JSON.parse(readFileSync(new URL('roster/rin/source/rin-approved-combined-manifest.json', root)));
assert.equal(man.sha256, '7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b');
assert.deepEqual(man.goo_meshes_remaining, []);
assert.ok(man.anims.includes('kunimitsu_stance') && man.anims.includes('finger_curl'));
console.log('rin-in-game gate PASS');
