/* ============================================================
   WESTERN HEART — mesh/skeleton frame fix (2026-12-22 owner
   verdict: Charger/Dio/Burger "really broken all types ways",
   Pantera/Purple Rain/Negativo good).

   Measured root cause (Burger/Charger, same template rig):
   the MESH and the SKELETON sit 90 degrees apart at rest.
   Geometry bbox x=0.63 z=1.80 (arm span along Z, mesh faces
   +X, front render is a profile) while the skeleton's arms
   span X (LeftHand x=-0.71, RightHand x=+0.71) and its toes
   point -Z. The inverse-bind matrices make the rest pose
   render coherent, so bind renders look fine; the moment a
   clip rotates bones in the skeleton's frame, vertices
   weighted in the mesh's frame swing through the wrong axis
   — shattered stance, leg slabs, knee-back 25-59deg, posed
   width/height 1.15-1.37 in the 60 Hz gate. Pantera/Purple
   Rain/Negativo geometry arm span and skeleton arm span are
   the same axis; they are untouched by this pass.

   Fix, once per geometry at instance creation (same contract
   as skin-cleanup.js; source GLBs untouched): when the
   geometry's horizontal span axis is perpendicular to the
   skeleton's arm-span axis, rotate the geometry (positions
   + normals) about Y by the snapped quarter-turn that aligns
   the mesh's toe direction (toe-weighted vertex centroid
   minus foot-weighted centroid, geometry-local) with the
   skeleton's toe direction. Bind matrices are deliberately
   NOT compensated: the rotated geometry is the re-authored
   model whose mesh faces where its skeleton faces, which is
   what the retarget and the facing table assume. The model
   then needs its model-facing.json entry to name the
   SKELETON's facing (burger/charger: -Z, so the instance
   flip presents both at +Z).
   ============================================================ */
import * as THREE from 'three';

const fixed = new WeakSet();

function armCentroidLocal(mesh, side) {
  // Centroid of dominant-weighted arm/hand vertices, geometry-local.
  const geo = mesh.geometry;
  const pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  if (!pos || !si || !sw || !mesh.skeleton) return null;
  const re = new RegExp('^' + side + 'Arm$', 'i');
  const isArm = mesh.skeleton.bones.map((b) => re.test(b.name));
  if (!isArm.some(Boolean)) return null;
  let x = 0, z = 0, n = 0;
  const step = Math.max(1, Math.floor(pos.count / 120000));
  for (let i = 0; i < pos.count; i += step) {
    let bk = 0;
    for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, bk)) bk = k;
    if (sw.getComponent(i, bk) < 0.25 || !isArm[si.getComponent(i, bk)]) continue;
    x += pos.getX(i); z += pos.getZ(i); n++;
  }
  return n ? { x: x / n, z: z / n } : null;
}

