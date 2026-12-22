// Lane 4 (2026-12-22): byou bucket copy missing (Worker 404), demonio
// bucket copy stale (+75,116 B). Exact repo bytes are served by the
// other deploy host; the loader must try that exact copy first on the
// host that cannot serve it locally, and never duplicate it on the
// host that already serves it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssetCandidates, EXACT_REPO_HOSTED } from '../game/js/asset-config.js';

const BYOU = '../roster/byou/attires/attire1/model.glb';
const DEMONIO = '../roster/demonio/attires/attire1/model.glb';

test('exact-hosted map names byou + demonio attire1 only', () => {
  assert.deepEqual([...EXACT_REPO_HOSTED.keys()].sort(), [
    'roster/byou/attires/attire1/model.glb',
    'roster/demonio/attires/attire1/model.glb',
  ]);
});

test('byou: exact pages.dev copy first, bucket fallback kept', () => {
  const c = resolveAssetCandidates(BYOU);
  assert.equal(c[0], 'https://western-heart.pages.dev/roster/byou/attires/attire1/model.glb');
  assert.ok(c.some((u) => u.includes('workers.dev/roster/byou/attires/attire1/model.glb')));
  assert.equal(new Set(c).size, c.length);
});

test('demonio: exact shell copy first, stale bucket only as fallback', () => {
  const c = resolveAssetCandidates(DEMONIO);
  assert.equal(c[0], 'https://mhvnsnt.github.io/western-heart/roster/demonio/attires/attire1/model.glb');
  assert.ok(c.some((u) => u.includes('workers.dev/roster/demonio/attires/attire1/model.glb')));
  assert.equal(new Set(c).size, c.length);
});

test('unrelated model order unchanged (remote first)', () => {
  const c = resolveAssetCandidates('../roster/zen/attires/attire1/model-rigged.glb');
  assert.ok(c[0].includes('workers.dev/roster/zen/attires/attire1/model-rigged.glb'));
});
