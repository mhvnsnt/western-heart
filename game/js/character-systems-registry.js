/* ============================================================
   WESTERN HEART — Per-character systems registry + 60Hz gate
   Lane B, Dec 26 2026. Signed: Muse Fringe.

   WHY: the systems exist as UNIVERSAL modules but nothing tied
   them together per character, so "clean" could not be proven
   fighter by fighter:
     joint limits ....... (was: nowhere; handPoses angles only)
     retarget profile ... game/js/retarget.js (roles) +
                          game/js/t7-fbik.js (17 FBIK joints)
     own weights ........ AGENTS.md rig law (continuous top-4,
                          UV-seam identical, landmark fit)
     targeting .......... facing==velocity law + throw contacts
     IK ................. t7-fbik.js solveT7FullBody
     capsule/self-coll .. limb-collision.js + limb-collision-baked.json
     finger channels .... handPoses.js (5 naming schemes)
     hair/cloth physics . springbones.js / cloth-hair.js
     Heat/Rage/Tornado .. t8-systems.js + rage.js + kumite-core.js
   This module is the per-character registry over those modules
   plus the deterministic 60Hz gate (crush / twist / stretch /
   handcuff / facing / contact / penetration). It writes NO pose,
   edits NO model, and approved/locked fighters are flagged
   untouched (Pantera, Ryusan, Megami So Real default, Okashii
   baked). Chimera law: systems exact, look is the owner's.

   HONEST HELD (Tekken 8): meshes 0, clips 0, collision/joint
   code 0, FX 0. Held: frame data 43/43 chars / 6,676 moves.
   Joint-limit numbers below are WH GATE limits (anatomical
   ranges + handPoses.js proven finger angles 60/75/65,
   thumb 45/60/50), NOT extracted T8 values — status per joint
   is 'gate-limit-unverified-vs-t8' until a readable owned T8
   copy supplies source values. Never present them as T8 data.
   Pure JS, no imports: unit-testable in Node, deterministic.
   ============================================================ */

export const TICK_HZ = 60;

/* Denominators (owner/coordinator state Dec 26 2026; percentages
   move only on re-gate proof, never on wiring alone). */
export const DENOMINATORS = Object.freeze({
  selectable: 85,
  structuralClean: { n: 83, d: 83 },
  dynamicClean: { n: 19, d: 83 },
  note: 'Madeline/Madelyn is a test rig, excluded from the 83 clean denominator.',
});

/* Locked/approved: registry records them, gate reads them,
   nothing in this lane modifies their model/rig/clips. */
export const LOCKED_UNTOUCHED = Object.freeze({
  pantera: 'throws APPROVED PERFECT, quality floor',
  ryusan: 'APPROVED perfect Dec 24, locked',
  megami: 'So Real default merged PR #2179; old squashed UNUSED',
  okashii: 'baked-perfected APPROVED, merged; finger channels owed',
});

/* Known per-character exceptions measured in repo material.
   Anything not listed here is UNMAPPED, never guessed. */
export const CHARACTER_EXCEPTIONS = Object.freeze({
  chatur: { extraArmPairs: 1, chains: ['arm-L-1', 'arm-L-2', 'arm-R-1', 'arm-R-2', 'leg-L-1', 'leg-R-1'],
            waistArmBones: 'DEF-upper_armL002->DEF-forearmL002->DEF-handL001 (+R mirror)',
            ankleResidualDeg: [56, 60], ankleLimitFlex: [-45, 45],
            ankleNote: 'source-clip R ankle excess 11-15deg; clamp wired t7-fbik + joint-limits, re-gate owed' },
  michiko: { fingerScheme: 'LeftHandFinger1/2 two bones per hand (handPoses scheme 4): NOT per-finger drivable' },
  // Dec 26 lane B named defects (values UNMAPPED until measured):
  okashii: { fingerChannels: 0, fingerChannelsDenominator: 19,
             note: 'finger channels 0/19 measured Dec 26; limits wired in handPoses, channels owed' },
  megami: { fingerScheme: 'fingers.L/R single bone per hand (handPoses scheme 5): NOT per-finger drivable',
            spineFacingDefect: 'named Dec 26; spine twist override in joint-limits PER_MODEL, facing gate column, in-engine re-gate owed' },
  dio: { robeDefect: 'named Dec 26; cloth physics item, joint values UNMAPPED' },
  charger: { defect: 'named Dec 26; specifics UNMAPPED until measured' },
  burger: { defect: 'named Dec 26; specifics UNMAPPED until measured' },
});

