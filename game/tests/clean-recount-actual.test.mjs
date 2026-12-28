import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const reg = JSON.parse(readFileSync(new URL('../data/clean-recount-actual-20261227.json', import.meta.url)));
assert.equal(reg.denominator, 84);
assert.equal(reg.fighters.length, 84);
assert.equal(reg.summary.provenCleanUnchanged, 19);
assert.equal(reg.summary.failedModelChangedCandidates, 19);
assert.equal(reg.summary.failedModelUnchanged, 45);
assert.equal(reg.summary.newNeverGated, 1);
assert.equal(reg.summary.ceilingIfAllCandidatesPass, 39);
assert.equal(reg.clean19.length, 19);
assert.equal(reg.candidates.length, 20);
for (const f of reg.fighters) {
  assert.ok(f.path && f.size > 0 && f.joints >= 20, f.id);
  assert.ok(f.hasUV && f.hasWeights, f.id);
  if (f.category === 'proven_clean_model_unchanged') assert.equal(f.modelCommitsSinceGate, 0, f.id);
}
console.log('clean-recount-actual PASS fighters=84 proven=19 candidates=20 failedUnchanged=45 ceiling=39');