/** Align every perpendicular mesh/skeleton pair under `model`. */
export function fixRigFrames(model) {
  if (globalThis.__WH_RIG_FRAME_FIX === false) return null;
  const meshes = [];
  model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton && o.geometry) meshes.push(o); });
  model.updateMatrixWorld(true);
  let rotated = 0;
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    if (fixed.has(geo)) continue;
    fixed.add(geo);
    const bones = {};
    for (const b of mesh.skeleton.bones) if (!bones[b.name]) bones[b.name] = b;
    const la = bones.LeftArm, ra = bones.RightArm;
    if (!la || !ra || !geo.attributes.position) continue;
    const lp = la.getWorldPosition(new THREE.Vector3());
    const rp = ra.getWorldPosition(new THREE.Vector3());
    const armX = Math.abs(lp.x - rp.x), armZ = Math.abs(lp.z - rp.z);
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const spanX = bb.max.x - bb.min.x, spanZ = bb.max.z - bb.min.z;
    const armAlongX = armX > armZ * 1.35, armAlongZ = armZ > armX * 1.35;
    const geomAlongX = spanX > spanZ * 1.35, geomAlongZ = spanZ > spanX * 1.35;
    const mismatch = (armAlongX && geomAlongZ) || (armAlongZ && geomAlongX);
    (globalThis.__WH_RIG_FRAME_STATS = globalThis.__WH_RIG_FRAME_STATS || [])
      .push({ mesh: mesh.name, armX, armZ, spanX, spanZ, mismatch });
    if (!mismatch) continue;
    // Quarter-turn aligning the geometry span axis with the arm
    // axis; sign chosen so the mesh's left arm lands on the
    // skeleton's left side. (Toe-centroid sign measured unreliable
    // on this template: burger/charger disagreed.)
    const leftC = armCentroidLocal(mesh, 'Left');
    const rightC = armCentroidLocal(mesh, 'Right');
    if (!leftC || !rightC) continue;
    const hipsB = bones.Hips;
    const hipsP = hipsB ? hipsB.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
    // Local left-minus-right along the geometry span axis vs world
    // left-minus-right along the arm axis. R_y(+90) maps local
    // (x,z)->(z,-x); R_y(-90) maps (x,z)->(-z,x).
    const localLR = geomAlongZ ? (leftC.z - rightC.z) : (leftC.x - rightC.x);
    const worldLR = armAlongX ? (lp.x - rp.x) : (lp.z - rp.z);
    let ang;
    if (geomAlongZ && armAlongX) ang = (localLR * worldLR > 0) ? Math.PI / 2 : -Math.PI / 2;
    else ang = (localLR * worldLR > 0) ? -Math.PI / 2 : Math.PI / 2;
    void hipsP;
    const rotateY = (a) => {
      const cos = Math.cos(a), sin = Math.sin(a);
      const attrs = [geo.attributes.position, geo.attributes.normal,
        ...((geo.morphAttributes && geo.morphAttributes.position) || [])];
      for (const attr of attrs) {
        if (!attr) continue;
        for (let i = 0; i < attr.count; i++) {
          const x = attr.getX(i), z = attr.getZ(i);
          attr.setX(i, x * cos + z * sin);
          attr.setZ(i, -x * sin + z * cos);
        }
        attr.needsUpdate = true;
      }
    };
    rotateY(ang);
    // Facing check (2026-12-23): the quarter-turn aligns the span
    // axis but can leave the mesh facing opposite its skeleton
    // (Charger: mesh +Z, template toes -Z; bind front render showed
    // his back and stance knees bent backward in the gate, while
    // Burger's +90 turn landed mesh and skeleton both -Z). Measure
    // mesh toe direction (toe-weighted minus foot-weighted vertex
    // centroids, skinned to world at rest) against skeleton toe
    // direction; if opposed, half-turn the geometry and swap
    // Left/Right joint indices so each limb keeps its own side.
    let halfTurn = false;
    {
      model.updateMatrixWorld(true);
      const toeBones = new Set(), footBones = new Set();
      mesh.skeleton.bones.forEach((b, i) => {
        if (/ToeBase$/.test(b.name)) toeBones.add(i);
        if (/Foot$/.test(b.name)) footBones.add(i);
      });
      const siA = geo.attributes.skinIndex, swA = geo.attributes.skinWeight;
      const posA = geo.attributes.position;
      if (siA && swA && toeBones.size && footBones.size) {
        const cen = { toe: new THREE.Vector3(), foot: new THREE.Vector3() };
        const cnt = { toe: 0, foot: 0 };
        const v = new THREE.Vector3();
        const step = Math.max(1, Math.floor(posA.count / 120000));
        for (let i = 0; i < posA.count; i += step) {
          let bk = 0;
          for (let k = 1; k < 4; k++) if (swA.getComponent(i, k) > swA.getComponent(i, bk)) bk = k;
          if (swA.getComponent(i, bk) <= 0) continue;
          const b = siA.getComponent(i, bk);
          const kind = toeBones.has(b) ? 'toe' : footBones.has(b) ? 'foot' : null;
          if (!kind) continue;
          v.fromBufferAttribute(posA, i);
          mesh.applyBoneTransform(i, v);
          v.applyMatrix4(mesh.matrixWorld);
          cen[kind].add(v); cnt[kind]++;
        }
        (globalThis.__WH_RIG_FRAME_STATS).push({ mesh: mesh.name, toeCnt: cnt.toe, footCnt: cnt.foot });
        if (cnt.toe <= 10 || cnt.foot <= 10) {
          // Defective weights can leave toe/foot bones with almost
          // no dominant vertices (Charger). Fall back to foot
          // geometry: lowest vertices reach further toward the
          // toes than the heel, measured from the ankle bones.
          const skelDir = new THREE.Vector3();
          for (const side of ['Left', 'Right']) {
            const toe = bones[side + 'ToeBase'], foot = bones[side + 'Foot'];
            if (toe && foot) skelDir.add(
              toe.getWorldPosition(new THREE.Vector3())
                .sub(foot.getWorldPosition(new THREE.Vector3())));
          }
          skelDir.y = 0;
          const ankle = bones.LeftFoot && bones.RightFoot
            ? bones.LeftFoot.getWorldPosition(new THREE.Vector3())
              .add(bones.RightFoot.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5)
            : null;
          if (ankle && skelDir.lengthSq() > 1e-8) {
            skelDir.normalize();
            geo.computeBoundingBox();
            const yCut = geo.boundingBox.min.y
              + (geo.boundingBox.max.y - geo.boundingBox.min.y) * 0.08;
            const v2 = new THREE.Vector3();
            let fwdReach = 0, backReach = 0;
            const step2 = Math.max(1, Math.floor(posA.count / 200000));
            for (let i = 0; i < posA.count; i += step2) {
              if (posA.getY(i) > yCut) continue;
              v2.fromBufferAttribute(posA, i);
              mesh.applyBoneTransform(i, v2);
              v2.applyMatrix4(mesh.matrixWorld);
              const d = v2.sub(ankle).dot(skelDir);
              if (d > fwdReach) fwdReach = d;
              if (-d > backReach) backReach = -d;
            }
            (globalThis.__WH_RIG_FRAME_STATS).push({
              mesh: mesh.name, footReach: { fwdReach, backReach }, skelToeDir: skelDir.toArray(),
            });
            if (backReach > fwdReach * 1.25) {
              halfTurn = true;
              rotateY(Math.PI);
              const swap = new Map();
              mesh.skeleton.bones.forEach((b, i) => {
                const m = b.name.match(/^(Left|Right)(.+)$/);
                if (!m) return;
                const other = mesh.skeleton.bones.findIndex(
                  (o) => o.name === (m[1] === 'Left' ? 'Right' : 'Left') + m[2]);
                if (other >= 0) swap.set(i, other);
              });
              for (let i = 0; i < siA.count; i++) for (let k = 0; k < 4; k++) {
                const b = siA.getComponent(i, k);
                if (swap.has(b)) siA.setComponent(i, k, swap.get(b));
              }
              siA.needsUpdate = true;
            }
          }
        }
        if (cnt.toe > 10 && cnt.foot > 10) {
          const meshDir = cen.toe.multiplyScalar(1 / cnt.toe)
            .sub(cen.foot.multiplyScalar(1 / cnt.foot)); meshDir.y = 0;
          const skelDir = new THREE.Vector3();
          for (const side of ['Left', 'Right']) {
            const toe = bones[side + 'ToeBase'], foot = bones[side + 'Foot'];
            if (toe && foot) skelDir.add(
              toe.getWorldPosition(new THREE.Vector3())
                .sub(foot.getWorldPosition(new THREE.Vector3())));
          }
          skelDir.y = 0;
          (globalThis.__WH_RIG_FRAME_STATS).push({
            mesh: mesh.name, meshToeDir: meshDir.toArray(), skelToeDir: skelDir.toArray(),
          });
          if (meshDir.lengthSq() > 1e-8 && skelDir.lengthSq() > 1e-8
              && meshDir.normalize().dot(skelDir.normalize()) < 0) {
            halfTurn = true;
            rotateY(Math.PI);
            const swap = new Map();
            mesh.skeleton.bones.forEach((b, i) => {
              const m = b.name.match(/^(Left|Right)(.+)$/);
              if (!m) return;
              const other = mesh.skeleton.bones.findIndex(
                (o) => o.name === (m[1] === 'Left' ? 'Right' : 'Left') + m[2]);
              if (other >= 0) swap.set(i, other);
            });
            for (let i = 0; i < siA.count; i++) for (let k = 0; k < 4; k++) {
              const b = siA.getComponent(i, k);
              if (swap.has(b)) siA.setComponent(i, k, swap.get(b));
            }
            siA.needsUpdate = true;
          }
        }
      }
    }
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    rotated++;
    (globalThis.__WH_RIG_FRAME_STATS).push({ mesh: mesh.name, rotatedDeg: ang * 180 / Math.PI, halfTurn, leftC, rightC });
  }
  return { rotated };
}