/* Joint gate limits, degrees [min, max] per axis named in the
   rig's local frame. Hinge joints (elbow/knee/finger) are the
   crush/twist detectors: hyperextension past 0 or flexion past
   max = FAIL frame. Ball joints use a cone (maxDegFromRest). */
export const JOINT_LIMITS = Object.freeze({
  elbowL: { type: 'hinge', flex: [0, 150], twistMax: 12 },
  elbowR: { type: 'hinge', flex: [0, 150], twistMax: 12 },
  kneeL: { type: 'hinge', flex: [0, 140], twistMax: 10 },
  kneeR: { type: 'hinge', flex: [0, 140], twistMax: 10 },
  ankleL: { type: 'hinge', flex: [-45, 45], twistMax: 15 },
  ankleR: { type: 'hinge', flex: [-45, 45], twistMax: 15 },
  shoulderL: { type: 'ball', coneMax: 175, twistMax: 90 },
  shoulderR: { type: 'ball', coneMax: 175, twistMax: 90 },
  hipL: { type: 'ball', coneMax: 150, twistMax: 60 },
  hipR: { type: 'ball', coneMax: 150, twistMax: 60 },
  spine: { type: 'ball', coneMax: 60, twistMax: 45 },
  chest: { type: 'ball', coneMax: 50, twistMax: 40 },
  neck: { type: 'ball', coneMax: 70, twistMax: 80 },
  head: { type: 'ball', coneMax: 60, twistMax: 80 },
  wristL: { type: 'ball', coneMax: 85, twistMax: 90 },
  wristR: { type: 'ball', coneMax: 85, twistMax: 90 },
  /* Fingers: handPoses.js proven fist 60/75/65, thumb 45/60/50,
     grip 75/85/75. Gate max = grip + 10deg headroom, min = -5
     (no hyperextension). 5 fingers x 3 segments x 2 hands = 30
     channels; a rig missing channels is counted, not claimed. */
  finger: { type: 'hinge', flex: [-5, 95], thumbFlex: [-5, 80], twistMax: 8, channels: 30 },
  status: 'gate-limit-unverified-vs-t8',
});

/* Retarget profile: semantic roles (retarget.js) + FBIK joints
   (t7-fbik.js T7_FBIK_JOINTS). Extra roles only where measured
   (Chatur arm3/arm4); tail/ear roles exist in retarget.js. */
export const RETARGET_PROFILE = Object.freeze({
  roles: ['hips', 'spine', 'chest', 'neck', 'head',
    'shoulderL', 'elbowL', 'wristL', 'shoulderR', 'elbowR', 'wristR',
    'hipL', 'kneeL', 'ankleL', 'hipR', 'kneeR', 'ankleR'],
  extraRoles: ['shoulder3L', 'elbow3L', 'wrist3L', 'shoulder3R', 'elbow3R', 'wrist3R', 'tail', 'tailTip', 'earL', 'earR'],
  fbikJoints: ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot',
    'RightUpLeg', 'RightLeg', 'RightFoot'],
  alias: { Chest: ['Chest', 'Spine2'], Spine: ['Spine', 'Spine1'] },
  proportions: 'measured per rig at spawn (own bone lengths); never source proportions',
});

/* Own-weights audit spec (AGENTS.md rig law). Each model keeps
   ITS OWN weights; a shared/template weight set is a FAIL. */
