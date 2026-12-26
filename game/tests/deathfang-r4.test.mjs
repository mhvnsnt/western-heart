import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const d=JSON.parse(readFileSync(new URL('../data/deathfang-r4-20261226.json',import.meta.url)));
assert.equal(d.eye.default,'gnm'); assert.deepEqual(d.eye.joints,['LeftEye','RightEye']);
assert.ok(d.eye.proceduralFormSaved.includes('eye-form')); assert.ok(d.arms.maxWeightAfter>d.arms.maxWeightBefore);
console.log('deathfang-r4 PASS eye=gnm form=saved');
