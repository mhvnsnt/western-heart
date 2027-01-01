import assert from 'node:assert';import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync(new URL('../data/all-characters-status-20261227.json',import.meta.url)));
assert.equal(r.fighters,84);assert.deepEqual(r.dynamic_clean,[19,84]);assert.deepEqual(r.perfected,[0,84]);
assert.equal(r.picks12.rows_wired+r.picks12.rows_unmapped,r.picks12.rows_total);
assert.equal(r.all_fixed,false);assert.equal(r.all_animations_wired,false);
console.log('all-characters-status PASS fighters=84 clean=19/84 perfected=0/84 unmapped12=881 left7=0/7');
