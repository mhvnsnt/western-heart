// Verify-clean-all gate — Muse Cape, 2026-12-25.
// Structural truth only: URL/file/GLB parse. Dynamic clean + bake stay gated.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync(new URL('../data/verify-clean-all.json', import.meta.url)));
assert.equal(reg.denominator, 83);
assert.equal(reg.fighters.length, 83);
assert.equal(reg.summary.urlResolves, 83, 'every fighter model URL resolves');
assert.equal(reg.summary.fileExists, 83, 'every model file exists in repo');
assert.equal(reg.summary.glbMagicOk, 83);
assert.equal(reg.summary.skinned, 83);
assert.equal(reg.summary.jointsGte20, 83);
for (const f of reg.fighters) {
  assert.ok(f.url && f.repoPath && f.size > 10000, `${f.id} model present`);
  assert.ok(f.structural.skinned && f.structural.hasUV && f.structural.hasWeights, `${f.id} skinned/UV/weights`);
  assert.ok(f.defect.length > 10, `${f.id} defect/next step named`);
  assert.equal(f.dynamicClean, 'not-proven-in-engine', `${f.id} no fake dynamic-clean claim`);
}
const cats = {};
for (const f of reg.fighters) cats[f.category] = (cats[f.category] || 0) + 1;
assert.deepEqual(cats, { approved_bake_candidate: 1, unverified_not_approved_bake_held: 49, not_fully_approved_bake_held: 2, broken_or_unresolved_fix_owed: 31 });
console.log('verify-clean-all PASS 83/83 structural, dynamic-clean not claimed');
