/* ============================================================
   WESTERN HEART — Burger attires 2-7 rigging (2026-12-23).

   Measured: roster/burger/attires/attire{2..7}/model.glb are
   unrigged statues (1 mesh, 0 skins, 0 animations, ~1.0M
   verts each) wired in game/js/assets.js as burger-attire2..7
   (attire6 = burger-speed-demon, attire7 = burger-the-mouth).
   createInstance's rig gate refuses zero-skinned models, so
   selecting any of them threw. Attire 1's model-rigged.glb is
   the same body in the same A-pose (1,003,047 verts, 49-bone
   template skeleton), so the fix is a weight transfer, not a
   new rig: scale/centre the attire geometry onto the donor's
   bind bbox, copy JOINTS/WEIGHTS from the nearest donor
   vertex, and bind the donor skeleton (joint order + inverse
   bind matrices byte-identical, per ASSET-PIPELINE.md §3).

   Done at instance creation, same contract as rig-frame-fix /
   skin-reweight: source GLBs untouched, no 72 MB uncompressed
   rigged copies (ASSET-PIPELINE.md §6: shipped GLB < 20 MiB),
   and the rig-frame + reweight passes then treat the attire
   exactly like attire 1. Nearest-neighbour distances measured
   offline (tools/anim/burger_attire_rig_transfer.py): mean
   0.025-0.032 m, p99 0.09-0.14 m in donor space.
   ============================================================ */
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

export const BURGER_ATTIRE_KEYS = new Set([
  'burger-attire2', 'burger-attire3', 'burger-attire4', 'burger-attire5',
  'burger-attire6', 'burger-attire7', 'burger-speed-demon', 'burger-the-mouth',
]);

const riggedGeometry = new WeakMap(); // source geometry -> rigged clone

function firstSkinned(scene) {
  let found = null;
  scene.traverse((o) => { if (!found && o.isSkinnedMesh) found = o; });
  return found;
}

