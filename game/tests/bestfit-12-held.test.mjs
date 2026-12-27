import assert from "node:assert";
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("../data/bestfit-12-held-20261227.json", import.meta.url), "utf8"));
assert.equal(d.need_count, 19);
assert.equal(d.picks.length, 12);
assert.equal(d.left_open.length, 7);
assert.equal(d.picks.length + d.left_open.length, 19);
const fighters = [...d.picks.map(p => p.fighter), ...d.left_open.map(p => p.fighter)];
assert.equal(new Set(fighters).size, 19, "every fighter exactly once");
assert.ok(!fighters.includes("Onyx"), "Onyx took Eliza");
const bases = d.picks.map(p => p.base);
assert.equal(new Set(bases).size, 12, "12 distinct bases, no sharing");
assert.deepEqual([...bases].sort(), [...d.held_bases_used].sort());
for (const p of d.picks) { assert.ok(p.why.length > 20); assert.ok(p.runner_up); }
for (const p of d.left_open) assert.ok(p.future_pool);
assert.equal(d.assignment_locked, false, "proposal until V approves");
assert.ok(d.signature.includes("Muse Cape"));
console.log(`bestfit-12-held PASS picks=12 leftOpen=7 distinctBases=12 locked=false`);
