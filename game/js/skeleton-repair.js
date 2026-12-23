/* ============================================================
   WESTERN HEART — broken skeleton landmark repair (2026-12-22
   owner verdict: Charger/Dio/Burger "really broken all types
   ways"; Pantera/Purple Rain/Negativo looking good).

   Measured on Dio's authored rest: the mesh is a clean T-pose
   but the skeleton is not in it — RightArm (-0.20,1.50) ->
   RightForeArm (-0.25,0.82) -> RightHand (-0.29,0.22) hangs
   to the ground through the torso/leg (which is why RightArm
   owned 15.69% of dominant weights), LeftShoulder/LeftArm sit
   at x=0.07 inside the chest, LeftUpLeg crosses the centre
   line (x=-0.02 vs RightUpLeg -0.10), and the spine zigzags
   in depth (z 0.21 -> 0.34 -> 0.45 -> 0.26 -> 0.38). No weight
   cleanup can fix pivots that are not in the body: every clip
   rotates the torso around a ground-level hand pivot.

   Repair, per instance at creation (before retarget reads the
   rest pose; source GLBs untouched):
     - Paired core chains (Shoulder..Hand, UpLeg..ToeBase):
       when left/right landmarks are mirror-asymmetric by more
       than 0.07 * height and one side's segment lengths are
       anatomically plausible while the other's are not, mirror
       the plausible side onto the broken side.
     - Spine chain depth zigzag (sign-changing steps > 0.04 *
       height): depth set to the Hips->Neck line.
   Bone world positions are moved root-to-leaf and each moved
   bone's inverse-bind matrix is recomputed so
   boneWorld * inverseBind is unchanged: the rest mesh renders
   byte-identical, only the pivots the clips rotate about move
   into the body. Symmetric rigs (Pantera/Purple Rain/
   Negativo measured) are untouched. A/B: WH_SKELETON_REPAIR=off.
   ============================================================ */
import * as THREE from 'three';

const CHAINS = [
  ['Shoulder', 'Arm', 'ForeArm', 'Hand'],
  ['UpLeg', 'Leg', 'Foot', 'ToeBase'],
];
const SPINE = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'];

function chainScore(pts, H) {
  // Plausible limb: every segment 0.04H..0.24H, total reach < 0.62H.
  let score = 0, total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = pts[i].distanceTo(pts[i - 1]);
    total += len;
    if (len < 0.04 * H || len > 0.24 * H) score += 2;
    else if (len < 0.07 * H || len > 0.20 * H) score += 1;
  }
  if (total > 0.62 * H) score += 2;
  return score;
}

