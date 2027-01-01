import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
const reg = JSON.parse(readFileSync(new URL('../data/roster-regate-actual-20261228.json', import.meta.url)));
assert.equal(reg.denominator, 84);
assert.equal(reg.measured, 84);
assert.equal(reg.fighters.length, 84);
assert.equal(reg.summary.provenClean, 20);
assert.equal(reg.summary.failed, 64);
assert.equal(reg.summary.perfected, 0);
assert.equal(reg.clean.length, 20);
assert.ok(reg.clean.includes('okashii-gyoza'), 'okashii-gyoza passes first dynamic gate');
assert.equal(reg.summary.candidatesPassed.length, 1);
assert.equal(reg.summary.candidatesFailed.length, 19);
for (const f of reg.fighters) {
  assert.equal(f.clean, !f.fails.length && !f.missingClips.length, f.id);
}
const doro = reg.fighters.find((f) => f.id === 'dorowani');
assert.equal(doro.clean, false, 'dorowani not dynamic-clean yet');
assert.deepEqual(doro.clips.stance.fails, [], 'dorowani main-model stance passes');
assert.equal(reg.dorowani.modelSha256, '848203a7a7b58c9957a5940c191ce844473732ce3bafada8eef307b188e792cf');
assert.equal(reg.dorowani.frames, 117);
assert.ok(existsSync(new URL('../../docs/proof/dorowani-moving-20261228/dorowani-moving.mp4', import.meta.url)));
console.log('roster-regate-actual PASS measured=84 clean=20 failed=64 perfected=0 dorowani-stance-pass');
