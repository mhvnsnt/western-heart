import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/dorowani-stance-card-20261227.json', import.meta.url)));
for (const [path, bytes, sha256] of [[reg.glb.path, reg.glb.bytes, reg.glb.sha256],[reg.card.path, reg.card.bytes, reg.card.sha256]]) {
  const buf = readFileSync(new URL('../../' + path, import.meta.url));
  assert.equal(buf.length, bytes, path + ' byte size changed');
  assert.equal(createHash('sha256').update(buf).digest('hex'), sha256, path + ' hash changed');
}
assert.ok(reg.handsAfter.left[1] > 0.70 && reg.handsAfter.right[1] > 0.70, 'guard hands must stay raised');
assert.ok(reg.capsuleClearanceWorstM > 0, 'stance capsule clearance must stay positive');
assert.equal(reg.armLegBleedGt15, 0); assert.equal(reg.zeroQuatKeys, 0);
console.log('dorowani-stance-card PASS glb=' + reg.glb.sha256.slice(0,12) + ' card=' + reg.card.sha256.slice(0,12));