/** Repair mirror-broken core landmarks under `model`. */
export function repairSkeleton(model) {
  if (globalThis.__WH_SKELETON_REPAIR === false
    || (typeof process !== 'undefined' && process.env && process.env.WH_SKELETON_REPAIR === 'off')) return null;
  const meshes = [];
  model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton) meshes.push(o); });
  let repaired = 0;
  for (const mesh of meshes) {
    const bones = mesh.skeleton.bones;
    const byName = new Map();
    bones.forEach((b, i) => { if (!byName.has(b.name)) byName.set(b.name, i); });
    if (!byName.has('Hips') || !byName.has('LeftArm') || !byName.has('RightArm')) continue;
    model.updateMatrixWorld(true);
    const pos = bones.map((b) => b.getWorldPosition(new THREE.Vector3()));
    const hips = pos[byName.get('Hips')];
    // Anatomical left axis: NEVER LeftArm-RightArm alone — Dio's
    // broken RightArm (-0.20,1.50,0.04 vs LeftArm 0.07,1.27,0.27)
    // tilts that axis ~40 deg in plan view, and mirroring across
    // it sent the repaired right arm backward (-Z) instead of
    // out (-X): stance rendered as a corkscrew (eye-checked
    // 2026-12-23). Candidates are horizontal reaches that point
    // left; the longest wins (a T/A-pose arm reach is the most
    // trustworthy, a ground-hanging broken arm has little
    // horizontal reach).
    const horiz = (a, b) => { const v = pos[byName.get(a)].clone().sub(pos[byName.get(b)]); v.y = 0; return v; };
    const leftCands = [];
    if (byName.has('LeftHand') && byName.has('LeftShoulder')) leftCands.push(horiz('LeftHand', 'LeftShoulder'));
    if (byName.has('RightHand') && byName.has('RightShoulder')) leftCands.push(horiz('RightShoulder', 'RightHand'));
    if (byName.has('LeftShoulder') && byName.has('RightShoulder')) leftCands.push(horiz('LeftShoulder', 'RightShoulder'));
    if (byName.has('LeftUpLeg') && byName.has('RightUpLeg')) leftCands.push(horiz('LeftUpLeg', 'RightUpLeg'));
    leftCands.push(horiz('LeftArm', 'RightArm'));
    leftCands.sort((a, b) => b.lengthSq() - a.lengthSq());
    const left = leftCands[0];
    if (!left || left.lengthSq() < 1e-9) continue;
    left.normalize();
    const fwd = new THREE.Vector3().crossVectors(left, new THREE.Vector3(0, 1, 0)).normalize();
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pos) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const H = Math.max(0.5, (y1 - y0) * 1.15);
    const anat = (p) => {
      const d = p.clone().sub(hips);
      return { u: d.dot(left), v: d.y, w: d.dot(fwd) };
    };
    const world = (a) => hips.clone()
      .add(left.clone().multiplyScalar(a.u))
      .add(new THREE.Vector3(0, a.v, 0))
      .add(fwd.clone().multiplyScalar(a.w));
    const targets = new Map(); // bone index -> target world position
    for (const chain of CHAINS) {
      const L = chain.map((c) => byName.get('Left' + c));
      const R = chain.map((c) => byName.get('Right' + c));
      if (L.some((i) => i == null) || R.some((i) => i == null)) continue;
      const lPts = L.map((i) => pos[i]), rPts = R.map((i) => pos[i]);
      let asym = 0;
      for (let k = 0; k < chain.length; k++) {
        const a = anat(lPts[k]), b = anat(rPts[k]);
        asym = Math.max(asym, Math.abs(a.u + b.u), Math.abs(a.v - b.v), Math.abs(a.w - b.w));
      }
      if (asym < 0.07 * H) continue;
      const lScore = chainScore(lPts, H), rScore = chainScore(rPts, H);
      // Also penalise a chain whose joints cross the centre line.
      const cross = (pts, sign) => pts.some((p) => anat(p).u * sign < -0.01 * H) ? 2 : 0;
      const ls = lScore + cross(lPts, 1), rs = rScore + cross(rPts, -1);
      if (Math.abs(ls - rs) < 2) continue; // no clearly-good side: leave it
      const goodPts = ls < rs ? lPts : rPts;
      const badIdx = ls < rs ? R : L;
      const sign = ls < rs ? -1 : 1;
      chain.forEach((c, k) => {
        const a = anat(goodPts[k]);
        targets.set(badIdx[k], world({ u: sign * Math.abs(a.u), v: a.v, w: a.w }));
      });
      (globalThis.__WH_SKELETON_REPAIR_STATS = globalThis.__WH_SKELETON_REPAIR_STATS || [])
        .push({ mesh: mesh.name, chain: chain[0], asym, lScore: ls, rScore: rs, mirrored: ls < rs ? 'Left->Right' : 'Right->Left' });
    }
    // Spine depth zigzag.
    if (SPINE.every((s) => byName.has(s))) {
      const pts = SPINE.map((s) => anat(pos[byName.get(s)]));
      let zig = false;
      for (let k = 2; k < pts.length; k++) {
        const d1 = pts[k - 1].w - pts[k - 2].w, d2 = pts[k].w - pts[k - 1].w;
        if (d1 * d2 < 0 && Math.abs(d1) > 0.04 * H && Math.abs(d2) > 0.04 * H) zig = true;
      }
      if (zig) {
        for (let k = 1; k < SPINE.length - 1; k++) {
          const t = k / (SPINE.length - 1);
          const a = { ...pts[k], w: pts[0].w + (pts[pts.length - 1].w - pts[0].w) * t };
          targets.set(byName.get(SPINE[k]), world(a));
        }
        (globalThis.__WH_SKELETON_REPAIR_STATS = globalThis.__WH_SKELETON_REPAIR_STATS || [])
          .push({ mesh: mesh.name, chain: 'Spine', zigzag: true });
      }
    }
    if (!targets.size) continue;
    // Preserve boneWorld * inverseBind per moved bone (rest mesh
    // unchanged), then move root-to-leaf.
    const preserved = new Map();
    for (const i of targets.keys()) {
      preserved.set(i, bones[i].matrixWorld.clone().multiply(mesh.skeleton.boneInverses[i]));
    }
    const depth = (b) => { let d = 0; for (let p = b.parent; p; p = p.parent) d++; return d; };
    const order = [...targets.keys()].sort((a, b) => depth(bones[a]) - depth(bones[b]));
    for (const i of order) {
      const bone = bones[i];
      model.updateMatrixWorld(true);
      const parentInv = bone.parent
        ? bone.parent.matrixWorld.clone().invert() : new THREE.Matrix4();
      bone.position.copy(targets.get(i).applyMatrix4(parentInv));
      model.updateMatrixWorld(true);
      mesh.skeleton.boneInverses[i].copy(
        bone.matrixWorld.clone().invert().multiply(preserved.get(i)));
      repaired++;
    }
    mesh.skeleton.update();
  }
  return { repaired };
}
