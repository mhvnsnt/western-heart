// Chatur four-arm + universal roster limb self-collision gate.
// Run: node --test limb-collision.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  discoverLimbChains, extraArmColliders, solveLimbCollision,
  capsuleCapsulePenetration, bodyCapsuleSpec, SEGMENT_RADIUS,
} from './limb-collision.js';

// Real bone-name subsets measured Dec 23 from the actual GLBs
// (roster/rahkasa Chatur, roster/mina-ashido Ryusan). Not invented.
const CHATUR_BONES = ["Hips", "Spine", "Spine1", "Chest", "Neck", "Head", "neck", "head", "LeftShoulder", "LeftArm", "DEF-upper_armL001", "LeftForeArm", "DEF-forearmL001", "LeftHand", "DEF-upper_armL002", "DEF-upper_armL003", "DEF-forearmL002", "DEF-forearmL003", "DEF-handL001", "RightShoulder", "RightArm", "DEF-upper_armR001", "RightForeArm", "DEF-forearmR001", "RightHand", "DEF-upper_armR002", "DEF-upper_armR003", "DEF-forearmR002", "DEF-forearmR003", "DEF-handR001", "LeftUpLeg", "DEF-thighL001", "LeftLeg", "DEF-shinL001", "LeftFoot", "RightUpLeg", "DEF-thighR001", "RightLeg", "DEF-shinR001", "RightFoot"];
const RYUSAN_BONES = ["MCH-foot_ikparentL", "foot_ikL", "foot_spin_ikL", "foot_heel_ikL", "MCH-foot_rollL", "MCH-thigh_ik_targetL", "MCH-foot_ikparentR", "foot_ikR", "foot_spin_ikR", "foot_heel_ikR", "MCH-foot_rollR", "MCH-thigh_ik_targetR", "MCH-hand_ikparentL", "hand_ikL", "MCH-upper_arm_ik_targetL", "MCH-hand_ikparentR", "hand_ikR", "MCH-upper_arm_ik_targetR", "MCH-thigh_ik_targetparentL", "thigh_ik_targetL", "MCH-thigh_ik_targetparentR", "thigh_ik_targetR", "MCH-upper_arm_ik_targetparentL", "upper_arm_ik_targetL", "MCH-upper_arm_ik_targetparentR", "upper_arm_ik_targetR", "Hips", "Spine", "Spine1", "Chest", "DEF-spine004", "Neck", "Head", "neck", "MCH-ROT-head", "head", "MCH-STR-neck", "MCH-spine005", "tweak_spine005", "tweak_spine004", "chest", "hips", "MCH-spine001", "spine_fk001", "MCH-spine", "spine_fk", "MCH-WGT-hips", "tweak_spine", "ORG-spine", "LeftUpLeg", "DEF-thighL001", "LeftLeg", "DEF-shinL001", "LeftFoot", "MCH-thigh_parentL", "MCH-thigh_ik_swingL", "thigh_ikL", "MCH-shin_ikL", "thigh_fkL", "shin_fkL", "MCH-foot_fkL", "foot_fkL", "MCH-thigh_parentR", "MCH-thigh_ik_swingR", "thigh_ikR", "MCH-shin_ikR", "thigh_fkR", "shin_fkR", "MCH-foot_fkR", "foot_fkR", "MCH-thigh_tweakL", "thigh_tweakL", "MCH-thigh_tweakR", "thigh_tweakR", "ORG-thighL", "MCH-thigh_parent_widgetL", "MCH-thigh_tweakL001", "thigh_tweakL001", "ORG-shinL", "MCH-shin_tweakL", "shin_tweakL", "MCH-shin_tweakL001", "shin_tweakL001", "ORG-footL", "MCH-foot_tweakL", "foot_tweakL", "ORG-thighR", "MCH-thigh_parent_widgetR", "MCH-thigh_tweakR001", "thigh_tweakR001", "ORG-shinR", "MCH-shin_tweakR", "shin_tweakR", "MCH-shin_tweakR001", "shin_tweakR001", "ORG-footR", "MCH-foot_tweakR", "foot_tweakR", "RightUpLeg", "DEF-thighR001", "RightLeg", "DEF-shinR001", "RightFoot", "thigh_parentL", "thigh_parentR", "tweak_spine001", "ORG-spine001", "MCH-spine002", "spine_fk002", "tweak_spine002", "ORG-spine002", "MCH-spine003", "spine_fk003", "MCH-ROT-neck", "MCH-WGT-chest", "ORG-spine004", "ORG-spine005", "ORG-spine006", "tweak_spine003", "ORG-spine003", "ORG-shoulderL", "LeftArm", "DEF-upper_armL001", "LeftForeArm", "DEF-forearmL001", "LeftHand", "LeftShoulder", "MCH-upper_arm_parentL", "MCH-upper_arm_ik_swingL", "upper_arm_ikL", "MCH-forearm_ikL", "upper_arm_fkL", "forearm_fkL", "MCH-hand_fkL", "hand_fkL", "MCH-upper_arm_tweakL", "upper_arm_tweakL", "ORG-upper_armL", "MCH-upper_arm_parent_widgetL", "MCH-upper_arm_tweakL001", "upper_arm_tweakL001", "ORG-forearmL", "MCH-forearm_tweakL", "forearm_tweakL", "MCH-forearm_tweakL001", "forearm_tweakL001", "ORG-handL", "MCH-hand_tweakL", "hand_tweakL", "upper_arm_parentL", "ORG-shoulderR", "MCH-upper_arm_parentR", "MCH-upper_arm_ik_swingR", "upper_arm_ikR", "MCH-forearm_ikR", "upper_arm_fkR", "forearm_fkR", "MCH-hand_fkR", "hand_fkR", "MCH-upper_arm_tweakR", "upper_arm_tweakR", "ORG-upper_armR", "MCH-upper_arm_parent_widgetR", "MCH-upper_arm_tweakR001", "upper_arm_tweakR001", "ORG-forearmR", "MCH-forearm_tweakR", "forearm_tweakR", "MCH-forearm_tweakR001", "forearm_tweakR001", "ORG-handR", "MCH-hand_tweakR", "hand_tweakR", "RightArm", "DEF-upper_armR001", "RightForeArm", "DEF-forearmR001", "RightHand", "RightShoulder", "upper_arm_parentR", "shoulderL", "shoulderR", "VIS_thigh_ik_poleL", "VIS_thigh_ik_poleR", "VIS_upper_arm_ik_poleL", "VIS_upper_arm_ik_poleR"];

