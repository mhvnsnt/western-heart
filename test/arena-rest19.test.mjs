/* Rest-19 arena closer (Dec 26, 2026 — Muse Fringe): Urban Reign 6,
   Canon 8, Cape Jones 2, liminal-chamber, void-grid, sunra.
   Kind-fine visual upgrade: procedural stand-ins replaced with real
   held assets (Eastern Mind panos, cape living-room + beach prop
   GLBs, decoded liminal GLB), UR shell view, camera/exposure.
   Run: node --test test/arena-rest19.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const src = (rel) => readFileSync(fileURLToPath(new URL(rel, root)), 'utf8');
const stages = src('game/js/stages.js');
const has = (rel) => existsSync(fileURLToPath(new URL(rel, root)));

test('canon panos: shrine + tong-nou held bitmaps wired, pano aspect fixed', () => {
  assert.match(stages, /pano: 'assets\/stages\/eastern-mind\/shrine\/pano\.png'/);
  assert.match(stages, /pano: 'assets\/stages\/eastern-mind\/tong-nou\/pano\.png'/);
  assert.match(stages, /CylinderGeometry\(19, 19, 13, 48, 1, true\)/,
    'pano cylinder at authored aspect, not the 2.2x-stretched r30/h10');
  for (const f of ['shrine/pano.png', 'tong-nou/pano.png']) {
    const rel = `game/assets/stages/eastern-mind/${f}`;
    if (has(rel)) assert.ok(src(rel).length > 10000, `${rel} real bytes`);
  }
});

test('cape: held GLBs wired (living room + 5 beach props), fail-loud', () => {
  assert.match(stages, /glb: 'assets\/stages\/cape-house\/living-room\.glb'/);
  assert.ok(!stages.includes('glbPending'), 'no pending-GLB claim remains');
  for (const name of ['lifeguard-tower', 'beach-umbrella', 'stocked-surfboard-rack',
                      'longboard-surfboard', 'sand-castle']) {
    assert.ok(stages.includes(`'${name}'`), `beach prop ${name} wired`);
    const rel = `game/assets/stages/cape-beach/${name}.glb`;
    if (has(rel)) assert.ok(src(rel).length > 10000, `${rel} real bytes`);
  }
  if (has('game/assets/stages/cape-house/living-room.glb'))
    assert.ok(src('game/assets/stages/cape-house/living-room.glb').length > 100000);
});

test('urban reign 6: per-stage shell view clears the fight plane', () => {
  for (const ppk of ['stage003', 'stage004', 'stage028', 'stage029', 'stage030', 'stage031'])
    assert.match(stages, new RegExp(`'${ppk}'[^\\n]*\\[1\\.[0-9]+, -[0-9.]+, [0-9.]+\\]`),
      `${ppk} carries urView [scale, shellZ, tint]`);
  assert.match(stages, /shell\.position\.z = def\.urView\[1\]/);
});

test('liminal: shipped GLB needs no Draco decoder (loader has none vendored)', () => {
  const rel = 'game/assets/stages/liminal-chamber/liminal-chamber-china-reskin.glb';
  assert.match(stages, /glb: 'assets\/stages\/liminal-chamber\/liminal-chamber-china-reskin\.glb'/);
  if (!has(rel)) return; // sparse CI: file proof runs on full tree
  const buf = readFileSync(fileURLToPath(new URL(rel, root)));
  assert.equal(buf.subarray(0, 4).toString(), 'glTF');
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
  assert.ok(!(gltf.extensionsRequired || []).includes('KHR_draco_mesh_compression'),
    'liminal GLB must not require Draco — that was the asset-missing white void');
  assert.ok(gltf.meshes.length >= 30, 'real chamber geometry present');
});

test('sunra: T3 ridge shell Y-flipped, void-grid platform disc gone', () => {
  assert.match(stages, /geo\.scale\(0\.016, -0\.016, -0\.016\)/,
    'sunra ridge shell flipped (jumbled-squares root cause)');
  const voidBlock = stages.slice(stages.indexOf("id: 'void-grid'"), stages.indexOf("id: 'liminal-chamber'"));
  assert.match(voidBlock, /hidePlatform: true/);
});

test('helix: real club GLB is the set, classed real-glB', () => {
  assert.match(stages, /'helix-palace': \['real-glB', false\]/);
  assert.match(stages, /glb: 'assets\/stages\/pink-narwhal\/pink-narwhal\.glb'/);
});
