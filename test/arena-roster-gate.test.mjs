/* Arena + roster gate (owner 2026-12-21, items 5+7; 12:52 verdict: match
   proof fighters unrigged/no-animation/low-quality is a gate failure).
   Run: node --test test/arena-roster-gate.test.mjs
   Denominators printed; percentages move only on this proof. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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

test('arena: Urban Reign 6 stages, original PPK texture atlas 6/6 + face groups', () => {
  for (const ppk of ['stage003','stage004','stage028','stage029','stage030','stage031']) {
    assert.ok(stages.includes(`'${ppk}'`), ppk);
    // Sparse CI checkout excludes game/assets; file proof runs on full tree.
    if (!existsSync(fileURLToPath(new URL(`game/assets/stages/ur/${ppk}.obj`, root)))) continue;
    const obj = src(`game/assets/stages/ur/${ppk}.obj`);
    assert.match(obj, /textured atlas export/, `${ppk} OBJ is the textured export`);
    assert.match(obj, /\ng draw\d+_tex\d+/, `${ppk} OBJ carries per-draw face groups`);
    assert.ok(src(`game/assets/stages/ur/${ppk}_atlas.png`).length > 100000, `${ppk} atlas present`);
  }
  assert.match(stages, /map: `assets\/stages\/ur\/\$\{ppk\}_atlas\.png`/, 'UR defs wire the atlas');
  assert.match(stages, /alphaTest: 0\.35/, 'UR alpha pages cut, not opaque quads');
});

test('arena: No Mercy GLB darkness fix (unlit vertex-color bake)', () => {
  assert.match(stages, /MeshBasicMaterial\(\{ vertexColors: true, fog: true \}\)/,
    'NM arena presents authored N64 vertex colors unlit');
});

test('arena: remaining 5 stages exact state after #1966 (cape GLB pending, not 49/49)', () => {
  // 49 unique = 44 real-asset + these 5, wired 2026-12-21
  // (docs/ARENA5-ROSTER-GATE-20261221.md): shrine/tong-nou held Eastern
  // Mind bitmap panos, cape-jones-arena living_room.blend GLB export,
  // halloween-beach CC0 prop GLBs, sunra Mars sky GLB named on the def.
  for (const id of ['shrine', 'tong-nou', 'cape-jones-arena', 'cape-jones-halloween-beach', 'sunra'])
    assert.ok(stages.includes(`id: '${id}'`), id);
  assert.match(stages, /builder: 'shrine'/);
  assert.match(stages, /builder: 'tongnou'/);
  assert.match(stages, /pano: 'assets\/stages\/eastern-mind\/octagonal-shrine\/pano-wh\.png'/, 'canon pano-wh shell wired');
  // Dec 26 rest-19 exact state: cape-house living-room GLB wired
  // (was glbPending), beach prop GLBs wired in builder, shrine/
  // tong-nou panos wired. Sunra builder loads mars-sky.glb fail-loud.
  assert.match(stages, /glb: 'assets\/stages\/cape-house\/living-room\.glb'/);
  assert.ok(!stages.includes('glbPending'), 'no pending-GLB claim remains');
  assert.match(stages, /pano: 'assets\/stages\/eastern-mind\/shrine\/pano\.png'/);
  assert.match(stages, /pano: 'assets\/stages\/eastern-mind\/tong-nou\/pano\.png'/);
  assert.match(stages, /'cape-jones-arena': \['real-glB', false\]/);
  assert.ok(stages.includes("'assets/stages/sunra/mars-sky.glb'"), 'sunra mars sky wired in builder');
  assert.match(stages, /builder: 'capehouse'/);
  assert.match(stages, /builder: 'capebeach'/);
  // Sparse CI checkout excludes game/assets; file proof runs on full tree.
  const files = [
    'game/assets/stages/eastern-mind/octagonal-shrine/pano-wh.png',
    'game/assets/stages/sunra/mars-sky.glb',
  ];
  for (const f of files) {
    if (!existsSync(fileURLToPath(new URL(f, root)))) continue;
    assert.ok(src(f).length > 10000, `${f} present with real bytes`);
  }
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
  // 85 entries = 84 fighters (Okashii Gyoza added Dec 23, baked
  // perfected Dec 24 owner-approved) + madelyn, the morph/bone/
  // joint/key test rig (owner 2026-12-22), excluded from moveset/
  // dynamic denominators; selectable 85/85, material stays.
  assert.equal(FULL_ROSTER.length, 85);
  assert.equal(FULL_ROSTER.filter((c) => c.testRig).map((c) => c.id).join(','), 'madelyn');
  assert.equal(selectable, 85);
  assert.ok(proven >= 82, `rigged+stance proven regressed: ${proven}/85`); // bf-maime bones 58 measured 2026-12-21
});

test('roster: unrigged models refused at instance creation', () => {
  assert.match(assets, /RIG GATE FAILED createInstance/);
  assert.match(src('game/js/attires.js'), /UNRIGGED\/i\.test\(a\.label/);
});

test('roster: bannon bank + madelyn exact state', () => {
  const fighter = src('game/js/fighter.js');
  assert.match(fighter, /bannon: 'king'/, 'bannon binds king bank (same body/bank as bf-bannon)');
  const man = JSON.parse(src('game/assets/portraits/portraits-manifest.json')).fighters;
  assert.equal(man['bf-maime'].bones, 58);
  assert.equal(man.bannon.bones, 58);
  assert.equal(man.bannon.bank, 'king');
  assert.equal(man.madelyn.bones, 170);
  assert.equal(man.madelyn.stance, false, 'madelyn is the test rig (owner 2026-12-22): no stance/base, not a roster fighter');
});