function transferGeometry(srcGeo, donorMesh) {
  const cached = riggedGeometry.get(srcGeo);
  if (cached) return cached;
  const geo = srcGeo.clone();
  const pos = geo.attributes.position;
  const donorPos = donorMesh.geometry.attributes.position;
  geo.computeBoundingBox();
  donorMesh.geometry.computeBoundingBox();
  let bb = geo.boundingBox; const db = donorMesh.geometry.boundingBox;
  // Attire statues ship arm-span along Z (depth along X) while
  // the donor bind geometry spans X. Quarter-turn the attire
  // into the donor frame first; sign from foot geometry (lowest
  // vertices reach further toward the toes than the heel), so
  // the mesh faces the donor's -Z.
  if ((bb.max.z - bb.min.z) > (bb.max.x - bb.min.x) * 1.35) {
    const yCut = bb.min.y + (bb.max.y - bb.min.y) * 0.08;
    const cx0 = (bb.min.x + bb.max.x) / 2;
    let posReach = 0, negReach = 0;
    const step = Math.max(1, Math.floor(pos.count / 200000));
    for (let i = 0; i < pos.count; i += step) {
      if (pos.getY(i) > yCut) continue;
      const d = pos.getX(i) - cx0;
      if (d > posReach) posReach = d;
      if (-d > negReach) negReach = -d;
    }
    const ang = posReach >= negReach ? Math.PI / 2 : -Math.PI / 2;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (const attr of [pos, geo.attributes.normal]) {
      if (!attr) continue;
      for (let i = 0; i < attr.count; i++) {
        const x = attr.getX(i), z = attr.getZ(i);
        attr.setX(i, x * cos + z * sin);
        attr.setZ(i, -x * sin + z * cos);
      }
      attr.needsUpdate = true;
    }
    geo.computeBoundingBox();
    bb = geo.boundingBox;
  }
  const scale = (db.max.y - db.min.y) / Math.max(bb.max.y - bb.min.y, 1e-6);
  const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  const dcx = (db.min.x + db.max.x) / 2, dcz = (db.min.z + db.max.z) / 2;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i,
      dcx + (pos.getX(i) - cx) * scale,
      db.min.y + (pos.getY(i) - bb.min.y) * scale,
      dcz + (pos.getZ(i) - cz) * scale);
  }
  pos.needsUpdate = true;
  // Donor nearest-neighbour grid (cell 0.02 m in donor space).
  const cell = 0.04;
  const grid = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  for (let i = 0; i < donorPos.count; i++) {
    const k = key(Math.floor(donorPos.getX(i) / cell),
      Math.floor(donorPos.getY(i) / cell), Math.floor(donorPos.getZ(i) / cell));
    let bucket = grid.get(k);
    if (!bucket) { bucket = []; grid.set(k, bucket); }
    bucket.push(i);
  }
  const dIdx = donorMesh.geometry.attributes.skinIndex;
  const dW = donorMesh.geometry.attributes.skinWeight;
  const joints = new Uint16Array(pos.count * 4);
  const weights = new Float32Array(pos.count * 4);
  let distSum = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell), gz = Math.floor(z / cell);
    let best = -1, bestD = Infinity;
    for (let ring = 0; ring <= 8 && best < 0; ring++) {
      for (let dx = -ring; dx <= ring; dx++)
      for (let dy = -ring; dy <= ring; dy++)
      for (let dz = -ring; dz <= ring; dz++) {
        if (ring > 0 && Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== ring) continue;
        const bucket = grid.get(key(gx + dx, gy + dy, gz + dz));
        if (!bucket) continue;
        for (const j of bucket) {
          const ddx = donorPos.getX(j) - x, ddy = donorPos.getY(j) - y, ddz = donorPos.getZ(j) - z;
          const d = ddx * ddx + ddy * ddy + ddz * ddz;
          if (d < bestD) { bestD = d; best = j; }
        }
      }
      // A hit inside this ring can still lose to the next ring only
      // when it sits near the ring boundary; one extra ring is
      // enough for weight transfer at this vertex density.
      if (best >= 0 && ring >= 1) break;
      if (best >= 0 && bestD < cell * cell) break;
    }
    if (best < 0) best = 0;
    distSum += Math.sqrt(bestD === Infinity ? 0 : bestD);
    for (let k = 0; k < 4; k++) {
      joints[i * 4 + k] = dIdx.getComponent(best, k);
      weights[i * 4 + k] = dW.getComponent(best, k);
    }
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  (globalThis.__WH_BURGER_ATTIRE_STATS = globalThis.__WH_BURGER_ATTIRE_STATS || [])
    .push({ verts: pos.count, scale, meanNnDist: distSum / pos.count });
  riggedGeometry.set(srcGeo, geo);
  return geo;
}

/* Rig an unskinned Burger attire instance from the attire-1 donor
   scene. Returns true when a mesh was rigged. */
export function rigBurgerAttire(inner, donorScene) {
  if (!donorScene) return false;
  const donorMesh = firstSkinned(donorScene);
  if (!donorMesh) return false;
  const statues = [];
  inner.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) statues.push(o); });
  if (!statues.length) return false;
  // Clone the donor skeleton hierarchy (Character root + bones).
  const donorClone = skeletonClone(donorScene);
  const donorCloneMesh = firstSkinned(donorClone);
  const roots = [];
  donorClone.traverse((o) => {
    if (o.isBone && !(o.parent && o.parent.isBone)) roots.push(o);
  });
  for (const root of roots) inner.add(root);
  const skeleton = new THREE.Skeleton(
    donorCloneMesh.skeleton.bones, donorCloneMesh.skeleton.boneInverses);
  for (const statue of statues) {
    const geo = transferGeometry(statue.geometry, donorMesh);
    const skinned = new THREE.SkinnedMesh(geo, statue.material);
    skinned.name = statue.name;
    skinned.frustumCulled = false;
    statue.parent.add(skinned);
    statue.parent.remove(statue);
    skinned.bind(skeleton);
  }
  return true;
}
