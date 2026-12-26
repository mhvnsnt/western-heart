import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const d=JSON.parse(readFileSync(new URL('../data/deathfang-r6-20261226.json',import.meta.url)));
assert.equal(d.paintedEyeTexture.status,'removed');
assert.equal(d.paintedEyeTexture.coreAfter.white,0,'painted white must stay removed');
assert.equal(d.paintedEyeTexture.coreAfter.darkNeutral,0,'painted outline must stay removed');
assert.equal(d.paintedEyeTexture.coreAfter.redIris,0,'painted iris must stay removed');
assert.ok(d.paintedEyeTexture.coreBefore.white>0);
assert.equal(d.eye.default,'gnm-seated-almond');
console.log('deathfang-r6 PASS paintedEye=removed coreAnomalies=0');
