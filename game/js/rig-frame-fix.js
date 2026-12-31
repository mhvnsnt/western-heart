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
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (const attrName of ['position', 'normal']) {
      const attr = geo.attributes[attrName];
      if (!attr) continue;
      for (let i = 0; i < attr.count; i++) {
        const x = attr.getX(i), z = attr.getZ(i);
        attr.setX(i, x * cos + z * sin);
        attr.setZ(i, -x * sin + z * cos);
      }
      attr.needsUpdate = true;
    }
    if (geo.morphAttributes && geo.morphAttributes.position) {
      for (const attr of geo.morphAttributes.position) {
        for (let i = 0; i < attr.count; i++) {
          const x = attr.getX(i), z = attr.getZ(i);
          attr.setX(i, x * cos + z * sin);
          attr.setZ(i, -x * sin + z * cos);
        }
        attr.needsUpdate = true;
      }
    }
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    rotated++;
    (globalThis.__WH_RIG_FRAME_STATS).push({ mesh: mesh.name, rotatedDeg: ang * 180 / Math.PI, leftC, rightC });
  }
  return { rotated };
}