export const WEIGHTS_SPEC = Object.freeze({
  maxInfluences: 4,
  limitMethod: 'continuous top-4 (seam_safe_smooth.top4 / smooth_weights.limit4), never hard-cut',
  uvSeam: 'seam copies carry identical weights (rig_inspect.py seams)',
  fit: 'skeleton fitted to body landmarks, never total mesh height (cone-face law)',
  hair: 'hair/shoulder-resting geometry fades onto Head geodesically (head_territory.py)',
  deadBones: 'bone present with zero skinned verts = dead, counted not claimed (handPoses note)',
});

/* Targeting: cleaner fighting = facing, contact and tracking
   are gated, not eyeballed. */
export const TARGETING_SPEC = Object.freeze({
  facingDotVelocityMin: 0.999, // facing == velocity direction, per frame
  opponentTrackMaxDeg: 12,     // idle/stance facing error vs opponent
  contactMaxErrM: 0.03,        // throw/grapple hand contact vs solved receiver body
  footPlantMaxSlideMPerFrame: 0.002, // planted foot slide at 60Hz (retarget cleanFootSlide)
  floorPenetrationMaxM: 0,
});

/* Capsule/self-collision: radii mirror limb-collision-baked.json
   (fractions of standing height H). Solver order is fixed:
   animation pose -> limb de-penetration -> spring hair/cloth. */
export const CAPSULE_SPEC = Object.freeze({
  radiiFracOfHeight: { pelvis: 0.07, abdomen: 0.062, chest: 0.068, upperChest: 0.062,
    neck: 0.035, head: 0.058, shoulder: 0.033, upperArm: 0.027, forearm: 0.022,
    thigh: 0.047, shin: 0.034 },
  torsoStack: ['Hips->Spine', 'Spine->Spine1', 'Spine1->Chest', 'Chest->Neck', 'Neck->Head', 'Head'],
  opponents: 'opponent body capsules + floor plane y=0 included',
  maxCorrectionRadPerFrame: 0.6,
  cleanPosesUntouched: true,
  penetrationMaxM: 0.001, // gate tolerance; solver target is 0
});

/* Hair/cloth physics defaults (springbones.js): per-character
   overrides recorded in the profile, never silently global. */
export const PHYSICS_SPEC = Object.freeze({
  solver: 'verlet spring chains (VRM-springbone-compatible params)',
  defaults: { stiffness: 0.9, dragForce: 0.35, gravityPower: 0.6, hitRadius: 0.06 },
  order: 'after animation + limb de-penetration, every frame',
  stretchMaxRatio: 1.02, // chain segment length vs rest, gate
});

/* Abilities/mechanics: constants mirror t8-systems.js / rage.js.
   Per-character move assignment (which move is Heat Engager /
   Smash / Tornado / Rage Art) comes from held frame data +
   the fighter's own moveset; unassigned = UNMAPPED below. */
export const ABILITIES_SPEC = Object.freeze({
  heat: { gaugeFrames: 900, burstCostFrames: 300, chipRate: 0.20,
          engagerRecoverable: 30, t8MaxHp: 180, drainPerHpTaken: 2, drainPer2Blocked: 1 },
  rage: { threshold: 0.25, artDamage: 32, artNotation: 'R.1+2', driveNotation: 'RD.3+4',
          rule: 'art OR drive per round (T7), synthesized from own strongest strike (rage.js)' },
  tornado: { rule: 'once per combo, replaces T7 screw (t8-systems.js)' },
  stage: { hardBreakHits: 2, gimmicks: ['blast', 'bound', 'hard-wall', 'hard-floor'] },
  sim: { tickHz: 60, deterministic: true, source: 'kumite-core.js + t8-systems.js event model' },
});

/* 60Hz gate thresholds. A frame FAILS the named family; a
   character is dynamic-clean only with 0 failing frames across
   the gated clip set. Families match the recorded defect counts
   (ankle / crush-stretch / knee / handcuff / facing). */
