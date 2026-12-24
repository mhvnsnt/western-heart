import assert from 'node:assert';
import { QUALITY_FLOOR, LOD_CHAIN, BAKE_REGISTRY, assertQuality, lodForScreenHeight }
  from '../js/quality-lock.js';
assert.equal(QUALITY_FLOOR.locked, true);
assert.equal(QUALITY_FLOOR.ownerInstructionRequired, true);
assert.equal(QUALITY_FLOOR.proofTrisPerFighterMin, 350000);
assert.equal(QUALITY_FLOOR.texturePx, 4096);
assert.equal(LOD_CHAIN[0].targetTris, null); // LOD0 source untouched
assert.equal(lodForScreenHeight(720).lod, 1); // close-up never below LOD1
assert.equal(lodForScreenHeight(360).lod, 2);
assert.equal(lodForScreenHeight(100).lod, 3);
// Rin approved candidate: bake; Zui not approved: manifest/runtime only.
assert.equal(BAKE_REGISTRY.rin.approvedCandidate, true);
assert.match(BAKE_REGISTRY.rin.bake, /quality-manifest-v2/);
assert.equal(BAKE_REGISTRY.zui.approvedCandidate, false);
assert.match(BAKE_REGISTRY.zui.bake, /manifest\+runtime-lock-only/);
// Gate passes at floor, fails on the exact degraded proof that dropped.
const good = { proofTrisPerFighter: 420000, texturePx: 4096, ssaa: 2,
  mipChain: true, normalMap: true, ormMap: true, perPixelInterpolation: true,
  pointSplat: false, cardImage: false };
assert.equal(assertQuality(good), true);
assert.throws(() => assertQuality({ ...good, proofTrisPerFighter: 32180 }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, texturePx: 1024 }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, normalMap: false }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, pointSplat: true }), /QUALITY GATE FAIL/);
// Seam law: hemisphere-line defect must FAIL the gate.
assert.equal(QUALITY_FLOOR.seamAwareDecimation, true);
assert.equal(QUALITY_FLOOR.crossSeamMergesMax, 0);
assert.throws(() => assertQuality({ ...good, crossSeamMerges: 1 }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, seamAwareDecimation: false }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, tangentSource: 'default' }), /QUALITY GATE FAIL/);
assert.throws(() => assertQuality({ ...good, trilinearMips: false }), /QUALITY GATE FAIL/);
console.log('quality-lock PASS floor', QUALITY_FLOOR.proofTrisPerFighterMin,
  'tris/fighter', QUALITY_FLOOR.texturePx + 'px textures, bake rin only');
