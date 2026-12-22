/* Arena + roster gate (owner 2026-12-21, items 5+7; 12:52 verdict: match
   proof fighters unrigged/no-animation/low-quality is a gate failure).
   Run: node --test test/arena-roster-gate.test.mjs
   Denominators printed; percentages move only on this proof. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FULL_ROSTER } from '../game/js/roster-full.js';
import { attiresFor, selectableAttires } from '../game/js/attires.js';

const root = new URL('..', import.meta.url);
const src = (rel) => readFileSync(fileURLToPath(new URL(rel, root)), 'utf8');
const stages = src('game/js/stages.js');
const select = src('game/js/select-screen.js');
const assets = src('game/js/assets.js');

test('arena: fail-loud, no silent procedural fallback', () => {
  assert.equal((stages.match(/console\.warn/g) || []).length, 0, 'no silent warns in stages.js');
  assert.match(stages, /stageAssetError/);
});

test('arena: crowd wired from held real material on ring arenas', () => {
  assert.match(stages, /buildCrowd\(g, def, updaters\)/);
  assert.match(stages, /assets\/stages\/nomercy\/crowd\//);
});

test('arena: Urban Reign 6 stages, atlas slot + lit shell', () => {
  for (const ppk of ['stage003','stage004','stage028','stage029','stage030','stage031'])
    assert.ok(stages.includes(`'${ppk}'`), ppk);
  assert.match(stages, /MeshStandardMaterial\(\{\s+vertexColors/, 'UR shell is lit, not a flat void');
});

test('roster: selectable denominator + rigged/animated proof per entry', () => {
  const hidden = new Set([...select.match(/SELECT_HIDDEN = new Set\(\[([^\]]*)\]/)[1]
    .matchAll(/'([^']+)'/g)].map((m) => m[1]));
  assert.ok(!hidden.has('byou') && !hidden.has('zen'), 'byou/zen selectable (own bodies + portraits)');
  const man = JSON.parse(src('game/assets/portraits/portraits-manifest.json')).fighters;
  let selectable = 0, proven = 0; const named = [];
  for (const c of FULL_ROSTER) {
    if (hidden.has(c.id)) continue;
    const list = selectableAttires(c);
    assert.ok(list.length, `${c.id}: no selectable attire`);
    assert.ok(!/UNRIGGED/i.test(list[0].label || ''), `${c.id}: default attire is UNRIGGED`);
    selectable++;
    const m = man[c.id];
    if (m && m.model === attiresFor(c)[0].model && m.stance && (m.bones || 0) >= 15) proven++;
    else named.push(c.id);
  }
  console.log(`roster: ${FULL_ROSTER.length} entries, selectable ${selectable}/${FULL_ROSTER.length}, ` +
    `rigged+stance-proven ${proven}/${selectable}, named-unproven: ${named.join(',')}`);
  assert.equal(FULL_ROSTER.length, 84);
  assert.equal(selectable, 84);
  assert.ok(proven >= 81, `rigged+stance proven regressed: ${proven}/84`);
});

test('roster: unrigged models refused at instance creation', () => {
  assert.match(assets, /RIG GATE FAILED createInstance/);
  assert.match(src('game/js/attires.js'), /UNRIGGED\/i\.test\(a\.label/);
});
