import { readFileSync, existsSync, statSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/charger-diablo-stance-20261226.json', import.meta.url)));
for (const name of ['charger', 'diablo']) {
  const f = reg.fighters[name];
  const p = new URL('../../' + f.path, import.meta.url);
  assert.ok(existsSync(p), name + ' GLB exists');
  assert.equal(statSync(p).size, f.bytes, name + ' byte size matches registry');
  const buf = readFileSync(p);
  assert.equal(buf.subarray(0, 4).toString(), 'glTF', name + ' GLB magic');
  const ln = buf.readUInt32LE(12);
  const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
  const clip = g.animations.find(a => a.name === f.clip);
  assert.ok(clip, name + ' stance clip present: ' + f.clip);
  assert.equal(clip.channels.length, 22, name + ' stance channels 21 rot + 1 hips translation');
  assert.ok(f.leadHandFwdM > 0.4, name + ' lead hand forward guard');
  assert.ok(f.footStaggerM > 0.6, name + ' staggered fighting feet');
  assert.equal(f.yminAfter, 0, name + ' grounded');
  for (const proof of f.proof) assert.ok(existsSync(new URL('../../' + proof, import.meta.url)), proof + ' exists');
}
console.log('charger-diablo-stance PASS fighters=2');
// — Muse Cape
