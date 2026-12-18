// canonBoneName (game/js/t3anims.js): the bone-name step every bank clip
// retarget goes through. A rig whose core bones canonicalize to null fails
// RIG_REQUIRED and gets no bank animation at all.
// Run: node --test test/canon-bone-name.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canonBoneName } from '../game/js/t3anims.js';

test('Mixamo prefixes, plain and numbered, all canonicalize', () => {
  // GLTFLoader strips ':' from node names, so both spellings reach the game.
  for (const pre of ['mixamorig:', 'mixamorig', 'mixamorig_', 'mixamorig1:', 'mixamorig1', 'mixamorig2_', 'mixamorig12']) {
    assert.equal(canonBoneName(pre + 'Hips'), 'Hips', pre);
    assert.equal(canonBoneName(pre + 'LeftForeArm'), 'LeftForeArm', pre);
    assert.equal(canonBoneName(pre + 'RightUpLeg'), 'RightUpLeg', pre);
    assert.equal(canonBoneName(pre + 'Spine2'), 'Spine2', pre);
  }
});

test('other rig families keep their mapping', () => {
  assert.equal(canonBoneName('Bip01_Pelvis'), 'Hips');
  assert.equal(canonBoneName('Bip001_L_Thigh'), 'LeftUpLeg');
  assert.equal(canonBoneName('L_ForeArm'), 'LeftForeArm');
  assert.equal(canonBoneName('Head_019'), 'Head');
  assert.equal(canonBoneName('arm_left_elbow'), 'LeftForeArm');
  assert.equal(canonBoneName('SomethingElse'), null);
});
