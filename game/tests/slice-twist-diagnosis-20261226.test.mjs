import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Slice restored-perfect gate (2026-12-26): candidate owner-rejected and
// withdrawn; locked perfect base byte-identical; no straightening shipped.
const reg = JSON.parse(readFileSync(new URL('../data/slice-twist-diagnosis-20261226.json', import.meta.url)));
assert.equal(reg.status, 'CANDIDATE-REJECTED-RESTORED-PERFECT-BASE');
assert.equal(reg.rejectedCandidate.ownerRejected, true);
assert.equal(reg.rejectedCandidate.shipped, false);
assert.equal(reg.base.modified, false);
assert.equal(reg.base.restored, true);
const lock = JSON.parse(readFileSync(new URL('../data/slice-approved-lock.json', import.meta.url)));
assert.equal(reg.base.sha256, lock.sha256, 'registry base hash must match approved lock');
assert.equal(reg.base.path, lock.path);
const glb = readFileSync(new URL('../../' + lock.path, import.meta.url));
assert.equal(glb.length, lock.bytes, 'Slice locked byte size changed');
assert.equal(createHash('sha256').update(glb).digest('hex'), lock.sha256,
  'Slice approved GLB hash changed - rejected candidate must never touch perfect base');
// Diagnosis honesty: arms level/straight; twist is approved bind torso turn.
assert.equal(reg.diagnosis.skeletonBind.shoulderJointLineYawDeg, 0);
assert.equal(reg.diagnosis.skeletonBind.elbowHeightLeft, reg.diagnosis.skeletonBind.elbowHeightRight);
assert.equal(reg.diagnosis.skeletonBind.handHeightLeft, reg.diagnosis.skeletonBind.handHeightRight);
assert.ok(reg.diagnosis.meshBind.segmentFacingYawDeg.skull >= 40);
for (const p of reg.proof) assert.ok(existsSync(new URL('../../' + p, import.meta.url)), 'missing proof ' + p);
// Rejected candidate artifacts must stay out.
for (const p of ['docs/proof/slice-twist/slice-candidate-front.png',
                 'docs/proof/slice-twist/slice-candidate-back.png',
                 'tools/slice-twist/slice_twist_candidate.py']) {
  assert.ok(!existsSync(new URL('../../' + p, import.meta.url)), 'rejected candidate artifact present: ' + p);
}
console.log('slice-restored-perfect PASS base sha256=' + lock.sha256.slice(0, 12) + ' candidate=rejected-withdrawn');