const H = 1.9; // Chatur canon 240cm class; solver is height-scaled, test at 1.9m
const torso = () => ([
  { a: [0, 1.05, 0], b: [0, 1.45, 0], r: 0.09 * H, part: 'chest', owner: 'body' },
  { a: [0, 0.85, 0], b: [0, 1.05, 0], r: 0.075 * H, part: 'abdomen', owner: 'body' },
  { a: [0, 0.78, 0], b: [0, 0.92, 0], r: 0.085 * H, part: 'pelvis', owner: 'body' },
  { a: [0, 1.52, 0], b: [0, 1.68, 0], r: 0.065 * H, part: 'head', owner: 'body' },
]);
const arm = (key, shoulder, elbow, wrist) => ({
  key, kind: 'arm', joints: [shoulder, elbow, wrist],
  radii: [0.032 * H, 0.026 * H],
});
const segLen = (c, i) => Math.hypot(
  c.joints[i][0] - c.joints[i - 1][0],
  c.joints[i][1] - c.joints[i - 1][1],
  c.joints[i][2] - c.joints[i - 1][2]);

test('discovery finds BOTH arm pairs (Chatur) plus legs, standard rigs unchanged', () => {
  const chatur = discoverLimbChains([
    'Hips', 'Spine', 'Chest', 'Head',
    'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
    'LeftArm2', 'LeftForeArm2', 'LeftHand2', 'RightArm2', 'RightForeArm2', 'RightHand2',
    'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot',
    'hair_01', 'cape_01',
  ]);
  assert.deepEqual(chatur.map((c) => c.key).sort(),
    ['arm-L-1', 'arm-L-2', 'arm-R-1', 'arm-R-2', 'leg-L-1', 'leg-R-1']);
  const lower = discoverLimbChains(['LowerLeftArm', 'LowerLeftForeArm', 'LowerLeftHand']);
  assert.equal(lower[0].key, 'arm-L-2');
  const mixamo = discoverLimbChains(['mixamorig:LeftArm', 'mixamorig:LeftForeArm', 'mixamorig:LeftHand']);
  assert.equal(mixamo[0].key, 'arm-L-1');
  const ue = discoverLimbChains(['upperarm_l', 'lowerarm_l', 'hand_l']);
  assert.equal(ue[0].key, 'arm-L-1');
});

