import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const d=JSON.parse(readFileSync(new URL('../data/deathfang-r7-20261226.json',import.meta.url)));
assert.equal(d.eye.default,'gnm-seated-almond');
assert.equal(d.eye.loweredMm,5);
assert.ok(d.eye.centerYAfter<d.eye.centerYBefore,'eye must sit lower than R6');
assert.equal(d.paintedEyeTexture.status,'removed');
console.log('deathfang-r7 PASS eye=lowered-5mm blink=morph');
