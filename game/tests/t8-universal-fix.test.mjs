// — Muse Cape
import assert from 'node:assert/strict';
import { T8_HELD, T8_COMMUNITY_TOOLS, UNIVERSAL_FIX_STAGES, summarizeT8UniversalFix, assertUniversalFixClaim } from '../js/t8-universal-fix.js';

const s = summarizeT8UniversalFix();
assert.equal(s.frameHeld, '43/43');
assert.equal(T8_HELD.frameDataChars.moves, 6676);
assert.equal(s.assetBytesHeld, 0);
assert.equal(s.tools, 5);
assert.equal(s.automaticStages, 4);
assert.equal(s.totalStages, 5);
assert.equal(s.autoFixCustomBody, false);
for (const t of T8_COMMUNITY_TOOLS) { assert.ok(t.url.startsWith('https://')); assert.ok(t.needs.length > 0); }
assert.equal(UNIVERSAL_FIX_STAGES.at(-1).automatic, false);
assert.throws(() => assertUniversalFixClaim({ t8FullyExtractedInHand: true }), /held 0/);
assert.throws(() => assertUniversalFixClaim({ t8SkeletonAutoFixesCustomBody: true }), /WH topology/);
assert.throws(() => assertUniversalFixClaim({ genericFallbackMove: true }), /banned/);
assert.equal(assertUniversalFixClaim({}), true);
console.log(`t8-universal-fix PASS frame=${s.frameHeld} assetBytes=${s.assetBytesHeld} tools=${s.tools} automatic=${s.automaticStages}/${s.totalStages}`);