test('extra arm pair gets body capsules (hair/cloth/other arms collide with it)', () => {
  const chains = discoverLimbChains([
    'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftArm2', 'LeftForeArm2', 'LeftHand2',
    'RightArm2', 'RightForeArm2', 'RightHand2',
  ]);
  const extra = extraArmColliders(chains, H);
  assert.equal(extra.length, 4); // upper+fore x2 sides, pair 2 only
  assert.ok(extra.every((c) => c.pair === 2));
});

test('forearm through chest is pushed out, segment lengths preserved', () => {
  // Upper arm out to the side, forearm folded straight through the chest.
  const c = arm('arm-L-1', [0.2, 1.42, 0], [0.48, 1.3, 0], [-0.1, 1.3, 0]);
  const l1 = segLen(c, 1), l2 = segLen(c, 2);
  const r = solveLimbCollision([c], torso());
  assert.ok(r.worstBefore > 0.05, `before ${r.worstBefore}`);
  assert.ok(r.worstAfter < 0.01, `after ${r.worstAfter}`);
  assert.ok(Math.abs(segLen(c, 1) - l1) < 1e-6);
  assert.ok(Math.abs(segLen(c, 2) - l2) < 1e-6);
});

test('Chatur lower arm through abdomen/pelvis is pushed out', () => {
  const c = arm('arm-R-2', [-0.16, 1.02, 0], [-0.4, 0.9, 0.05], [0.12, 0.88, 0]);
  const r = solveLimbCollision([c], torso());
  assert.ok(r.worstBefore > 0.05, `before ${r.worstBefore}`);
  assert.ok(r.worstAfter < 0.01, `after ${r.worstAfter}`);
});

test('all four arms at once: no arm left inside torso or another arm', () => {
  const chains = [
    arm('arm-L-1', [0.2, 1.42, 0], [0.46, 1.28, 0.1], [0.05, 1.32, 0.02]),
    arm('arm-R-1', [-0.2, 1.42, 0], [-0.46, 1.28, 0.1], [-0.05, 1.32, 0.02]),
    arm('arm-L-2', [0.16, 1.02, 0], [0.4, 0.9, 0.08], [0.02, 0.95, 0]),
    arm('arm-R-2', [-0.16, 1.02, 0], [-0.4, 0.9, 0.08], [-0.02, 0.95, 0]),
  ];
  // Other arms are body capsules too (owner = their chain key).
  const body = torso();
  for (const c of chains) {
    body.push({ a: [...c.joints[0]], b: [...c.joints[1]], r: c.radii[0], part: 'upperArm', owner: c.key });
    body.push({ a: [...c.joints[1]], b: [...c.joints[2]], r: c.radii[1], part: 'forearm', owner: c.key });
  }
  const r = solveLimbCollision(chains, body, { iterations: 8 });
  assert.ok(r.worstBefore > 0.03, `before ${r.worstBefore}`);
  assert.ok(r.worstAfter < 0.015, `after ${r.worstAfter}`);
});

test('hand below floor is lifted to floor + radius', () => {
  const c = arm('arm-L-1', [0.2, 0.5, 0], [0.42, 0.28, 0], [0.55, -0.05, 0]);
  const r = solveLimbCollision([c], []);
  assert.ok(r.worstBefore > 0.05);
  assert.ok(c.joints[2][1] >= 0.026 * H - 0.01, `wrist y ${c.joints[2][1]}`);
  assert.ok(r.worstAfter < 0.01, `after ${r.worstAfter}`);
});