export const GATE = Object.freeze({
  tickHz: 60,
  crush: { minSegmentRatio: 0.82 },     // segment length vs rest (crushed arm/leg)
  stretch: { maxSegmentRatio: 1.18 },   // stretched skin/bone segment
  twist: { maxTwistDeg: 35 },           // limb twist vs rest frame (per-joint twistMax wins if lower)
  handcuff: { maxWristBehindBackM: 0.02, note: 'both wrists pinned behind pelvis plane = handcuff defect' },
  facing: { minDotVelocity: TARGETING_SPEC.facingDotVelocityMin },
  contact: { maxErrM: TARGETING_SPEC.contactMaxErrM },
  penetration: { maxM: CAPSULE_SPEC.penetrationMaxM },
  ankle: { flex: JOINT_LIMITS.ankleL.flex },
  knee: { flex: JOINT_LIMITS.kneeL.flex },
});

/** Build one character's profile. measured = optional audited
    facts for THIS character ({fingerChannels, chains, weightsOwn,
    heatMoves:{engager,smash,tornado,rageArt}, physics:{...}});
    anything unmeasured stays UNMAPPED — never invented. */
export function characterProfile(id, measured = {}) {
  const ex = CHARACTER_EXCEPTIONS[id] || {};
  const fingerChannels = measured.fingerChannels ?? ex.fingerChannels ?? null;
  return {
    id,
    lockedUntouched: LOCKED_UNTOUCHED[id] || null,
    jointLimits: JOINT_LIMITS,
    retarget: { ...RETARGET_PROFILE,
      extraRolesActive: ex.extraArmPairs ? RETARGET_PROFILE.extraRoles.slice(0, 6) : [] },
    weights: { spec: WEIGHTS_SPEC, ownWeights: measured.weightsOwn ?? 'UNMAPPED' },
    targeting: TARGETING_SPEC,
    ik: { solver: 't7-fbik solveT7FullBody (global chain retarget + FBIK sweep)',
          chains: measured.chains || ex.chains || 'UNMAPPED' },
    collision: CAPSULE_SPEC,
    fingers: { channels: fingerChannels, channelsMax: 30,
               scheme: ex.fingerScheme || measured.fingerScheme || 'UNMAPPED',
               drivable: fingerChannels === 30 },
    physics: { ...PHYSICS_SPEC, overrides: measured.physics || {} },
    abilities: { spec: ABILITIES_SPEC,
                 moves: measured.heatMoves || { engager: 'UNMAPPED', smash: 'UNMAPPED', tornado: 'UNMAPPED', rageArt: 'UNMAPPED' } },
  };
}

/** Registry for a roster id list (caller passes FULL_ROSTER ids;
    this module invents no roster). measuredById optional. */
export function buildRegistry(rosterIds, measuredById = {}) {
  const profiles = {};
  for (const id of rosterIds) profiles[id] = characterProfile(id, measuredById[id] || {});
  return { tickHz: TICK_HZ, denominators: DENOMINATORS, profiles };
}

/** Coverage with honest denominators: mapped vs UNMAPPED. */
export function coverage(registry) {
  const ps = Object.values(registry.profiles);
  const d = ps.length;
  const count = (fn) => ps.filter(fn).length;
  const row = (n) => ({ n, d, pct: d ? +(100 * n / d).toFixed(1) : 0 });
  return {
    characters: d,
    jointLimits: row(d), // gate limits apply to every profile
    retargetProfile: row(d),
    ownWeightsMapped: row(count((p) => p.weights.ownWeights !== 'UNMAPPED')),
    ikChainsMapped: row(count((p) => p.ik.chains !== 'UNMAPPED')),
    fingerChannelsFull30: row(count((p) => p.fingers.drivable)),
    fingerSchemeMapped: row(count((p) => p.fingers.scheme !== 'UNMAPPED')),
    abilityMovesMapped: row(count((p) => Object.values(p.abilities.moves).every((v) => v !== 'UNMAPPED'))),
    lockedUntouched: row(count((p) => p.lockedUntouched)),
  };
}

