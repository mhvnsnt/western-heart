import assert from 'node:assert';
import { THROAT_EMITTER, OOZE_RHEOLOGY, OOZE_PACING, RIN_IDLE, oozeEmissionRate }
  from '../js/rin-ooze-stream.js';
// emitter behind tongue rear (z=0.028), inside bag (z>=-0.104), not faucet
assert.ok(THROAT_EMITTER.positionGame[2] < 0.028 && THROAT_EMITTER.positionGame[2] > -0.104);
assert.ok(THROAT_EMITTER.initialVelocityGame[2] < 0.15); // wells up, no jet
assert.equal(OOZE_RHEOLOGY.viscosityPaS, 8.0);
assert.equal(OOZE_RHEOLOGY.binghamYieldPa, 180);
assert.ok(RIN_IDLE.mouthOpensCloses && RIN_IDLE.headTilts);
const seep = oozeEmissionRate({ jawOpen: 0.1, t: 2 });
const pulse = oozeEmissionRate({ jawOpen: 0.9, headTilt: 0.5, t: 2 });
const act = oozeEmissionRate({ jawOpen: 0.9, t: 2, escalation: 1 });
assert.ok(seep.ratePerSec < pulse.ratePerSec && pulse.ratePerSec < act.ratePerSec);
assert.equal(seep.tier, 'seep'); assert.equal(pulse.tier, 'pulse');
console.log('rin-ooze-stream PASS', seep, pulse);
import { OOZE_SPILL, oozeDetaches } from '../js/rin-ooze-stream.js';
assert.ok(OOZE_SPILL.lipGateZ > OOZE_SPILL.teethSillZ && OOZE_SPILL.underJawSealed);
assert.ok(oozeDetaches({ normalY: 0.1, y: -0.4 }));       // steep thigh -> drip vertical
assert.ok(!oozeDetaches({ normalY: 0.9, y: -0.4 }));      // flat/up-facing -> creep holds
assert.ok(!oozeDetaches({ normalY: 0.1, y: 0.4 }));       // chin/chest cling retained
console.log('rin-ooze-stream detach PASS');

import { OOZE_STREAM } from '../js/rin-ooze-stream.js';
assert.ok(OOZE_STREAM.renderExteriorOnly && OOZE_STREAM.interiorMaskedToOralBag);
assert.ok(OOZE_STREAM.aboveWaistRestoredFromPR2103 && OOZE_STREAM.worldVerticalRender);
assert.ok(OOZE_SPILL.lipGateZ >= 0.12 && OOZE_SPILL.lipGateY[0] >= 0.57); // higher/front exit
console.log('rin-ooze-stream PASS');
