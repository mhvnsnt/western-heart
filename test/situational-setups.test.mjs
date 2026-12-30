import assert from 'node:assert';
import { SITUATIONAL_SETUPS, OVERRIDE_LOCK, claimSetup, setupsFor, setupCounts } from '../game/js/situational-setups.js';

assert.equal(OVERRIDE_LOCK.overridesAllowed, false);
assert.equal(claimSetup({setupId:'top-rope-climb',callId:'climb-face-in'}).claimed, true);
assert.equal(claimSetup({setupId:'top-rope-climb',callId:'climb-face-in',ownerOverride:true}).reason,
  'override-locked-owner-personally');
assert.equal(claimSetup({setupId:'nope',callId:'x'}).claimed, false);
for (const s of SITUATIONAL_SETUPS) assert.ok(s.calls.length >= 3, s.id+' multiple calls');
const c = setupCounts();
assert.equal(c.verifiedDecoded + c.catalogued + c.bankMissing, c.calls);
assert.ok(setupsFor({arenaKind:'ring'}).length >= 5);
console.log('PASS', JSON.stringify(c));
