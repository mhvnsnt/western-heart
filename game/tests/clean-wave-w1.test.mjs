import assert from 'node:assert';
import fs from 'node:fs';
const a=JSON.parse(fs.readFileSync(new URL('../data/clean-wave-w1-20261226.json',import.meta.url)));
assert.equal(a.fighters.length,10);
for(const f of a.fighters){assert.match(f.proofSha256,/^[0-9a-f]{64}$/);assert.equal(f.dynamicClean,'not-proven-in-engine');}
console.log('clean-wave-w1 PASS fighters=10 dynamicCleanClaimed=0');
