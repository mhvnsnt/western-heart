/* Per-character systems registry + 60Hz gate (lane B, Dec 26 2026).
   Plain-script test matching repo test style. Muse Fringe. */
import { buildRegistry, coverage, characterProfile, gateFrame, gateClip,
         DENOMINATORS, GATE } from '../game/js/character-systems-registry.js';

let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok' : 'FAIL'), m); if (!c) fail++; };

/* Denominators are the recorded Dec 26 state, not wiring claims. */
ok(DENOMINATORS.selectable === 85, 'selectable 85');
ok(DENOMINATORS.structuralClean.n === 83 && DENOMINATORS.structuralClean.d === 83, 'structural 83/83');
ok(DENOMINATORS.dynamicClean.n === 19 && DENOMINATORS.dynamicClean.d === 83, 'dynamic clean 19/83');

/* Registry invents no roster and no per-character facts. */
const reg = buildRegistry(['pantera', 'chatur', 'megami', 'okashii', 'ryusan', 'unmeasured-fighter']);
const cov = coverage(reg);
ok(cov.characters === 6, 'registry carries exactly the ids passed in');
ok(cov.jointLimits.n === 6 && cov.retargetProfile.n === 6, 'gate limits + retarget profile on every character');
ok(cov.ownWeightsMapped.n === 0, 'own-weights UNMAPPED until audited per model (0/6, honest)');
ok(cov.abilityMovesMapped.n === 0, 'Heat/Tornado/Rage move assignment UNMAPPED until frame-data mapped');
ok(cov.lockedUntouched.n === 4, 'pantera/ryusan/megami/okashii locked untouched');
ok(reg.profiles.chatur.ik.chains.includes('arm-L-2'), 'Chatur extra arm pair chains recorded');
ok(reg.profiles.chatur.retarget.extraRolesActive.length === 6, 'Chatur arm3/arm4 retarget roles active');
ok(reg.profiles.megami.fingers.drivable === false, 'Megami single-bone fingers not claimed drivable');
ok(characterProfile('x', { fingerChannels: 30 }).fingers.drivable === true, '30/30 finger channels = drivable');

/* 60Hz gate: clean frame passes only when fully measured. */
const clean = { segmentRatios: { upperArmL: 1.0, thighR: 0.98 }, twistDeg: { elbowL: 4 },
  jointFlexDeg: { elbowL: 40, kneeR: 30, ankleL: 5 }, wristBehindBackM: [0, 0],
  facingDotVelocity: 1, contactErrM: 0.01, penetrationM: 0 };
ok(gateFrame(clean).pass, 'fully measured clean frame passes');
ok(!gateFrame({}).pass && gateFrame({}).unmeasured.length >= 6, 'unmeasured frame never passes');

const bad = { ...clean, segmentRatios: { upperArmL: 0.6, forearmR: 1.4 },
  twistDeg: { elbowL: 40 }, jointFlexDeg: { ankleL: 80, kneeL: -20 },
  wristBehindBackM: [0.1, 0.12], facingDotVelocity: -1, contactErrM: 0.2, penetrationM: 0.19 };
const fams = gateFrame(bad).failures.map((f) => f.family);
for (const fam of ['crush', 'stretch', 'twist', 'ankle', 'knee', 'handcuff', 'facing', 'contact', 'penetration'])
  ok(fams.includes(fam), `gate catches ${fam}`);

ok(GATE.tickHz === 60, 'gate is 60Hz');
ok(gateClip([clean, clean]).dynamicClean, 'all-clean measured clip is dynamic-clean');
ok(!gateClip([clean, {}]).dynamicClean, 'one unmeasured frame blocks dynamic-clean');
ok(!gateClip([clean, bad]).dynamicClean, 'one failing frame blocks dynamic-clean');
ok(gateClip([]).dynamicClean === false, 'empty clip is never clean');

console.log(fail ? `${fail} FAIL` : 'all ok');
process.exit(fail ? 1 : 0);
