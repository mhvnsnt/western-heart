// PERMANENT textureless/stale model gate (2026-12-31, Muse Fringe).
// Owner: permanently fix for ALL models, never again. This test FAILS CI if:
//   - a texture-expected model resolves textureless/partial (Ryusan),
//   - any candidate (incl. last / bucket / cache) gets a free pass,
//   - a served fighter/stage/weapon path has no registry expectation,
//   - a remote-first path has no expectation (bucket served unchecked),
//   - authored-flat / donor / vertex-colour / runtime-tinted models break,
//   - unchecked bytes are written to the persistent cache again.
// Run: node test/texture-gate.test.mjs   (also: node --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const { verdictCandidate, sceneTextureStats, TextureGateError } =
  await import(join(ROOT, 'game/js/texture-gate.js'));
const { MODEL_TEXTURE_EXPECTATIONS, expectationForRepoPath } =
  await import(join(ROOT, 'game/js/model-texture-expectations.js'));
const AC = await import(join(ROOT, 'game/js/asset-config.js'));

const mesh = (material, colorArray = null) => ({
  isMesh: true, material,
  geometry: { attributes: colorArray
    ? { color: { count: colorArray.length / 3, itemSize: 3, array: Float32Array.from(colorArray) } }
    : {} },
});
const sceneOf = (meshes) => ({ scene: { traverse: (fn) => meshes.forEach(fn) } });
const flatPale = () => mesh({ name: 'body', color: { r: 0.96, g: 0.82, b: 0.72 } });
const textured = () => mesh({ name: 'body', map: { isTexture: true, image: {} } });
const RYUSAN = 'roster/mina-ashido/attires/attire1/model-rerig.glb';

test('Ryusan stale textureless bucket copy is rejected, textured repo copy accepted', () => {
  const exp = expectationForRepoPath(RYUSAN);
  assert.equal(exp.kind, 'texture');
  // Bucket stale build: 2 flat pale materials, 0 images (Dec 31 audit).
  const stale = verdictCandidate(exp, sceneOf([flatPale(), flatPale()]), 'ryusan');
  assert.equal(stale.accept, false);
  assert.equal(stale.code, 'textureless-stale');
  // Partial strip (eyes keep a map, body stripped) is also rejected:
  // authoredFlat pale colour must never again call this authored.
  const partial = verdictCandidate(exp,
    sceneOf([textured(), ...Array.from({ length: 9 }, flatPale)]), 'ryusan');
  assert.equal(partial.accept, false, 'partial strip rejected');
  const good = verdictCandidate(exp,
    sceneOf(Array.from({ length: 10 }, textured)), 'ryusan');
  assert.equal(good.accept, true);
});

test('all-white COLOR_0 is not colour; real vertex colour is', () => {
  const exp = expectationForRepoPath(RYUSAN);
  const whiteVc = sceneOf([mesh({ name: 'body', vertexColors: true },
    [1, 1, 1, 1, 1, 1, 1, 1, 1])]);
  assert.equal(sceneTextureStats(whiteVc).vertexColor, 0);
  assert.equal(verdictCandidate(exp, whiteVc, 'ryusan').accept, false);
  const vcExp = expectationForRepoPath('game/assets/stages/nomercy/arena_raw.glb');
  assert.equal(vcExp.kind, 'vertex-color');
  const coloured = sceneOf(Array.from({ length: 61 },
    () => mesh({ name: 'arena', vertexColors: true }, [0.8, 0.2, 0.1, 0.1, 0.2, 0.8])));
  assert.equal(verdictCandidate(vcExp, coloured, 'arena_raw').accept, true);
  const stripped = sceneOf([mesh({ name: 'arena', vertexColors: true }, [1, 1, 1])]);
  assert.equal(verdictCandidate(vcExp, stripped, 'arena_raw').accept, false);
});

