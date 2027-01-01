/* Arena systems gate Dec 27, 2026 — Muse Cape.
   Loads the REAL STAGES defs from game/js/stages.js (THREE + asset
   loaders stubbed; defs/registry/levels are the shipped code) and
   proves all 51 public arenas carry collision, in-wall spawns, a
   resolved camera, sky/fog/hemi/sun lighting, a real PBR floor set,
   round evolution and a real-asset class. Clean/Tekken-8 quality
   stay 0/51, owner eye owed; Map006 stays 0/9, 0 bytes.
   Run: node --test test/arena-systems-dec27.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import { fileURLToPath } from 'node:url';

const loader = `export async function resolve(spec, ctx, next) {
  if (spec === 'three' || spec.startsWith('three/')
      || /lighting-rig|asset-cache|asset-config/.test(spec))
    return { url: 'data:text/javascript,export default {};'
      + 'export const GLTFLoader = class {};'
      + 'export const buildStageLightRig = () => null;'
      + 'export const getCachedBuffer = () => null;'
      + 'export const putCachedBuffer = () => {};'
      + 'export const loadGlbCandidates = async () => { throw new Error("stub"); };'
      + 'export const resolveAssetCandidates = () => [];', shortCircuit: true };
  return next(spec, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(loader), import.meta.url);
const { STAGES, ARENA_SYSTEMS } = await import(
  new URL('../game/js/stages.js', import.meta.url));
const { ARENA_DENOMINATOR, PBR_FLOOR_SETS, assertArenaRegistry } =
  await import('../game/js/arena-registry.js');
const root = new URL('..', import.meta.url);
const stagesSrc = readFileSync(fileURLToPath(new URL('game/js/stages.js', root)), 'utf8');
const pub = STAGES.filter((s) => s.tier !== 'TEKKEN 7');

test('51 public arenas, composition 13 explicit + 15 T3 + 6 UR + 17 NM', () => {
  assert.equal(pub.length, 51);
  const byTier = {};
  for (const s of pub) byTier[s.tier] = (byTier[s.tier] || 0) + 1;
  assert.deepEqual(byTier, {
    'CANON LANDS': 8, 'CAPE JONES': 2, 'TEKKEN RETRO': 15,
    'URBAN REIGN': 6, 'BOSS STAGES': 1, 'WWF NO MERCY': 17,
    'PRACTICE': 1, 'RIN STORY': 1,
  });
  assert.equal(ARENA_DENOMINATOR.publicTotal, 51);
});

test('every arena: collision/spawn/camera/lighting/PBR/evolution 51/51', () => {
  for (const k of ['withCollision', 'withSpawn', 'withCamera',
    'withLighting', 'withPbrFloor', 'withRoundEvolution'])
    assert.equal(ARENA_SYSTEMS[k], 51, k);
  assert.equal(ARENA_SYSTEMS.procedural, 0, 'no procedural flat ships');
  assert.deepEqual(ARENA_SYSTEMS.groundCircles, ['liminal-chamber']);
  for (const s of pub) {
    assert.ok(s.systems, `${s.id} systems row attached at load`);
    assert.ok(s.systems.spawnMargin > 0, `${s.id} spawns inside walls`);
    assert.ok(s.systems.camera.camDist > 0, `${s.id} camera resolved`);
    assert.equal(s.systems.quality.clean, false, `${s.id} not claimed clean`);
    assert.equal(s.systems.quality.tekken8, false, `${s.id} not claimed T8`);
  }
});

test('Void Grid practice + Liminal china interim + Map006 0/9', () => {
  const vg = pub.find((s) => s.id === 'void-grid');
  assert.equal(vg.systems.practice, true);
  assert.equal(vg.systems.groundCircle, false);
  const lim = pub.find((s) => s.id === 'liminal-chamber');
  assert.equal(lim.systems.interim, true);
  assert.match(lim.credit, /Daisie/); assert.match(lim.credit, /CC-BY/);
  assert.match(lim.glb, /liminal-chamber-china-reskin\.glb$/);
  assert.deepEqual(lim.systems.roundEvolution.doorStates.map((r) => r.door),
    ['closed', 'ajar', 'open-light']);
  assert.deepEqual(ARENA_DENOMINATOR.sparkingMap006,
    { categoriesIdentified: 9, categoriesHeld: 0, bytesHeld: 0 });
  assert.equal(ARENA_DENOMINATOR.clean, 0);
  assert.equal(ARENA_DENOMINATOR.tekken8Quality, 0);
  assert.equal(ARENA_DENOMINATOR.ownerEyeOwed, 51);
});

test('round evolution: wall break everywhere, floor/balcony where declared', () => {
  for (const s of pub)
    assert.ok(s.systems.roundEvolution.levels.includes('wall-broken'), s.id);
  const drops = pub.filter((s) => s.systems.roundEvolution.breakables.length)
    .map((s) => s.id).sort();
  assert.deepEqual(drops, ['helix-palace', 'plains-of-chi-u', 'shrine']);
});

test('PBR floor map in registry matches makeFloorTexture in stages.js', () => {
  for (const [kind, set] of Object.entries(PBR_FLOOR_SETS))
    assert.ok(stagesSrc.includes(`${kind}: '${set}'`), `${kind}->${set}`);
});

test('gate fails loud on a flat/missing-system arena (no silent pass)', () => {
  const broken = pub.map((s) => ({ ...s }));
  broken[0] = { ...broken[0], assetClass: 'procedural', floor: { kind: 'flat' } };
  assert.throws(() => assertArenaRegistry(broken), /arena systems gate FAIL shrine/);
  assert.throws(() => assertArenaRegistry(pub.slice(1)), /denominator drift: 50\/51/);
});
