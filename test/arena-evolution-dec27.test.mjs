/* Arena round-evolution runtime + PBR dressing gate — Muse Cape.
   Evolution was dead data (Liminal door states read by nothing, no
   per-round lighting change). Now: pure state table for all 51,
   Game._startRound -> arena.setRoundEvolution -> buildBase lerp of
   the existing rim/fill rig, Liminal door light closed/ajar/open,
   Void Grid practice locked, PBR perimeter curb on 9 open-air
   explicit arenas only. Clean/T8 stay 0/51, Map006 0/9.
   Run: node --test test/arena-evolution-dec27.test.mjs */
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
const { evolutionStateFor, dressingFor } =
  await import('../game/js/arena-evolution.js');
const root = new URL('..', import.meta.url);
const src = (p) => readFileSync(fileURLToPath(new URL(p, root)), 'utf8');
const pub = STAGES.filter((s) => s.tier !== 'TEKKEN 7');

test('51/51 runtime evolution phases, rim pressure rises by round', () => {
  assert.equal(pub.length, 51);
  for (const s of pub) {
    assert.equal(s.systems.roundEvolution.runtime, true, s.id);
    assert.equal(s.systems.roundEvolution.phases.length, 3, s.id);
    const [a, b, c] = [1, 2, 3].map((r) => evolutionStateFor(s, r));
    assert.ok(a.rimScale <= b.rimScale && b.rimScale <= c.rimScale, s.id);
    if (!s.practice) assert.ok(c.rimScale > a.rimScale, `${s.id} evolves`);
  }
  assert.equal(ARENA_SYSTEMS.withRoundEvolution, 51);
});

test('Liminal door closed/ajar/open-light drives door light; Void locked', () => {
  const lim = pub.find((s) => s.id === 'liminal-chamber');
  assert.deepEqual([1, 2, 3].map((r) => evolutionStateFor(lim, r).door),
    ['closed', 'ajar', 'open-light']);
  assert.deepEqual([1, 2, 3].map((r) => evolutionStateFor(lim, r).doorLight),
    [0, 14, 42]);
  assert.match(lim.credit, /Daisie/); assert.match(lim.credit, /CC-BY/);
  const vg = pub.find((s) => s.id === 'void-grid');
  for (const r of [1, 2, 3, 9]) {
    const e = evolutionStateFor(vg, r);
    assert.equal(e.rimScale, 1); assert.equal(e.phase, 'practice-locked');
  }
});

test('PBR perimeter dressing: 9 open-air explicit, never interior/ring/T3/UR/NM', () => {
  const dressed = pub.filter((s) => dressingFor(s)).map((s) => s.id).sort();
  assert.deepEqual(dressed, ['cape-jones-halloween-beach', 'octagonal-shrine',
    'palace-of-dreaming', 'phantom-marketplace', 'plains-of-chi-u', 'shrine',
    'sunra', 'tong-nou', 'tree-of-life']);
  assert.equal(ARENA_SYSTEMS.withPbrDressing, 9);
  for (const s of pub.filter((x) => dressingFor(x)))
    assert.ok(s.systems.pbrFloorSet, `${s.id} curb wears real PBR set`);
});

test('runtime wiring: game round -> arena -> stage group, no dead data', () => {
  assert.match(src('game/js/game.js'),
    /setRoundEvolution\(this\.round\)/);
  assert.match(src('game/js/scene.js'), /setRoundEvolution\(round\)/);
  assert.match(src('game/js/stages.js'), /g\.userData\.setRoundEvolution/);
  assert.match(src('game/js/stages.js'), /pbr-perimeter-curb/);
  assert.match(src('game/js/stages.js'), /normalScale/);
  assert.match(src('game/js/lighting-rig.js'), /lights: \{ sun, rim, fill \}/);
});
