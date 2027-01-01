// Model clean-wave queue gate — Muse Cape, 2026-12-25.
// Locks exact denominators; dynamic clean / bake cannot be inflated here.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const q = JSON.parse(readFileSync(new URL('../data/model-clean-wave-queue.json', import.meta.url)));
assert.equal(q.denominators.fighters, 83);
assert.equal(q.denominators.selectable, '84/84');
assert.equal(q.denominators.modelResolveParseSkinned, '83/83');
assert.equal(q.denominators.broken, 31);
assert.equal(q.denominators.unverifiedStructurallyVerified, '49/49');
assert.equal(q.denominators.tangentMain, '0/83');
assert.equal(q.fighters.length, 83);
assert.equal(new Set(q.fighters.map(f => f.id)).size, 83, 'unique fighters');
const waves = {}; const cats = {};
for (const f of q.fighters) {
  waves[f.wave] = (waves[f.wave] || 0) + 1;
  cats[f.category] = (cats[f.category] || 0) + 1;
  assert.ok(f.repoPath && f.size > 10000 && f.nextAction.length > 20, `${f.id} queued`);
  assert.equal(f.dynamicClean, 'not-proven-in-engine-this-lane', `${f.id} no fake clean`);
  if (f.id !== 'rin') assert.equal(f.bakeAllowed, false, `${f.id} bake held`);
}
assert.deepEqual(cats, { approved_bake_candidate: 1, unverified_not_approved_bake_held: 49, not_fully_approved_bake_held: 2, broken_or_unresolved_fix_owed: 31 });
assert.equal(waves['W1-deep-refit-recapture'], 9);
assert.equal(waves['W2-spec-only'], 2);
assert.equal(waves['W6-unverified-dynamic'], 49);
assert.equal(q.trailingBytes18.length, 18);
assert.match(q.approvedBase.rin, /eb17f233/);
console.log('model-clean-wave PASS 83 queued, broken31, unverified49, tangent0/83, bake Rin-only');
