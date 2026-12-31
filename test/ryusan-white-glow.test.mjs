// Ryusan white-glow regression (2026-12-31): stale textureless remote
// bucket copy must never win over the textured repo model.
import assert from 'node:assert';
import { SHELL_BUNDLED_MODELS, resolveAssetCandidates } from '../game/js/asset-config.js';

const RYUSAN = 'roster/mina-ashido/attires/attire1/model-rerig.glb';
assert.ok(SHELL_BUNDLED_MODELS.includes(RYUSAN), 'ryusan model bundled (local-first)');
const cands = resolveAssetCandidates('../' + RYUSAN);
assert.ok(cands[0].endsWith(RYUSAN) && !cands[0].includes('workers.dev'),
  `repo copy first, got ${cands[0]}`);

// isTexturelessCandidate logic mirror (assets.js imports three; the
// predicate itself is pure scene traversal — keep in sync).
function isTexturelessCandidate(gltf) {
  let meshes = 0, textured = 0;
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    meshes++;
    for (const m of [].concat(o.material)) {
      if (m && (m.map || (m.vertexColors && o.geometry && o.geometry.attributes.color))) textured++;
    }
  });
  return meshes > 0 && textured === 0;
}
const sceneOf = (meshes) => ({ scene: { traverse: (fn) => meshes.forEach(fn) } });
const flat = { isMesh: true, material: { name: 'body' }, geometry: { attributes: {} } };
const textured = { isMesh: true, material: { name: 'body', map: {} }, geometry: { attributes: {} } };
assert.equal(isTexturelessCandidate(sceneOf([flat, flat])), true, 'stale bucket build rejected');
assert.equal(isTexturelessCandidate(sceneOf([flat, textured])), false, 'textured repo build accepted');
assert.equal(isTexturelessCandidate(sceneOf([])), false, 'empty scene not rejected here');
console.log('ryusan-white-glow: PASS');
