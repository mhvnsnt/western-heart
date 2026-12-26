import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
// Slice twist diagnosis gate (2026-12-26): the owner-approved locked base must
// be byte-identical, and the straightened candidate stays a labelled
// pose-correction layer awaiting owner verdict — never baked in silently.
const reg = JSON.parse(readFileSync(new URL('../data/slice-twist-diagnosis-20261226.json', import.meta.url)));
assert.equal(reg.status, 'CANDIDATE-AWAITING-OWNER-VERDICT');
assert.equal(reg.base.modified, false);
const lock = JSON.parse(readFileSync(new URL('../data/slice-approved-lock.json', import.meta.url)));
assert.equal(reg.base.sha256, lock.sha256, 'registry base hash must match the approved lock');
assert.equal(reg.base.path, lock.path);
const glb = readFileSync(new URL('../../' + lock.path, import.meta.url));
assert.equal(glb.length, lock.bytes, 'slice locked byte size changed');
assert.equal(createHash('sha256').update(glb).digest('hex'), lock.sha256,
  'slice approved GLB hash changed - twist candidate must not touch the locked base');
// Measured diagnosis stays honest: skeleton clean, mesh twisted, candidate straighter.
assert.equal(reg.skeletonBind.shoulderJointLineYawDeg, 0);
assert.equal(reg.skeletonBind.hipJointLineYawDeg, 0);
assert.ok(reg.meshBindBefore.segmentFacingYawDeg.skull >= 40, 'skull twist measurement missing');
assert.ok(reg.meshBindBefore.segmentFacingYawDeg.waist >= 40, 'waist twist measurement missing');
assert.ok(Math.abs(reg.candidate.meshAfter.segmentFacingYawDeg.skull) <= 4, 'candidate head not straight');
assert.ok(Math.abs(reg.candidate.meshAfter.meshCentroidLineYawDeg.shoulder) <= 2, 'candidate shoulder line not straight');
const corr = reg.candidate.correctionYawDegAboutWorldY;
assert.equal(corr.Hips + corr.Spine + corr.Spine1 + corr.Spine2, -50, 'spine correction total drifted');
assert.equal(corr.LeftShoulder, 50); assert.equal(corr.RightShoulder, 50);
for (const p of reg.candidate.proof) {
  assert.ok(existsSync(new URL('../../' + p, import.meta.url)), 'missing proof ' + p);
}
console.log('slice-twist-diagnosis PASS base sha256=' + lock.sha256.slice(0, 12) + ' candidate awaiting owner verdict');
