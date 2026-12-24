import assert from 'node:assert';
import { RIN_HAND_LOCKED as R } from '../js/rin-hand-locked.js';
assert.equal(R.candidate, true); assert.equal(R.ownerVerdictOwed, true);
assert.match(R.approvedBaseSha256, /^7c463ee8/); assert.match(R.candidateSha256, /^af2cdee6/);
assert.equal(R.fingerJointsPerHand, 15); assert.equal(R.outsideHandIdentical, true);
assert.ok(R.curlStrainP95.after < R.curlStrainP95.before);
assert.equal(R.auraOozeBaked, false);
assert.equal(R.kunimitsu.t8RigHandBytes, '0/167');
console.log('rin-hand-locked PASS');
