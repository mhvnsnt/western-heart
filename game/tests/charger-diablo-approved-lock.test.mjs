import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Charger + Diablo OWNER-APPROVED BAKED LOCK 2026-12-27. Exact bytes or FAIL.
for (const id of ['charger','diablo']) {
  const lock = JSON.parse(readFileSync(new URL(`../data/${id}-approved-lock.json`, import.meta.url)));
  assert.equal(lock.status, 'OWNER-APPROVED-BAKED-LOCKED');
  const glb = readFileSync(new URL('../../' + lock.path, import.meta.url));
  assert.equal(glb.length, lock.bytes, id + ' locked byte size changed');
  const sha = createHash('sha256').update(glb).digest('hex');
  assert.equal(sha, lock.sha256, id + ' approved GLB hash changed - regression blocked');
  console.log(id + '-approved-lock PASS sha256=' + sha.slice(0,12));
}
