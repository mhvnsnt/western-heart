// Lane B bf-unchanged staged data sanity (2026-12-27) — Muse Cape (lane B)
import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert';
const d = JSON.parse(readFileSync(new URL('../data/lane-b-bf-unchanged-20261227.json', import.meta.url)));
const ids = Object.keys(d.fighters);
assert.equal(ids.length, 12);
for (const [id, r] of Object.entries(d.fighters)) {
  assert.ok(r.after.guard.tris15 < r.before.guard.tris15, id + ' guard improves');
  assert.ok(r.after.stance.tris15 < r.before.stance.tris15, id + ' stance improves');
  assert.equal(r.bleedIncompatibleMassAfter, 0, id + ' bleed zero');
  assert.deepEqual(r.coreZeroMassAfter, [], id + ' no core zero-mass');
  assert.ok(Object.values(r.preservedVsPlainSource).every(Boolean), id + ' geometry/uv/tex/skeleton preserved');
  assert.equal(r.staged.joints, 58, id + ' 58 joints decode-verified');
  assert.ok(Math.abs(r.staged.weightSumMin - 1) < 0.01 && Math.abs(r.staged.weightSumMax - 1) < 0.01, id + ' weights normalized');
}
console.log('lane-b-bf-unchanged data OK', ids.length);
