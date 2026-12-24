import assert from 'node:assert';
import { T8_HELD, T8_PULL_ROUTE, NONFIGHT_ANIM_SLOTS, nonfightCoverage, assertNoT8BytesClaimed } from '../js/t8-story-prefight.js';
assert.equal(T8_HELD.clipMaps.held, 8);
assert.ok(assertNoT8BytesClaimed(), 'T8 mesh/cutscene/prefight bytes honestly 0');
assert.ok(T8_PULL_ROUTE.length >= 5);
const c = nonfightCoverage();
assert.equal(c.total, 10); assert.equal(c.wired + c.partial + c['missing-bytes'], 10);
assert.ok(NONFIGHT_ANIM_SLOTS.every(s => s.held && s.status));
console.log('t8-story-prefight PASS', c);
