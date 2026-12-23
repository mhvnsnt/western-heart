import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyKnockdown, groundStateOrder, getupLean, getupClip,
         walkSelect, GETUP_SEC } from '../game/js/knockdown-select.js';

test('knockdown flag knocks down on normal hit, not only counter', () => {
  const kd = classifyKnockdown({ knockdown: true, knock: 3, level: 'mid' }, { counter: false });
  assert.equal(kd.state, 'knockdown');
  assert.equal(kd.kind, 'knockdown');
  assert.ok(kd.vy < 4.6, 'grounded knockdown must not float like a launch');
  assert.equal(kd.clip, 'ko');
});
test('sweep trips low, launch launches, grab unchanged, plain hit hitstun', () => {
  const sweep = classifyKnockdown({ knockdown: true, level: 'low', knock: 2 }, {});
  assert.equal(sweep.kind, 'sweep'); assert.ok(sweep.vy <= 1.2);
  const launch = classifyKnockdown({ launch: true, knockdown: true }, {});
  assert.equal(launch.kind, 'launch'); assert.equal(launch.clip, 'launch');
  const grab = classifyKnockdown({ isGrab: true }, {});
  assert.equal(grab.kind, 'grab'); assert.equal(grab.vy, 5.2);
  assert.equal(classifyKnockdown({ knock: 2, level: 'high' }, {}).state, 'hitstun');
  assert.equal(classifyKnockdown({ knock: 7 }, {}).state, 'knockdown');
});
test('back-hit orientation + ground state order exact', () => {
  const kd = classifyKnockdown({ knockdown: true }, { bt: true });
  assert.equal(kd.faceDown, true); assert.equal(kd.headTowards, true);
  assert.deepEqual(groundStateOrder({ headTowards: true, faceDown: true }),
    ['FDFA', 'FUHT', 'FUFA', 'FUFT']);
  assert.deepEqual(groundStateOrder({}), ['FUFT', 'FDFT']);
});
test('getup eases lean to zero over GETUP_SEC, clip never launch/ko', () => {
  assert.ok(getupLean(0) > 0.8);
  assert.ok(getupLean(GETUP_SEC / 2) < getupLean(0));
  assert.equal(getupLean(GETUP_SEC), 0);
  assert.equal(getupClip({}), 'stance');
  assert.equal(getupClip({ getup: {} }), 'getup');
});
test('walk hysteresis + facing-relative direction', () => {
  assert.equal(walkSelect({ vx: 0.35, wasWalk: false }).state, 'idle');
  assert.equal(walkSelect({ vx: 0.35, wasWalk: true }).state, 'walk');
  assert.equal(walkSelect({ vx: 0.2, wasWalk: true }).state, 'idle');
  assert.equal(walkSelect({ vx: -2, facing: 1 }).clip, 'walkBack');
  assert.equal(walkSelect({ vx: -2, facing: -1 }).clip, 'walkFwd');
  assert.equal(walkSelect({ vx: 2, onGround: false }).state, 'idle');
});