/** One 60Hz frame gate. frame = measured values for one tick:
    { segmentRatios:{name:ratio}, twistDeg:{joint:deg},
      jointFlexDeg:{joint:deg}, wristBehindBackM:[l,r],
      facingDotVelocity, contactErrM, penetrationM }
    Returns { pass, failures:[{family, joint?, value, limit}] }.
    Missing measurements are reported as 'unmeasured', never pass. */
export function gateFrame(frame = {}) {
  const failures = [], unmeasured = [];
  const seg = frame.segmentRatios;
  if (!seg) unmeasured.push('crush', 'stretch');
  else for (const [name, r] of Object.entries(seg)) {
    if (r < GATE.crush.minSegmentRatio) failures.push({ family: 'crush', joint: name, value: r, limit: GATE.crush.minSegmentRatio });
    if (r > GATE.stretch.maxSegmentRatio) failures.push({ family: 'stretch', joint: name, value: r, limit: GATE.stretch.maxSegmentRatio });
  }
  if (!frame.twistDeg) unmeasured.push('twist');
  else for (const [joint, deg] of Object.entries(frame.twistDeg)) {
    const lim = Math.min(GATE.twist.maxTwistDeg, JOINT_LIMITS[joint]?.twistMax ?? GATE.twist.maxTwistDeg);
    if (Math.abs(deg) > lim) failures.push({ family: 'twist', joint, value: deg, limit: lim });
  }
  if (!frame.jointFlexDeg) unmeasured.push('jointLimits');
  else for (const [joint, deg] of Object.entries(frame.jointFlexDeg)) {
    const lim = JOINT_LIMITS[joint];
    if (lim?.flex && (deg < lim.flex[0] || deg > lim.flex[1]))
      failures.push({ family: joint.startsWith('ankle') ? 'ankle' : joint.startsWith('knee') ? 'knee' : 'jointLimit',
                      joint, value: deg, limit: lim.flex });
  }
  if (!frame.wristBehindBackM) unmeasured.push('handcuff');
  else if (frame.wristBehindBackM.every((v) => v > GATE.handcuff.maxWristBehindBackM))
    failures.push({ family: 'handcuff', value: frame.wristBehindBackM, limit: GATE.handcuff.maxWristBehindBackM });
  if (frame.facingDotVelocity == null) unmeasured.push('facing');
  else if (frame.facingDotVelocity < GATE.facing.minDotVelocity)
    failures.push({ family: 'facing', value: frame.facingDotVelocity, limit: GATE.facing.minDotVelocity });
  if (frame.contactErrM == null) unmeasured.push('contact');
  else if (frame.contactErrM > GATE.contact.maxErrM)
    failures.push({ family: 'contact', value: frame.contactErrM, limit: GATE.contact.maxErrM });
  if (frame.penetrationM == null) unmeasured.push('penetration');
  else if (frame.penetrationM > GATE.penetration.maxM)
    failures.push({ family: 'penetration', value: frame.penetrationM, limit: GATE.penetration.maxM });
  return { pass: failures.length === 0 && unmeasured.length === 0, failures, unmeasured };
}

/** Gate a clip: frames at 60Hz. Dynamic-clean requires every
    frame measured and passing; unmeasured frames block clean. */
export function gateClip(frames) {
  const byFamily = {};
  let failing = 0, unmeasured = 0;
  frames.forEach((f, i) => {
    const r = gateFrame(f);
    if (r.failures.length) failing++;
    if (r.unmeasured.length) unmeasured++;
    for (const x of r.failures) (byFamily[x.family] ||= []).push(i);
  });
  return { frames: frames.length, tickHz: TICK_HZ, failingFrames: failing,
           unmeasuredFrames: unmeasured, byFamily,
           dynamicClean: frames.length > 0 && failing === 0 && unmeasured === 0 };
}
