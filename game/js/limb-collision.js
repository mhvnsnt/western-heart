/* ============================================================
   WESTERN HEART — Limb self-collision (FK arm/leg de-penetration)
   Owner 2026-12-23 22:26 CST: "Chatur arms through herself;
   self-collision all models universal roster Tekken way no clip
   self/floor/each other."
   Owner 2026-12-24: Ryusan approved perfect (locked, untouched);
   Chatur clipping/twisting fix, fully clean self-collision all
   models, Tekken 8 data/files baked universal where held,
   legitimate owned/community decoded routes, honest held counts.
   Signed: Muse Fringe.

   V2 (Dec 24) fixes two measured gaps in the Dec 23 standalone:
   (1) Chatur's real waist arms are Rigify DEF bones
       (DEF-upper_armL002 -> DEF-upper_armL003 -> DEF-forearmL002
       -> DEF-forearmL003 -> DEF-handL001), NOT "LeftArm2" — v1
       discovery never found them on the actual rig, so the lower
       pair stayed unsolved in-game. Discovery now matches the
       real DEF pattern and excludes MCH/ORG/VIS/IK/FK/tweak
       control bones (Ryusan's rig carries hundreds).
   (2) springbones.bodyColliders() on main is 9 capsules with no
       pelvis/abdomen/forearm/shin — lower arms through the
       abdomen had no surface to solve against. This module now
       owns the full universal capsule spec (bodyCapsuleSpec):
       pelvis/abdomen/chest/upper-chest/neck/head/shoulders plus
       every limb segment of every pair. The same spec is baked
       to game/data/limb-collision-baked.json and applied to
       every fighter at spawn (universal, all 83 roster rigs;
       rigs with no discoverable chains are counted, not claimed).

   HONEST HELD (Tekken 8): 0 meshes / 0 clips / 0 collision code
   held (Xbox Standard + passes owned, install encrypted;
   game/assets/anim/t8/T8-PULL-REGISTRY.json). No T8 file is
   claimed pulled or baked. Method is the Tekken-class stack
   collision.js documents (PhAT capsules + PBD projection + IK
   de-penetration) on WH's own rigs/clips (Tekken 7 decoded bank
   already in game).

   ROOT CAUSE (audited Dec 23): the landed 15-capsule set
   (springbones.js bodyColliders) only resolves hair/cloth spring
   chains. Animated FK limbs were explicitly NOT capsule-resolved
   (docs/PROOF-SYSTEMS-COLLISION-2026-12-23.md honest limit), and
   bodyColliders only builds ONE Left + ONE Right arm — Chatur's
   second (lower) arm pair has no capsules at all, neither as a
   thing that gets pushed out of her torso nor as a surface her
   hair/cloth/other arms collide against.

   METHOD (Tekken-class / UE PhAT + IK de-penetration, the same
   stack collision.js already documents): every limb segment is a
   capsule; after the animation pose is evaluated, each segment
   capsule is tested against torso/head/pelvis capsules, the
   OTHER limb capsules (including extra arm pairs), the floor
   plane, and the opponent's body capsules. Penetration is
   resolved by moving the distal joint (elbow, then wrist; knee,
   then ankle) out along the contact normal while preserving
   segment length — a position-projection (PBD) step on the joint
   positions. The THREE adapter then aims each bone at its
   corrected child joint (same aim math as springbones._aimBone),
   so skin follows the corrected skeleton. No clip data is
   rewritten; approved moves keep their shape and only the
   penetrating frames get pushed to the body surface, exactly how
   Tekken/UE keep forearms out of the chest in grapples.

   This core is three-free (plain [x,y,z] arrays) so it is
   unit-testable in Node. Bone discovery + quaternion write-back
   live in the adapter (limb-collision-three.js, to land beside
   springbones.js in game/js/).
   ============================================================ */

import { clampChainFlex, measureFlexDeg, overridesForModel } from './joint-limits.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.sqrt(dot(a, a));
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

/** Closest points between segments p1-q1 and p2-q2.
    Returns { c1, c2, dist } (Ericson, Real-Time Collision Detection 5.1.9). */
export function segSegClosest(p1, q1, p2, q2) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2);
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s, t;
  if (a <= 1e-12 && e <= 1e-12) { s = 0; t = 0; }
  else if (a <= 1e-12) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2), denom = a * e - b * b;
      s = denom > 1e-12 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = add(p1, scale(d1, s)), c2 = add(p2, scale(d2, t));
  return { c1, c2, dist: len(sub(c1, c2)), s, t };
}

