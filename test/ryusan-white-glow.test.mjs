// Ryusan white-glow regression (2026-12-31): stale textureless remote
// bucket copy must never win over the textured repo model.
// Strengthened by the permanent texture gate (same day): bundled
// candidates are [local, bucket, jsDelivr], every candidate is
// verdict-gated, and the last candidate gets no free pass.
// Full gate coverage: test/texture-gate.test.mjs.
import assert from 'node:assert';
import { SHELL_BUNDLED_MODELS, resolveAssetCandidates } from '../game/js/asset-config.js';
import { verdictCandidate } from '../game/js/texture-gate.js';
import { expectationForRepoPath } from '../game/js/model-texture-expectations.js';

const RYUSAN = 'roster/mina-ashido/attires/attire1/model-rerig.glb';
assert.ok(SHELL_BUNDLED_MODELS.includes(RYUSAN), 'ryusan model bundled (local-first)');
const cands = resolveAssetCandidates('../' + RYUSAN);
assert.ok(cands[0].endsWith(RYUSAN) && !cands[0].includes('workers.dev'),
  `repo copy first, got ${cands[0]}`);
assert.ok(cands.some((c) => c.includes('jsdelivr')),
  'jsDelivr final candidate: rejected bucket copy falls through, never last-accepted');

const sceneOf = (meshes) => ({ scene: { traverse: (fn) => meshes.forEach(fn) } });
const flat = { isMesh: true, material: { name: 'body' }, geometry: { attributes: {} } };
const textured = { isMesh: true, material: { name: 'body', map: { isTexture: true, image: {} } },
  geometry: { attributes: {} } };
const exp = expectationForRepoPath(RYUSAN);
assert.equal(verdictCandidate(exp, sceneOf([flat, flat]), 'ryusan').accept, false,
  'stale bucket build rejected');
assert.equal(verdictCandidate(exp,
  sceneOf(Array.from({ length: 10 }, () => textured)), 'ryusan').accept, true,
  'textured repo build accepted');
assert.equal(verdictCandidate(exp, sceneOf([]), 'ryusan').accept, false,
  'empty scene rejected, not waved through');
console.log('ryusan-white-glow: PASS');
