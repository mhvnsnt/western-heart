import { readFileSync, existsSync, statSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/dorowani-r5-20261226.json', import.meta.url)));
const p = new URL('../../' + reg.path, import.meta.url);
assert.ok(existsSync(p), 'dorowani GLB exists');
assert.equal(statSync(p).size, reg.bytes, 'dorowani byte size matches registry');
assert.equal(readFileSync(p).subarray(0, 4).toString(), 'glTF', 'dorowani GLB magic');
assert.ok(reg.gateR4toR5.strainP95F36[1] < reg.gateR4toR5.strainP95F36[0], 'f36 strain p95 improved vs R4');
assert.ok(reg.gateR4toR5.strainGt15F36[1] < reg.gateR4toR5.strainGt15F36[0], 'f36 frac>1.5 improved vs R4');
for (const r of ['arm', 'torso', 'pelvisHip', 'leg', 'shellTail']) {
  assert.ok(reg.gateR4toR5.regionP95F36[r][1] < reg.gateR4toR5.regionP95F36[r][0], r + ' region p95 improved vs R4');
}
assert.equal(reg.gateR4toR5.seamSeparationP99Mm[1], 0, 'seam separation stays 0');
assert.ok(reg.topology.trisAfter < reg.topology.trisBefore, 'degenerate/duplicate tris removed');
console.log('dorowani-r5 PASS');