/** Penetration of capsule A (a0-a1, ra) into capsule B (b0-b1, rb).
    >0 = overlap depth in metres; normal points from B toward A
    (the direction A must move to exit). */
export function capsuleCapsulePenetration(a0, a1, ra, b0, b1, rb) {
  const { c1, c2, dist } = segSegClosest(a0, a1, b0, b1);
  const pen = ra + rb - dist;
  let normal;
  if (dist > 1e-9) normal = scale(sub(c1, c2), 1 / dist);
  else {
    // Segments intersect: exit sideways, perpendicular to A.
    const d = sub(a1, a0);
    const up = Math.abs(d[1]) < 0.9 * (len(d) || 1) ? [0, 1, 0] : [1, 0, 0];
    normal = [
      d[1] * up[2] - d[2] * up[1],
      d[2] * up[0] - d[0] * up[2],
      d[0] * up[1] - d[1] * up[0],
    ];
    const nl = len(normal) || 1;
    normal = scale(normal, 1 / nl);
  }
  return { pen, normal, pointA: c1, pointB: c2 };
}

/* Limb chain discovery by bone name. Covers the standard pair AND
   extra pairs, including Chatur's REAL Rigify waist arms:
     primary: LeftArm -> DEF-upper_armL001 -> LeftForeArm
              -> DEF-forearmL001 -> LeftHand
     waist:   DEF-upper_armL002 -> DEF-upper_armL003
              -> DEF-forearmL002 -> DEF-forearmL003 -> DEF-handL001
   (measured on roster/rahkasa model-rigged-textured.glb bone list,
   Dec 23 rebuild lane; four arms canon, waist pair reparented to
   Spine1 there). Also matched: LeftArm2, LowerLeftArm, Arm_L_2,
   mixamorig:LeftArm, DEF-upper_arm.L, upperarm_l / lowerarm_l.
   Control bones are NEVER chains: MCH-/ORG-/VIS- prefixes and
   _ik/_fk/tweak/target/pole/parent/spin/heel/roll/rock suffixes
   (Ryusan/Mina rig: 521 bones, most of them controls). */
const CONTROL = /^(mch|org|vis)[-_.]|(_|-)(ik|fk|tweak|target|pole|parent|spin|heel|roll|rock|widget)(_|-|\d|$)|tweak|_parent/i;
const SIDE = (n) => {
  if (/(^|[^a-z])l(eft)?([^a-z]|$)/i.test(n) || /left/i.test(n) || /\.l$/i.test(n) || /_l(_|\d|$)/i.test(n) || /[a-z]L\d{3}$/.test(n)) return 'L';
  if (/(^|[^a-z])r(ight)?([^a-z]|$)/i.test(n) || /right/i.test(n) || /\.r$/i.test(n) || /_r(_|\d|$)/i.test(n) || /[a-z]R\d{3}$/.test(n)) return 'R';
  return null;
};
const PAIR = (n) => {
  // Rigify DEF waist arm: DEF-upper_armL002 / DEF-forearmL002 (002+ =
  // second pair; 001 is the primary arm's intermediate DEF bone).
  const def = n.match(/^DEF-(?:upper_arm|forearm)[LR](\d{3})$/i);
  if (def) return Number(def[1]) >= 2 ? 2 : 1;
  if (/^DEF-hand[LR]\d{3}$/i.test(n)) return 2; // primary hand is LeftHand/RightHand
  // "LowerLeftArm" = second pair; UE "lowerarm_l" = forearm of pair 1.
  if (/lower(left|right)|lower[._\-](left|right|l|r)\b|second|extra/i.test(n) && /arm|hand/i.test(n)) return 2;
  const m = n.match(/(?:arm|hand|forearm|upperarm|lowerarm)[._\- ]?([2-9])\b/i) ||
            n.match(/([2-9])[._\- ]?(?:arm|hand)/i);
  return m ? Number(m[1]) : 1;
};
const SEGMENT = (n) => {
  if (/forearm|lower_?arm|elbow/i.test(n)) return 'fore';
  if (/hand|wrist/i.test(n)) return 'hand';
  if (/upper_?arm|arm/i.test(n)) return 'upper';
  if (/upleg|upper_?leg|thigh/i.test(n)) return 'thigh';
  if (/foot|ankle/i.test(n)) return 'foot';
  if (/leg|shin|calf/i.test(n)) return 'shin';
  return null;
};
/* Canonical slot priority: LeftArm beats DEF-upper_armL001 (its own
   intermediate), LeftForeArm beats DEF-forearmL001, LeftHand beats
   any DEF hand for pair 1. Lower score wins the slot. */
