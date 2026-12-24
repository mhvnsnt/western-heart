import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync(new URL('../data/bake-approved-only.json',import.meta.url)));
test('bake approved only',()=>{assert.equal(d.denominator,83);assert.deepEqual(d.approvedBake,['rin']);assert.ok(d.fighters.every(f=>f.bakeAllowed===(f.id==='rin')));assert.ok(d.fighters.every(f=>f.runtimeNotBaked.includes('ooze')));});