test('authored-flat, silhouette, donor and runtime-tinted pass only via registry', () => {
  const flatScene = sceneOf([flatPale(), flatPale()]);
  // Stage living-room: 104 authored-flat prims in repo file.
  const living = expectationForRepoPath('game/assets/stages/cape-house/living-room.glb');
  assert.equal(living.kind, 'authored-flat');
  assert.equal(verdictCandidate(living, flatScene, 'living-room').accept, true);
  // Rin white silhouette: explicit exemption, not a colour guess.
  const rin = expectationForRepoPath('game/assets/models/rin-body-v2.glb');
  assert.equal(rin.kind, 'authored-silhouette');
  assert.equal(verdictCandidate(rin, flatScene, 'rin-body').accept, true);
  // Donor-resolved: in-file textureless is correct, donor resolves at ingest.
  const donor = expectationForRepoPath('game/assets/models/pantera_alt1.glb');
  assert.equal(donor.kind, 'donor-texture');
  assert.equal(verdictCandidate(donor, flatScene, 'pantera_alt1').accept, true);
  // Runtime-tinted template: untextured skin ok, losing ALL authored
  // textures is a stale strip and rejects.
  const tpl = expectationForRepoPath('customization/templates/meshes/technician.glb');
  assert.equal(tpl.kind, 'runtime-tinted');
  assert.equal(verdictCandidate(tpl, flatScene, 'custom').accept, false);
  assert.equal(verdictCandidate(tpl,
    sceneOf([textured(), textured(), flatPale()]), 'custom').accept, true);
  // Unknown path: textureless never guessed authored; textured loads
  // (registry lag must not white-out, CI completeness catches the gap).
  assert.equal(verdictCandidate(null, flatScene, 'mystery').accept, false);
  assert.equal(verdictCandidate(null, sceneOf([textured()]), 'mystery').accept, true);
  // Quarantined never loads, even textured.
  const q = expectationForRepoPath('game/assets/models/torch.glb');
  assert.equal(q.kind, 'quarantined');
  assert.equal(verdictCandidate(q, sceneOf([textured()]), 'torch').accept, false);
});

const glbBytes = (marker) => {
  const b = new Uint8Array(16);
  b.set([0x67, 0x6c, 0x54, 0x46, marker]); // 'glTF' + marker
  return b.buffer;
};
const fakeLoader = {
  async parseAsync(buf) {
    const marker = new Uint8Array(buf)[4];
    if (marker === 1) return sceneOf([flatPale(), flatPale()]); // stale
    return sceneOf(Array.from({ length: 10 }, textured)); // good
  },
};
const fakeFetch = (plan) => async (url) => {
  const hit = Object.entries(plan).find(([k]) => url.includes(k));
  if (!hit || hit[1] === 404) return { ok: false, status: 404, headers: { get: () => null } };
  return { ok: true, status: 200, headers: { get: () => 'model/gltf-binary' },
    arrayBuffer: async () => glbBytes(hit[1]) };
};

test('loadGlbCandidates falls through a stale bucket copy to the repo copy', async () => {
  const url = '../' + RYUSAN; // bundled: local, bucket, jsDelivr
  const cands = AC.resolveAssetCandidates(url);
  assert.equal(cands.length, 3, 'bundled models always keep a jsDelivr candidate');
  const gltf = await AC.loadGlbCandidates(fakeLoader, url, undefined, {
    label: 'ryusan',
    fetchImpl: fakeFetch({ 'workers.dev': 1, 'jsdelivr': 2, 'mina-ashido': 404 }),
  });
  assert.ok(sceneTextureStats(gltf).textured >= 5);
});

test('all candidates textureless fails loud — last candidate gets no free pass', async () => {
  await assert.rejects(
    AC.loadGlbCandidates(fakeLoader, '../' + RYUSAN, undefined, {
      label: 'ryusan',
      fetchImpl: fakeFetch({ 'workers.dev': 1, 'jsdelivr': 1, 'mina-ashido': 1 }),
    }),
    (e) => e instanceof TextureGateError && e.textureGate === true &&
      /TEXTURE GATE/.test(e.message) && /ryusan/.test(e.message));
});

