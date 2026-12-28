import { readFileSync, existsSync, statSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/rig-fix-r4-20261226.json', import.meta.url)));
for (const name of ['dorowani', 'charger', 'diablo']) {
  const f = reg.fighters[name];
  const p = new URL('../../' + f.path, import.meta.url);
  assert.ok(existsSync(p), name + ' GLB exists');
  assert.equal(statSync(p).size, f.bytes, name + ' byte size matches registry');
  const head = readFileSync(p).subarray(0, 4).toString();
  assert.equal(head, 'glTF', name + ' GLB magic');
}
assert.equal(reg.fighters.deathfang.modelPushedByThisLane, false);
assert.ok(reg.fighters.dorowani.seamSeparationP99Mm[1] < reg.fighters.dorowani.seamSeparationP99Mm[0]);
assert.ok(reg.fighters.charger.idleStrainP95[1] < reg.fighters.charger.idleStrainP95[0]);
assert.ok(reg.fighters.diablo.idleStrainP95R2R3R4[2] < reg.fighters.diablo.idleStrainP95R2R3R4[1]);
console.log('rig-fix-r4 PASS fighters=3 deathfang=coordinated-not-overwritten');
