import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limitForJoint, auditFlexAngles, clampSwingTwist, axisAngleQ, angleDegOfQ }
  from '../game/js/joint-limits.js';

test('bone names resolve across WH naming schemes', () => {
  assert.equal(limitForJoint('LeftForeArm').flex[1], 150);
  assert.equal(limitForJoint('mixamorig:RightLeg').flex[1], 140);
  assert.equal(limitForJoint('LeftHandIndex2').flex[1], 105);
  assert.equal(limitForJoint('RightHandThumb1').flex[1], 60);
  assert.equal(limitForJoint('LeftUpLeg').twist, 45);
  assert.equal(limitForJoint('HairStrand7'), null);
});

test('per-model override wins, field by field (own rig, own limits)', () => {
  const lim = limitForJoint('LeftLeg', { LeftLeg: { flex: [-2, 120] } });
  assert.deepEqual(lim.flex, [-2, 120]);
  assert.equal(lim.twist, 10); // untouched fields keep the class row
  assert.equal(lim.source, 'per-model');
});

test('audit names hinge violations with excess (ankle/knee defect gate)', () => {
  const v = auditFlexAngles({ LeftLeg: -25, RightForeArm: 100, LeftHandMiddle3: 95 });
  assert.equal(v.length, 2);
  assert.equal(v[0].bone, 'LeftLeg'); assert.equal(v[0].excess, 20);
  assert.equal(v[1].bone, 'LeftHandMiddle3'); assert.equal(v[1].excess, 20);
});

test('twist clamp: 120deg twist on a 45deg-twist joint clamps to 45', () => {
  const q = axisAngleQ([1, 0, 0], 120);
  const out = clampSwingTwist(q, [1, 0, 0], limitForJoint('LeftUpLeg'));
  assert.ok(Math.abs(angleDegOfQ(out) - 45) < 0.01, angleDegOfQ(out));
});

test('swing cone clamp: 90deg swing on neck (cone 40) clamps to 40', () => {
  const q = axisAngleQ([0, 0, 1], 90); // swing about z, bone axis x
  const out = clampSwingTwist(q, [1, 0, 0], limitForJoint('Neck'));
  assert.ok(Math.abs(angleDegOfQ(out) - 40) < 0.01, angleDegOfQ(out));
});

test('inside-limit pose is untouched', () => {
  const q = axisAngleQ([1, 0, 0], 30);
  const out = clampSwingTwist(q, [1, 0, 0], limitForJoint('LeftUpLeg'));
  assert.ok(Math.abs(angleDegOfQ(out) - 30) < 0.01);
});
