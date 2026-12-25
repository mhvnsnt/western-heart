import assert from 'node:assert';
import { HYPERBOLIC_ARENA_CANDIDATES, HYPERBOLIC_SEARCH_DENOMINATOR, assertHyperbolicCandidates } from '../js/hyperbolic-arena-candidates.js';
assert.equal(HYPERBOLIC_ARENA_CANDIDATES.length, 7);
assert.equal(HYPERBOLIC_ARENA_CANDIDATES[0].id, 'sparking-zero-map006');
assert.equal(HYPERBOLIC_SEARCH_DENOMINATOR.wireCandidateNow, 'dbxv2-sdbh-world-mission-fbx');
assert.equal(HYPERBOLIC_SEARCH_DENOMINATOR.extractedDownloadableActualGame, 3);
assert.equal(HYPERBOLIC_SEARCH_DENOMINATOR.bytesHeld, 0);
assert.ok(HYPERBOLIC_ARENA_CANDIDATES.every(c => c.bytesHeld === 0), 'honest 0 held until pull lands');
assertHyperbolicCandidates();
console.log('hyperbolic-arena-candidates PASS');
// — Muse Cape
