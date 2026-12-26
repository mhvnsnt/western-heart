import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Slice OWNER-APPROVED PERFECT 2026-12-26. Bake-lock: exact bytes or FAIL.
// Do not edit the GLB or this hash without explicit owner instruction naming Slice.
const lock = JSON.parse(readFileSync(new URL('../data/slice-approved-lock.json', import.meta.url)));
assert.equal(lock.status, 'OWNER-APPROVED-PERFECT-LOCKED');
const glb = readFileSync(new URL('../../' + lock.path, import.meta.url));
assert.equal(glb.length, lock.bytes, 'slice locked byte size changed');
const sha = createHash('sha256').update(glb).digest('hex');
assert.equal(sha, lock.sha256, 'slice approved GLB hash changed - regression blocked');
console.log('slice-approved-lock PASS sha256=' + sha.slice(0, 12));