const SLOT_RANK = (n) => (/^DEF-/i.test(n) ? 2 : /mixamorig/i.test(n) ? 1 : 0);

/** names: string[] of bone names. Returns chains:
    [{ key:'arm-L-1'|'arm-L-2'|'leg-R-1'|..., kind:'arm'|'leg', side, pair,
       upper, fore, hand } ...] with bone NAMES (adapter resolves bones).
    A chain needs at least upper+fore (arm) or thigh+shin (leg). */
export function discoverLimbChains(names) {
  const byKey = new Map();
  for (const raw of names) {
    const n = String(raw).split(':').pop();
    if (CONTROL.test(n)) continue;
    if (/finger|thumb|palm|toe|breast|butt|belly|pelvis[lr]|genital/i.test(n)) continue;
    const seg = SEGMENT(n);
    if (!seg) continue;
    const side = SIDE(n);
    if (!side) continue;
    const kind = (seg === 'thigh' || seg === 'shin' || seg === 'foot') ? 'leg' : 'arm';
    const pair = kind === 'arm' ? PAIR(n) : 1;
    // DEF intermediates of the primary arm/leg are not chain joints:
    // DEF-upper_armL001 sits BETWEEN LeftArm and LeftForeArm; the
    // 3-joint chain (LeftArm, LeftForeArm, LeftHand) already carries
    // it as a child. Same DEF-thighL001 / DEF-shinL001.
    if (/^DEF-(upper_arm|forearm|thigh|shin)[LR]001$/i.test(n)) continue;
    const key = `${kind}-${side}-${pair}`;
    if (!byKey.has(key)) byKey.set(key, { key, kind, side, pair, _rank: {} });
    const chain = byKey.get(key);
    const slot = seg === 'thigh' ? 'upper' : seg === 'shin' ? 'fore' : seg === 'foot' ? 'hand' : seg;
    const rank = SLOT_RANK(n);
    if (!chain[slot] || rank < chain._rank[slot]) {
      chain[slot] = raw;
      chain._rank[slot] = rank;
    }
  }
  return [...byKey.values()]
    .filter((c) => c.upper && c.fore)
    .map(({ _rank, ...c }) => c)
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Extra-arm body capsules (kept for hair/cloth consumers): for every
    additional discovered arm pair, upperArm/forearm descriptors in
    {bone, tailBone, radius, part} shape. H = standing height (m). */
export function extraArmColliders(chains, H) {
  const out = [];
  for (const c of chains) {
    if (c.kind !== 'arm' || c.pair === 1) continue;
    out.push({ bone: c.upper, tailBone: c.fore, radius: 0.027 * H, part: 'upperArm', pair: c.pair, side: c.side });
    out.push({ bone: c.fore, tailBone: c.hand || c.fore, radius: 0.022 * H, part: 'forearm', pair: c.pair, side: c.side });
  }
  return out;
}

/** FULL universal body capsule spec — the baked descriptor applied to
    every fighter (game/data/limb-collision-baked.json mirrors this).
    names: bone names on the rig; chains: discoverLimbChains(names).
    Returns [{bone, tailBone, radiusFrac, part, owner}] with radii as a
    fraction of standing height H. Torso stack (pelvis -> head) is
    owner 'body'; each limb segment + its shoulder is owner = chain
    key, so a chain never tests against itself but every OTHER limb
    (including Chatur's waist pair) and the opponent do. Missing
    torso bones are skipped and reported by the adapter audit —
    coverage is measured per rig, never assumed. */
export function bodyCapsuleSpec(names, chains) {
  const have = new Map();
  // First occurrence wins: canonical 'Neck'/'Head'/'Chest' precede the
  // lowercase DEF duplicates ('neck'/'head'/'chest') on Rigify rigs.
  for (const raw of names) {
    const k = String(raw).split(':').pop().toLowerCase();
    if (!have.has(k)) have.set(k, raw);
  }
  const B = (...cands) => {
    for (const c of cands) if (have.has(c.toLowerCase())) return have.get(c.toLowerCase());
    return null;
  };
  const out = [];
  const add = (bone, tailBone, radiusFrac, part, owner = 'body', extra = {}) => {
    if (bone) out.push({ bone, tailBone: tailBone || bone, radiusFrac, part, owner, ...extra });
  };
  const hips = B('Hips', 'Pelvis'), spine = B('Spine'), spine1 = B('Spine1', 'Spine2');
  const chest = B('Chest', 'Spine2', 'Spine1'), neck = B('Neck'), head = B('Head');
  add(hips, spine, 0.07, 'pelvis');
  add(spine, spine1, 0.062, 'abdomen');
  add(spine1, chest, 0.068, 'chest');
  add(chest, neck, 0.062, 'upperChest');
  add(neck, head, 0.035, 'neck');
  add(head, head, 0.058, 'head', 'body', { upFrac: 0.055 });
  for (const c of chains) {
    if (c.kind === 'arm' && c.pair === 1) {
      add(B(`${c.side === 'L' ? 'Left' : 'Right'}Shoulder`), c.upper, 0.033, 'shoulder', c.key);
    }
    const r = SEGMENT_RADIUS[c.kind];
    add(c.upper, c.fore, r.upper, c.kind === 'arm' ? 'upperArm' : 'thigh', c.key);
    add(c.fore, c.hand || c.fore, r.fore, c.kind === 'arm' ? 'forearm' : 'shin', c.key);
  }
  return out;
}

/* Segment radii as a fraction of standing height — same numbers as
   springbones.bodyColliders so the limb solver and the hair/cloth
   solver agree on how thick the body is. */
export const SEGMENT_RADIUS = {
  arm: { upper: 0.027, fore: 0.022 },
  leg: { upper: 0.047, fore: 0.034 },
};

/** Solve one frame of limb de-penetration.
    chains: [{ key, kind, joints: [proximal, mid, distal] ([x,y,z] each,
             MUTATED in place), radii: [rUpper, rFore] (m) }]
             joints[0] (shoulder/hip) is never moved — it is inside the
             torso by construction; the proximal segment is tested from
             t=trim so the shoulder socket itself is not a false contact.
    body:   [{ a, b, r, part, owner }] world capsules to stay out of:
             own torso/head/pelvis + own OTHER limbs + opponent body.
             `owner` = chain key for limb capsules, 'body'/'opponent'
             otherwise. A chain never tests against its own capsules or
             its same-side shoulder capsule.
    opts:   { floorY = 0, iterations = 4, trim = 0.3, margin = 0.002 }
    Returns { worstBefore, worstAfter, contacts } penetration in metres,
    measured the same way capsulePenetration() measures the hair gate. */
/* Contact filter (Dec 24 solver-on proof): leg-vs-leg and leg-vs-pelvis/
   abdomen are animation, not clip — the hip socket and crossed legs in
   an approved stance must never be pushed apart (Ryusan approved
   perfect, locked). Arms solve against torso/other limbs/opponent;
   legs solve against torso-upper, arms, floor and opponent. */
export function contactApplies(chain, capsule) {
  if (capsule.owner === chain.key) return false;
  // Same-side arm pairs (Chatur four arms canon) rest stacked/parallel:
  // contact between them is the pose, not clip.
  if (chain.kind === 'arm' && /^arm-/.test(String(capsule.owner)) &&
      String(capsule.owner).split('-')[1] === chain.key.split('-')[1]) return false;
  if (chain.kind === 'leg') {
    if (String(capsule.owner).startsWith('leg-')) return false;
    if (capsule.owner === 'body' && (capsule.part === 'pelvis' || capsule.part === 'abdomen')) return false;
  }
  return true;
}

export function solveLimbCollision(chains, body, opts = {}) {
  const floorY = opts.floorY ?? 0;
  const iterations = opts.iterations ?? 4;
  const trim = opts.trim ?? 0.3;
  const margin = opts.margin ?? 0.002;
  const deadband = opts.deadband ?? 0.03; // <=3cm = contact, not clip; approved poses stay untouched (Ryusan stance measured 0.039m at v2 fat radii)

  const measure = () => {
    let worst = 0, contacts = 0, worstPair = null;
    for (const c of chains) {
      const segs = segmentsOf(c, c.trim ?? trim);
      for (const s of segs) {
        for (const b of body) {
          if (!contactApplies(c, b)) continue;
          const { pen } = capsuleCapsulePenetration(s.a, s.b, s.r, b.a, b.b, b.r);
          if (pen > deadband) { contacts++; if (pen > worst) { worst = pen; worstPair = c.key + ' vs ' + b.owner + '/' + b.part; } }
        }
        const floorPen = floorY + s.r - Math.min(s.a[1], s.b[1]);
        if (floorPen > 0.002) { contacts++; if (floorPen > worst) worst = floorPen; } // floor: no deadband
      }
    }
    return { worst, contacts, worstPair };
  };

  const before = measure();
  // Joint-limit clamp (Dec 26 lane B): elbow/knee hinge flex per chain,
  // per-model overrides win. Audit BEFORE clamp names the defect
  // (Chatur ankle family is the foot chain in t7-fbik/adapter; here the
  // mid joint is elbow/knee). Clamp runs inside the PBD loop so
  // de-penetration and limits converge together, never fight after.
  const jointOverrides = opts.jointOverrides || overridesForModel(opts.modelId);
  const midBone = (c) => c.midBone || (c.kind === 'leg' ? 'Leg' : 'ForeArm');
  const jointAudit = chains.map((c) => ({
    chain: c.key, bone: midBone(c),
    flexBefore: +measureFlexDeg(c.joints).toFixed(2), clamped: false, excess: 0,
  }));
  const clampJoints = () => {
    chains.forEach((c, i) => {
      const r = clampChainFlex(c.joints, midBone(c), jointOverrides);
      if (r.clamped) { jointAudit[i].clamped = true; jointAudit[i].excess = +r.excess.toFixed(2); }
      jointAudit[i].flexAfter = +r.flexAfter.toFixed(2);
    });
  };

  for (let it = 0; it < iterations; it++) {
    let moved = 0;
    for (const c of chains) {
      // Distal first (wrist/ankle), then mid (elbow/knee): moving the
      // wrist fixes forearm-in-chest without swinging the whole arm;
      // the elbow pass then fixes upper-arm-in-torso/other-arm.
      moved += resolveJoint(c, 2, body, floorY, margin, trim, deadband);
      moved += resolveJoint(c, 1, body, floorY, margin, trim, deadband);
    }
    clampJoints();
    if (moved < 1e-6) break;
  }
  clampJoints();

  const after = measure();
  return { worstBefore: before.worst, worstAfter: after.worst, contacts: after.contacts, worstPairBefore: before.worstPair, worstPairAfter: after.worstPair, jointAudit };
}

function segmentsOf(c, trim) {
  const [j0, j1, j2] = c.joints;
  const a0 = add(j0, scale(sub(j1, j0), trim));
  return [
    { a: a0, b: j1, r: c.radii[0], joint: 1 },
    { a: j1, b: j2, r: c.radii[1], joint: 2 },
  ];
}

/* Move joints[idx] (and everything distal of it, rigidly) out of every
   penetrating capsule + the floor, then re-project onto the sphere of
   the segment's rest length around joints[idx-1] so the bone never
   stretches. Returns total movement (m). */
function resolveJoint(c, idx, body, floorY, margin, trim, deadband = 0.03) {
  const parent = c.joints[idx - 1];
  const restLen = len(sub(c.joints[idx], parent));
  let moved = 0;
  for (let pass = 0; pass < 10; pass++) {
    const segs = segmentsOf(c, c.trim ?? trim).filter((s) => s.joint >= idx);
    let push = [0, 0, 0], worst = 0;
    for (const s of segs) {
      for (const b of body) {
        if (!contactApplies(c, b)) continue;
        const { pen, normal } = capsuleCapsulePenetration(s.a, s.b, s.r, b.a, b.b, b.r);
        if (pen > deadband) { worst = Math.max(worst, pen); push = add(push, scale(normal, pen - deadband + margin)); }
      }
      const lowY = Math.min(s.a[1], s.b[1]);
      const floorPen = floorY + s.r - lowY;
      if (floorPen > 0.002) { worst = Math.max(worst, floorPen); push = add(push, [0, floorPen + margin, 0]); }
    }
    if (worst <= deadband && len(push) < 1e-9) break;
    const pl = len(push); if (pl > 0.12) push = scale(push, 0.12 / pl); // cap per pass: no snap
    for (let j = idx; j < c.joints.length; j++) {
      c.joints[j] = add(c.joints[j], push);
    }
    moved += len(push);
    // Length keep: joints[idx] back onto its rest sphere around parent;
    // distal joints ride the same correction so the forearm stays rigid.
    const d = sub(c.joints[idx], parent);
    const dl = len(d) || 1e-9;
    const corr = scale(d, restLen / dl - 1);
    for (let j = idx; j < c.joints.length; j++) c.joints[j] = add(c.joints[j], corr);
  }
  return moved;
}