test('arm into opponent torso capsule is pushed out (no clip each other)', () => {
  const opp = [{ a: [0.55, 0.85, 0], b: [0.55, 1.45, 0], r: 0.09 * H, part: 'chest', owner: 'opponent' }];
  const c = arm('arm-L-1', [0.2, 1.42, 0], [0.42, 1.35, 0], [0.62, 1.3, 0]);
  const r = solveLimbCollision([c], opp);
  assert.ok(r.worstBefore > 0.03, `before ${r.worstBefore}`);
  assert.ok(r.worstAfter < 0.01, `after ${r.worstAfter}`);
});

test('clean pose is untouched (approved clips keep their shape)', () => {
  const c = arm('arm-L-1', [0.2, 1.42, 0], [0.48, 1.3, 0.05], [0.7, 1.45, 0.1]);
  const snapshot = JSON.stringify(c.joints);
  const r = solveLimbCollision([c], torso());
  assert.equal(r.worstBefore, 0);
  assert.equal(JSON.stringify(c.joints), snapshot);
});

test('capsule-capsule penetration sign/normal sanity', () => {
  const hit = capsuleCapsulePenetration([0, 0, 0], [1, 0, 0], 0.1, [0.5, -1, 0], [0.5, 1, 0], 0.1);
  assert.ok(hit.pen > 0.15);
  const miss = capsuleCapsulePenetration([0, 0, 0], [1, 0, 0], 0.1, [0, 1, 0], [1, 1, 0], 0.1);
  assert.ok(miss.pen < 0);
});


test('REAL Chatur rig: waist DEF arms discovered (v1 missed them)', () => {
  const chains = discoverLimbChains(CHATUR_BONES);
  assert.deepEqual(chains.map((c) => c.key),
    ['arm-L-1', 'arm-L-2', 'arm-R-1', 'arm-R-2', 'leg-L-1', 'leg-R-1']);
  const waistL = chains.find((c) => c.key === 'arm-L-2');
  assert.equal(waistL.upper, 'DEF-upper_armL002');
  assert.equal(waistL.fore, 'DEF-forearmL002');
  assert.equal(waistL.hand, 'DEF-handL001');
  const primaryL = chains.find((c) => c.key === 'arm-L-1');
  assert.equal(primaryL.upper, 'LeftArm'); // not DEF-upper_armL001 intermediate
  assert.equal(primaryL.fore, 'LeftForeArm');
  assert.equal(primaryL.hand, 'LeftHand');
});

test('REAL Ryusan rig (approved perfect Dec 24): canonical chains only, controls excluded', () => {
  const chains = discoverLimbChains(RYUSAN_BONES);
  assert.deepEqual(chains.map((c) => c.key),
    ['arm-L-1', 'arm-R-1', 'leg-L-1', 'leg-R-1']);
  for (const c of chains) {
    for (const slot of ['upper', 'fore', 'hand']) {
      assert.ok(!/MCH|ORG|VIS|_ik|_fk|tweak|target|parent/i.test(c[slot] || ''),
        `${c.key}.${slot}=${c[slot]} is a control bone`);
    }
  }
});

test('full universal capsule spec: pelvis/abdomen/forearm/shin present (main spring set lacks them)', () => {
  const chChains = discoverLimbChains(CHATUR_BONES);
  const chSpec = bodyCapsuleSpec(CHATUR_BONES, chChains);
  const parts = chSpec.map((d) => d.part);
  for (const part of ['pelvis', 'abdomen', 'chest', 'upperChest', 'neck', 'head',
    'shoulder', 'upperArm', 'forearm', 'thigh', 'shin']) {
    assert.ok(parts.includes(part), `Chatur spec missing ${part}`);
  }
  assert.equal(chSpec.length, 20); // 6 torso/head + 2 shoulder + 6 chains x2
  assert.equal(chSpec.filter((d) => d.owner === 'arm-L-2').length, 2);
  const rySpec = bodyCapsuleSpec(RYUSAN_BONES, discoverLimbChains(RYUSAN_BONES));
  assert.equal(rySpec.length, 16); // 6 + 2 + 4 chains x2
});

