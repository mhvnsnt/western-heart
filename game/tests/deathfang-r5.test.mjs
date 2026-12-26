import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const d=JSON.parse(readFileSync(new URL('../data/deathfang-r5-20261226.json',import.meta.url)));
assert.equal(d.eye.default,'gnm-seated-almond');
assert.ok(d.eye.corneaProudMm<=4,'eye must stay seated, not cartoon-proud');
assert.ok(d.eye.radiusM<d.r4Rejected.radiusM);
assert.ok(d.eye.blink.includes('morph'));
console.log('deathfang-r5 PASS eye=seated-almond blink=morph');
