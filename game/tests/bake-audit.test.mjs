import assert from 'node:assert';import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync(new URL('../data/bake-audit.json',import.meta.url)));
assert.equal(d.summary.fighters,83);assert.equal(d.summary.bakeCandidate,1);
assert.ok(d.runtimeNotBaked.includes('ooze')&&d.runtimeNotBaked.includes('aura'));
assert.ok(!d.bakeIntoModel.includes('ooze'));
for(const f of d.fighters) for(const k of d.bakeIntoModel) assert.ok(k in f.bakeChecklist,f.id+' '+k);
console.log('bake-audit PASS',d.summary);