test('every served fighter/stage/weapon path has an expectation; remote-first is checked', () => {
  const assets = read('game/js/assets.js');
  const block = assets.slice(assets.indexOf('MODEL_URLS = {'),
    assets.indexOf('\n};', assets.indexOf('MODEL_URLS = {')));
  const keys = [...block.matchAll(/^\s*'?([\w-]+)'?:\s*'([^']+\.glb)'/gm)]
    .map((m) => ({ key: m[1], url: m[2] }));
  assert.ok(keys.length >= 200, `MODEL_URLS keys parsed: ${keys.length}`);
  const missing = [];
  let remoteFirst = 0;
  for (const { key, url } of keys) {
    const repoPath = AC.repoPathForModelUrl(url);
    if (!expectationForRepoPath(repoPath)) missing.push(`${key} ${repoPath}`);
    const cands = AC.resolveAssetCandidates(url);
    if (AC.candidateKind(cands[0]) === 'remote-bucket') {
      remoteFirst++;
      assert.ok(expectationForRepoPath(repoPath),
        `remote-first ${key} (${repoPath}) must have a texture expectation`);
    }
  }
  assert.deepEqual(missing, [], 'fighter paths missing expectations');
  assert.ok(remoteFirst > 0);
  // Attire-customization override is the served path for its key.
  for (const m of read('game/js/attire-customizations.js')
    .matchAll(/'([\w-]+)':\s*'([^']+\.glb)'/g)) {
    assert.ok(expectationForRepoPath(AC.repoPathForModelUrl(m[2])),
      `override ${m[1]} expectation`);
  }
  const stages = read('game/js/stages.js');
  const stagePaths = new Set();
  for (const m of stages.matchAll(/glb:\s*'([^']+\.glb)'/g)) stagePaths.add(AC.repoPathForModelUrl(m[1]));
  for (const m of stages.matchAll(/\['nm-[\w-]+',\s*'[^']*',\s*'([\w-]+)'/g)) {
    stagePaths.add(`game/assets/stages/nomercy/${m[1]}.glb`);
  }
  const beach = stages.match(/beachProps\s*=\s*\[([\s\S]*?)\];/);
  if (beach) for (const m of beach[1].matchAll(/\['([\w-]+)',/g)) {
    stagePaths.add(`game/assets/stages/cape-beach/${m[1]}.glb`);
  }
  stagePaths.add('game/assets/stages/sunra/mars-sky.glb');
  for (const p of stagePaths) assert.ok(expectationForRepoPath(p), `stage expectation ${p}`);
  const weapons = read('game/js/weapons-inferno-field.js');
  for (const m of weapons.matchAll(/file:\s*'([^']+\.glb)'/g)) {
    assert.ok(expectationForRepoPath(AC.repoPathForModelUrl(m[1])),
      `weapon expectation ${m[1]}`);
  }
  // Parts: hard completeness when catalogs are on disk (texture-gate CI
  // job); the sparse unit-test checkout may not carry them.
  const catalogs = ['customization/PARTS-REGISTRY.json',
    'customization/parts/no-mercy/CATALOG.json',
    'customization/parts/tekken7/CATALOG.json',
    'customization/parts/tekken5/CATALOG.json',
    'customization/parts/defjam/CATALOG.json'];
  let partPaths = 0, partMissing = 0;
  for (const cat of catalogs) {
    if (!existsSync(join(ROOT, cat))) continue;
    for (const part of JSON.parse(read(cat)).parts || []) {
      if (typeof part.glb === 'string' && /\.(glb|gltf)$/i.test(part.glb)) {
        partPaths++;
        if (!expectationForRepoPath(part.glb)) partMissing++;
      }
    }
  }
  if (process.env.WH_TEXTURE_GATE_STRICT_PARTS === '1') {
    assert.equal(partMissing, 0,
      `${partMissing}/${partPaths} part paths missing expectations — run texture_gate.mjs --write`);
  } else if (partPaths) {
    console.log(`texture-gate: parts expectations ${partPaths - partMissing}/${partPaths} ` +
      `(strict in texture-gate CI job)`);
  }
  assert.ok(Object.keys(MODEL_TEXTURE_EXPECTATIONS).length >= 249);
});

test('no loader path bypasses the gate or caches unchecked bytes', () => {
  const assets = read('game/js/assets.js');
  assert.doesNotMatch(assets, /cand !== candidates\[candidates\.length - 1\]/,
    'last-candidate free pass is gone');
  assert.match(assets, /verdictCandidate\(expectation, g, id\)/);
  assert.match(assets, /deleteCachedBuffer\(cand\)/, 'poisoned cache evicted');
  const net = assets.slice(assets.indexOf('const g = await _sharedGLTFLoader().parseAsync(buf, cand);'));
  assert.ok(net.indexOf('verdictCandidate') < net.indexOf('putCachedBuffer(cand, buf)'),
    'cache write only after verdict');
  const ac = read('game/js/asset-config.js');
  assert.match(ac, /verdictCandidate\(expectation, gltf, label\)/,
    'loadGlbCandidates (stages/parts/weapons) is gated');
  assert.match(ac, /looksLikeModel\(buf\)/, 'HTML-as-model still rejected there');
  const stages = read('game/js/stages.js');
  assert.match(stages, /warmFetch\(resolveAssetCandidates\(def\.glb\)\[0\], false\)/,
    'stage preload never caches unchecked GLB bytes');
  const weapons = read('game/js/weapons-inferno-field.js');
  assert.doesNotMatch(weapons, /loader\.loadAsync\(base \+ PROP_DEFS/,
    'weapons no longer bypass candidates/gate');
  assert.match(weapons, /loadGlbCandidates\(loader, PROP_DEFS/);
  const cache = read('game/js/asset-cache.js');
  assert.match(cache, /wh-assets-v2/, 'poisoned v1 cache orphaned');
  assert.match(cache, /deleteCachedBuffer/);
});
