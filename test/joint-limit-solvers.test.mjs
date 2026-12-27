/* Western Heart lane B Dec 26 2026 — joint-limit clamp wired into
   solvers. Signed: Muse Fringe. Pure node, no three.js. */
import assert from 'node:assert';
import { auditFlexAngles, clampFlexAngle, clampFingerAngles, clampChainFlex,
  measureFlexDeg, fingerCapability, limitForJoint, overridesForModel,
  PER_MODEL_JOINT_OVERRIDES } from '../game/js/joint-limits.js';
import { solveLimbCollision } from '../game/js/limb-collision.js';
import { gateFrame, gateClip, characterProfile } from '../game/js/character-systems-registry.js';

let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const chainAt = (flexDeg, l1 = 0.4, l2 = 0.4) => {
  const a = (180 - flexDeg) * Math.PI / 180;
  return [[0, l1, 0], [0, 0, 0], [l2 * Math.sin(a), -l2 * Math.cos(a) * -1 * -1, 0]];
};
// build chain with exact flex: root above mid, end rotated flex from straight-down
const mk = (flexDeg) => {
  const r = flexDeg * Math.PI / 180;
  return [[0, 0.4, 0], [0, 0, 0], [0.4 * Math.sin(r), -0.4 * Math.cos(r), 0]];
};

t('ankle audit catches Chatur 56-60deg residual', () => {
  const rows = auditFlexAngles({ RightFoot: 60, LeftFoot: 56 }, overridesForModel('chatur'));
  assert.equal(rows.length, 2);
  assert.ok(Math.abs(rows[0].excess - 15) < 1e-9);
  assert.ok(Math.abs(rows[1].excess - 11) < 1e-9);
});
t('ankle clamp 60 -> 45, inside-range untouched', () => {
  assert.equal(clampFlexAngle('RightFoot', 60, overridesForModel('chatur')), 45);
  assert.equal(clampFlexAngle('RightFoot', 30), 30);
  assert.equal(clampFlexAngle('RightFoot', -60), -45);
});
t('DEF Rigify bones resolve to limit classes (Chatur waist arms)', () => {
  assert.equal(limitForJoint('DEF-forearmL002').flex[1], 150);
  assert.equal(limitForJoint('DEF-upper_armL002').swing1, 170);
  assert.equal(limitForJoint('DEF-footR').flex[1], 45);
});
t('position clamp: knee 170 -> 140, lengths preserved', () => {
  const j = mk(170);
  assert.ok(Math.abs(measureFlexDeg(j) - 170) < 0.01);
  const r = clampChainFlex(j, 'RightLeg');
  assert.equal(r.clamped, true);
  assert.ok(Math.abs(r.flexAfter - 140) < 0.01, r.flexAfter);
  assert.ok(Math.abs(Math.hypot(...j[2]) - 0.4) < 1e-9);
});
t('position clamp: ankle chain 60 -> 45 (Chatur first case)', () => {
  const j = mk(60);
  const r = clampChainFlex(j, 'RightFoot', overridesForModel('chatur'));
  assert.ok(Math.abs(r.excess - 15) < 0.01);
  assert.ok(Math.abs(r.flexAfter - 45) < 0.01);
});
t('clean chain untouched', () => {
  const j = mk(30); const before = JSON.stringify(j);
  const r = clampChainFlex(j, 'RightLeg');
  assert.equal(r.clamped, false); assert.equal(JSON.stringify(j), before);
});
t('finger angles clamped per segment, fist/grip inside limits', () => {
  assert.deepEqual(clampFingerAngles('Index', [60, 75, 65]), [60, 75, 65]);
  assert.deepEqual(clampFingerAngles('Index', [120, 130, 90]), [90, 105, 75]);
  assert.deepEqual(clampFingerAngles('Thumb', [45, 60, 50]), [45, 60, 50]);
});
t('finger capability: canonical 30/30, megami single-bone, none', () => {
  const names = [];
  for (const s of ['Left', 'Right']) for (const f of ['Thumb','Index','Middle','Ring','Pinky'])
    for (let i = 1; i <= 3; i++) names.push(`${s}Hand${f}${i}`);
  const full = fingerCapability(names);
  assert.equal(full.channels, 30); assert.equal(full.drivable, true);
  assert.equal(full.skinningProven, false);
  assert.equal(fingerCapability(['fingers.L', 'fingers.R']).scheme, 'single-bone-not-drivable');
  assert.equal(fingerCapability([]).channels, 0);
  assert.equal(fingerCapability(['LeftHandFinger1','LeftHandFinger2']).scheme, 'two-bone-not-drivable');
});
t('limb-collision solver clamps elbow flex + audits', () => {
  const chains = [{ key: 'arm-R-1', kind: 'arm', joints: mk(175), radii: [0.05, 0.04], trim: 0.3 }];
  const r = solveLimbCollision(chains, [], { modelId: 'chatur', floorY: -1 });
  assert.equal(r.jointAudit[0].clamped, true);
  assert.ok(r.jointAudit[0].flexAfter <= 150.01, JSON.stringify(r.jointAudit));
});
t('limb-collision clean pose untouched by clamp', () => {
  const chains = [{ key: 'leg-L-1', kind: 'leg', joints: mk(20), radii: [0.07, 0.05], trim: 0.45 }];
  const r = solveLimbCollision(chains, [], { floorY: -1 });
  assert.equal(r.jointAudit[0].clamped, false);
});
t('60Hz gate: crush/twist/stretch/handcuff/facing/contact/penetration/ankle', () => {
  const base = { segmentRatios: { a: 1 }, twistDeg: { elbowL: 0 },
    jointFlexDeg: { ankleR: 60 }, wristBehindBackM: [0, 0],
    facingDotVelocity: 1, contactErrM: 0, penetrationM: 0 };
  assert.ok(gateFrame(base).failures.some((f) => f.family === 'ankle'));
  const bad = { segmentRatios: { a: 0.5, b: 1.4 }, twistDeg: { kneeL: 40 },
    jointFlexDeg: { kneeL: 160 }, wristBehindBackM: [0.1, 0.1],
    facingDotVelocity: 0.5, contactErrM: 0.2, penetrationM: 0.05 };
  const fams = gateFrame(bad).failures.map((f) => f.family);
  for (const f of ['crush','stretch','twist','knee','handcuff','facing','contact','penetration'])
    assert.ok(fams.includes(f), f + ' in ' + fams);
  const clean = { ...base, jointFlexDeg: { ankleR: 45 } };
  assert.equal(gateClip(Array(60).fill(clean)).dynamicClean, true);
  assert.equal(gateClip([{}]).dynamicClean, false); // unmeasured never clean
});
t('registry named defects, no invented values', () => {
  assert.equal(characterProfile('okashii').fingers.channels, 0);
  assert.equal(characterProfile('okashii').fingers.drivable, false);
  assert.ok(PER_MODEL_JOINT_OVERRIDES.megami.Spine.twist < 25);
  assert.deepEqual(PER_MODEL_JOINT_OVERRIDES.dio, {});
  assert.deepEqual(PER_MODEL_JOINT_OVERRIDES.charger, {});
});
console.log(`joint-limit-solvers: ${n}/${n} green — Muse Fringe`);