test('Chatur four arms solved against the REAL spec body (abdomen surface exists)', () => {
  const spec = bodyCapsuleSpec(CHATUR_BONES, discoverLimbChains(CHATUR_BONES));
  // Pose the spec capsules on a standing torso (same layout as torso()).
  const pose = {
    Hips: [0, 0.92, 0], Spine: [0, 1.05, 0], Spine1: [0, 1.22, 0],
    Chest: [0, 1.38, 0], Neck: [0, 1.5, 0], Head: [0, 1.58, 0],
    LeftShoulder: [0.14, 1.44, 0], RightShoulder: [-0.14, 1.44, 0],
    LeftArm: [0.2, 1.42, 0], RightArm: [-0.2, 1.42, 0],
  };
  const chains = [
    arm('arm-L-1', [0.2, 1.42, 0], [0.46, 1.28, 0.1], [0.05, 1.32, 0.02]),
    arm('arm-R-1', [-0.2, 1.42, 0], [-0.46, 1.28, 0.1], [-0.05, 1.32, 0.02]),
    arm('arm-L-2', [0.16, 1.02, 0], [0.4, 0.9, 0.08], [0.02, 0.95, 0]),
    arm('arm-R-2', [-0.16, 1.02, 0], [-0.4, 0.9, 0.08], [-0.02, 0.95, 0]),
  ];
  const jointOf = {
    LeftArm: chains[0].joints[0], LeftForeArm: chains[0].joints[1], LeftHand: chains[0].joints[2],
    RightArm: chains[1].joints[0], RightForeArm: chains[1].joints[1], RightHand: chains[1].joints[2],
    'DEF-upper_armL002': chains[2].joints[0], 'DEF-forearmL002': chains[2].joints[1], 'DEF-handL001': chains[2].joints[2],
    'DEF-upper_armR002': chains[3].joints[0], 'DEF-forearmR002': chains[3].joints[1], 'DEF-handR001': chains[3].joints[2],
    LeftUpLeg: [0.11, 0.9, 0], LeftLeg: [0.13, 0.48, 0], LeftFoot: [0.14, 0.06, 0.05],
    RightUpLeg: [-0.11, 0.9, 0], RightLeg: [-0.13, 0.48, 0], RightFoot: [-0.14, 0.06, 0.05],
    ...pose,
  };
  const body = spec.map((d) => ({
    a: jointOf[d.bone], b: jointOf[d.tailBone], r: d.radiusFrac * H,
    part: d.part, owner: d.owner,
  })).filter((d) => d.a && d.b);
  assert.equal(body.length, 20);
  const r = solveLimbCollision(chains, body, { iterations: 8 });
  assert.ok(r.worstBefore > 0.03, `before ${r.worstBefore}`);
  assert.ok(r.worstAfter < 0.015, `after ${r.worstAfter}`);
});

test('leg radii are thigh/shin sized, not arm sized', () => {
  assert.equal(SEGMENT_RADIUS.leg.upper, 0.047); // Dec24 solver-on: tighter fitted radii
  assert.equal(SEGMENT_RADIUS.arm.upper, 0.027);
});

test('Dec24: leg-vs-leg / leg-vs-pelvis never pushed (Ryusan approved stance lock)', async () => {
  const { contactApplies } = await import('./limb-collision.js');
  const leg = { key: 'leg-L-1', kind: 'leg' };
  assert.equal(contactApplies(leg, { owner: 'leg-R-1', part: 'thigh' }), false);
  assert.equal(contactApplies(leg, { owner: 'body', part: 'pelvis' }), false);
  assert.equal(contactApplies(leg, { owner: 'opponent', part: 'chest' }), true);
  assert.equal(contactApplies({ key: 'arm-L-2', kind: 'arm' }, { owner: 'body', part: 'abdomen' }), true);
});
