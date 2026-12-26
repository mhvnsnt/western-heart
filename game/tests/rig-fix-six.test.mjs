import { readFileSync, existsSync, statSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/rig-fix-six-20261226.json', import.meta.url)));
assert.equal(reg.fighters.length, 6);
assert.equal(reg.dynamicCleanClaimed, 0);
for (const f of reg.fighters) {
  const glb = new URL('../../' + f.path, import.meta.url);
  assert.ok(existsSync(glb), f.id + ' glb exists');
  const head = readFileSync(glb).subarray(0, 4).toString();
  assert.equal(head, 'glTF', f.id + ' glb magic');
  assert.ok(statSync(glb).size > 1000000, f.id + ' glb size');
  assert.ok(existsSync(new URL('../../' + f.proof, import.meta.url)), f.id + ' proof exists');
}
console.log('rig-fix-six PASS fighters=6 dynamicCleanClaimed=0');
