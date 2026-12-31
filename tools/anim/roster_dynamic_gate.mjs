#!/usr/bin/env node
/* Roster dynamic cleanliness gate (owner 2026-12-21, board item 7).
   Per fighter, through the GAME'S OWN animation path
   (tools/anim/clay_render.mjs buildFighter: assets.createInstance +
   bound bank clips retargeted onto the fighter's own rig), sampled
   over stance / walkFwd / light:
     - crush: sampled triangle edge-length ratio vs bind pose
       (p99 must stay inside LIMITS.crushRatio; a crushed limb
       collapses edges toward 0, a stretched one blows them up)
     - holes: fraction of sampled triangles degenerate (area ~0)
       in pose that were not degenerate in bind
     - twist: leg_gate shin/ankle twist + knee-back + toes-back
     - handcuff: both wrists behind the hips plane and close
       together while the clip is a stance/walk (arms cuffed behind
       the back is never a stance)
     - facing==velocity: during walkFwd, hips forward (bind forward
       carried by hips rotation) dot hips travel direction; walking
       backward (facing away from velocity) fails
   Usage:
     node tools/anim/roster_dynamic_gate.mjs --all [--json out.json]   (60 Hz, test rigs excluded)
     node tools/anim/roster_dynamic_gate.mjs --fighter bannon,madelyn,bf-maime
   Exit 1 when any measured fighter fails; missing clip/bank is
   reported per fighter, never silently passed. */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (process.env.WH_RETARGET_ANKLE_HINGE === '1')
  globalThis.__WH_RETARGET_LAYERS = { ...(globalThis.__WH_RETARGET_LAYERS || {}), ankleHinge: true };
if (process.env.WH_RETARGET_ANKLE_ROLL === '0')
  globalThis.__WH_RETARGET_LAYERS = { ...(globalThis.__WH_RETARGET_LAYERS || {}), ankleRoll: false };
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const LG = await import(join(ROOT, 'tools/anim/leg_gate.mjs'));
const THREE = await import('three');

export const LIMITS = {
  crushRatioLo: 0.35, crushRatioHi: 2.6, crushP99FailFrac: 0.02,
  holeFrac: 0.01, handcuffDist: 0.35, facingVelocityDot: 0.2,
  // Shape/shard family (2026-12-22 owner verdict: Charger clean +
  // Burger crush-fixed by this gate while both rendered shattered;
  // rigid shards keep edge ratios ~1, so crush cannot see them).
  shardEdgeFrac: 0.004, widthHeight: 1.45, widthHeightExcess: 1.28,
  heightRatioLo: 0.5,
  headAboveHips: 0.12,
};

export function judgeDynamic(m, clipName = 'stance') {
  const fails = [];
  if (m.crushBadFrac > LIMITS.crushP99FailFrac)
    fails.push(`crush/stretch ${(m.crushBadFrac * 100).toFixed(1)}% sampled edges outside ${LIMITS.crushRatioLo}-${LIMITS.crushRatioHi}x bind`);
  if (m.holeFrac > LIMITS.holeFrac)
    fails.push(`holes ${(m.holeFrac * 100).toFixed(1)}% sampled triangles degenerate in pose`);
  if (m.handcuffFrames > 0)
    fails.push(`handcuff arms behind back in ${m.handcuffFrames} stance/walk frames`);
  if (m.facingVelocityDot != null && m.facingVelocityDot < LIMITS.facingVelocityDot)
    fails.push(`facing!=velocity dot ${m.facingVelocityDot.toFixed(2)} (walking backward)`);
  for (const f of m.legFails || []) fails.push(f);
  // Shape/shard judged on stance/walk only: attack clips legitimately
  // flip/crouch/extend (jin-bank light: head below hips, width/height
  // 2.22 at the fall frame on rin/byou — a real fall, not shatter).
  // The owner-seen shatter was in stance. Crush/leg judge every clip.
  const shapeClip = clipName === 'stance' || clipName === 'walkFwd';
  if (shapeClip && m.shardEdgeFrac != null && m.shardEdgeFrac > LIMITS.shardEdgeFrac)
    fails.push(`shards/streaks ${(m.shardEdgeFrac * 100).toFixed(2)}% sampled edges longer than 0.3x body height (rigid shards crush metrics miss)`);
  if (shapeClip && m.widthHeight != null && m.widthHeight > LIMITS.widthHeight)
    fails.push(`shape: posed width/height ${m.widthHeight.toFixed(2)} (lying/shattered, not a standing fighter)`);
  // Wide fighters in a wide stance legitimately exceed the old
  // absolute 1.12 (burger rest span/height is already 1.14 and his
  // repaired stance renders coherent at 1.26); shatter is width
  // growth against the fighter's own rest span (dio 0.81 -> 1.34).
  if (shapeClip && m.widthHeightExcess != null && m.widthHeightExcess > LIMITS.widthHeightExcess)
    fails.push(`shape: posed width/height ${m.widthHeight.toFixed(2)} is ${m.widthHeightExcess.toFixed(2)}x rest span/height (shattered, not a standing fighter)`);
  if (shapeClip && m.heightRatio != null && m.heightRatio < LIMITS.heightRatioLo)
    fails.push(`shape: posed height ${(m.heightRatio * 100).toFixed(0)}% of rest height (collapsed/lying)`);
  if (shapeClip && m.headAboveHips != null && m.headAboveHips < LIMITS.headAboveHips)
    fails.push(`shape: head only ${(m.headAboveHips * 100).toFixed(0)}% of body height above hips (head not on top)`);
  return fails;
}

function skinnedSamples(model, maxTris = 5000) {
  const samples = [];
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const g = o.geometry, idx = g.index, pos = g.attributes.position;
    if (!idx || !pos) return;
    const stride = Math.max(1, Math.floor(idx.count / 3 / maxTris));
    for (let t = 0; t < idx.count / 3; t += stride)
      samples.push({ mesh: o, tri: [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)] });
  });
  return samples;
}

/* Fast sampled skinning (2026-12-22): identical math to
   samplePositions via mesh.applyBoneTransform + matrixWorld, but
   bone matrices (bone.matrixWorld * boneInverse) are computed once
   per used bone per frame instead of once per vertex influence,
   unique sampled vertices are skinned once, and positions/edges/
   areas live in typed arrays. At 60 Hz the allocation-heavy path
   cost ~40 s/fighter; this keeps the whole-roster audit runnable.
   final = mesh.matrixWorld * bindMatrixInverse *
           sum_k w_k (boneMW_k * boneInverse_k) * bindMatrix * p */
function makeSampler(samples) {
  const byMesh = new Map();
  samples.forEach(({ mesh, tri }, ti) => {
    let g = byMesh.get(mesh);
    if (!g) { g = { mesh, tris: [], vertSlot: new Map(), verts: [] }; byMesh.set(mesh, g); }
    g.tris.push(ti);
    for (const vi of tri) if (!g.vertSlot.has(vi)) { g.vertSlot.set(vi, g.verts.length); g.verts.push(vi); }
  });
  const groups = [...byMesh.values()];
  for (const g of groups) {
    const geo = g.mesh.geometry, pos = geo.attributes.position;
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const n = g.verts.length;
    g.base = new Float64Array(n * 3); // bindMatrix * p
    g.skinIdx = new Int32Array(n * 4);
    g.skinW = new Float64Array(n * 4);
    const bm = g.mesh.bindMatrix.elements;
    const usedBones = new Set();
    g.verts.forEach((vi, slot) => {
      const x = pos.getX(vi), y = pos.getY(vi), z = pos.getZ(vi);
      g.base[slot * 3] = bm[0] * x + bm[4] * y + bm[8] * z + bm[12];
      g.base[slot * 3 + 1] = bm[1] * x + bm[5] * y + bm[9] * z + bm[13];
      g.base[slot * 3 + 2] = bm[2] * x + bm[6] * y + bm[10] * z + bm[14];
      for (let k = 0; k < 4; k++) {
        // getX..getW: InterleavedBufferAttribute has no getComponent
        const w = sw ? sw[['getX', 'getY', 'getZ', 'getW'][k]](vi) : (k === 0 ? 1 : 0);
        const b = si ? si[['getX', 'getY', 'getZ', 'getW'][k]](vi) : 0;
        g.skinIdx[slot * 4 + k] = b; g.skinW[slot * 4 + k] = w;
        if (w !== 0) usedBones.add(b);
      }
    });
    g.usedBones = [...usedBones];
    g.boneMats = new Map(g.usedBones.map((b) => [b, new Float64Array(16)]));
    g.positions = new Float64Array(n * 3);
    g.triSlots = g.tris.map((ti) => samples[ti].tri.map((vi) => g.vertSlot.get(vi)));
  }
  const out = new Float64Array(samples.length * 9); // tri-major xyz x3
  const tmpM = new THREE.Matrix4();
  return {
    sample() {
      for (const g of groups) {
        const skel = g.mesh.skeleton;
        for (const b of g.usedBones) {
          tmpM.multiplyMatrices(skel.bones[b].matrixWorld, skel.boneInverses[b]);
          g.boneMats.get(b).set(tmpM.elements);
        }
        tmpM.multiplyMatrices(g.mesh.matrixWorld, g.mesh.bindMatrixInverse);
        const e = tmpM.elements;
        const n = g.verts.length;
        for (let slot = 0; slot < n; slot++) {
          const bx = g.base[slot * 3], by = g.base[slot * 3 + 1], bz = g.base[slot * 3 + 2];
          let x = 0, y = 0, z = 0;
          for (let k = 0; k < 4; k++) {
            const w = g.skinW[slot * 4 + k];
            if (w === 0) continue;
            const m = g.boneMats.get(g.skinIdx[slot * 4 + k]);
            x += w * (m[0] * bx + m[4] * by + m[8] * bz + m[12]);
            y += w * (m[1] * bx + m[5] * by + m[9] * bz + m[13]);
            z += w * (m[2] * bx + m[6] * by + m[10] * bz + m[14]);
          }
          g.positions[slot * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
          g.positions[slot * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          g.positions[slot * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        g.tris.forEach((ti, gi) => {
          const slots = g.triSlots[gi];
          for (let c = 0; c < 3; c++) {
            out[ti * 9 + c * 3] = g.positions[slots[c] * 3];
            out[ti * 9 + c * 3 + 1] = g.positions[slots[c] * 3 + 1];
            out[ti * 9 + c * 3 + 2] = g.positions[slots[c] * 3 + 2];
          }
        });
      }
      return out;
    },
  };
}
const edgeLensArr = (p, nTri) => {
  const edges = new Float64Array(nTri * 3);
  for (let t = 0; t < nTri; t++) {
    const o = t * 9;
    for (let c = 0; c < 3; c++) {
      const a = o + c * 3, b = o + ((c + 1) % 3) * 3;
      edges[t * 3 + c] = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]);
    }
  }
  return edges;
};
const triAreasArr = (p, nTri) => {
  const areas = new Float64Array(nTri);
  for (let t = 0; t < nTri; t++) {
    const o = t * 9;
    const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2];
    const vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2];
    areas[t] = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  return areas;
};

function findBone(model, re) {
  let hit = null;
  model.traverse((o) => { if (!hit && o.isBone && re.test(o.name)) hit = o; });
  return hit;
}

/* Texture family (2026-12-22 rig/texture fix wave): the dynamic
   gate called purplerain/negativo clean while their textures
   rendered broken (quantized UVs + KHR_texture_transform dropped
   by the proof renderer). A fighter is not clean unless every
   material's base-colour texture is present, decoded, on the
   right slot (not a normal/ORM map), the mesh carries UVs, and
   any texture transform actually compensates the UV range
   (transformed UVs must cover ~the full texture, not a corner). */
export function textureFails(fx) {
  const fails = [];
  const texs = fx.texs && fx.texs.materials;
  if (!texs) return ['texture: no material texture data'];
  let uvMin = [Infinity, Infinity], uvMax = [-Infinity, -Infinity], hasUv = false;
  fx.inst.model.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const uv = o.geometry.attributes.uv;
    if (!uv) return;
    hasUv = true;
    const step = Math.max(1, Math.floor(uv.count / 20000));
    for (let i = 0; i < uv.count; i += step) {
      uvMin[0] = Math.min(uvMin[0], uv.getX(i)); uvMax[0] = Math.max(uvMax[0], uv.getX(i));
      uvMin[1] = Math.min(uvMin[1], uv.getY(i)); uvMax[1] = Math.max(uvMax[1], uv.getY(i));
    }
  });
  for (const [mi, t] of texs) {
    if (t.texRef && !t.tex) fails.push(`texture: material ${mi} "${t.name}" base texture not decoded`);
    if (t.tex && !hasUv) fails.push(`texture: material ${mi} "${t.name}" textured but mesh has no UVs`);
    if (t.tex && hasUv) {
      const tr = t.transform;
      const sx = tr ? tr.scale[0] : 1, sy = tr ? tr.scale[1] : 1;
      const covX = (uvMax[0] - uvMin[0]) * Math.abs(sx);
      const covY = (uvMax[1] - uvMin[1]) * Math.abs(sy);
      // Full-body Tripo/DAZ atlases cover most of the texture; a
      // corner-sampled export covers <10% on an axis. Multi-material
      // atlases legitimately cover less per material, so only the
      // single-material case is judged on coverage.
      if (texs.size === 1 && (covX < 0.35 || covY < 0.35))
        fails.push(`texture: material ${mi} "${t.name}" UV coverage ${covX.toFixed(2)}x${covY.toFixed(2)} after transform (corner-sampled export)`);
      if (texs.size === 1 && (covX > 2.5 || covY > 2.5))
        fails.push(`texture: material ${mi} "${t.name}" UV coverage ${covX.toFixed(2)}x${covY.toFixed(2)} after transform (tiled export)`);
    }
  }
  // Wrong-slot check from the GLB JSON: base colour must not point
  // at a normal/ORM/roughness image.
  const json = fx.texs && fx.texs.json;
  if (json && json.materials) {
    const imgName = (ti) => {
      const t = (json.textures || [])[ti];
      const im = t && (json.images || [])[t.source];
      return (im && im.name) || '';
    };
    json.materials.forEach((m, mi) => {
      const bc = m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture;
      if (!bc) return;
      const nm = imgName(bc.index);
      // Bare "metal" is a legitimate diffuse for a metal part
      // (star material 4 "metal" -> image "metal", measured);
      // metallic-roughness maps are the wrong-slot defect.
      if (/^(normal|orm|rough|metallic)/i.test(nm) || /normalgl/i.test(nm))
        fails.push(`texture: material ${mi} base colour points at "${nm}" (wrong slot)`);
    });
  }
  return fails;
}

export async function gateFighterDynamic(fx, { fps = 60, secs = 1.5, id, clips = ['stance', 'walkFwd', 'light'] } = {}) { // 60 Hz frame audit (owner 2026-12-22)
  const { inst } = fx;
  const model = inst.model;
  const L = LG.findLegs(model);
  const ref = (L.legs.L && L.legs.R) ? LG.captureBind(model, L.legs, fx.rest) : null;
  const samples = skinnedSamples(model);
  if (!samples.length) return { id, error: 'no skinned triangles sampled', clips: {} };
  CR.restoreRest(fx.rest); // authored rest; pose() shatters armature/quantized rigs (2026-12-22)
  fx.root.updateMatrixWorld(true);
  const sampler = makeSampler(samples);
  // Bind reference = skinned pose() bind. (2026-12-22 A/B: source
  // geometry edges as bind regressed retsu clean -> crush 3.0% —
  // authored geometry pose is not the skeleton bind shape on
  // plain rigs, so pose() bind stays the deformation reference.
  // Quantized exports measure ~1% higher against geometry bind;
  // both references agree dio/cainelias-class crush is real
  // joint-blend deformation, named in the fix-wave report.)
  const bindPos = sampler.sample().slice();
  const bindEdges = edgeLensArr(bindPos, samples.length);
  const bindAreas = triAreasArr(bindPos, samples.length);
  const hips = findBone(model, /^(mixamorig[:_]?)?Hips$|pelvis/i);
  // Body forward in HIPS-LOCAL space, captured at bind (leg_gate's
  // facing vote). Assuming hips local +Z is forward false-positived
  // handcuff/facing on rigs whose hips rest frame differs
  // (diablo/retsu/burger: hips local +Z posed to (0.9,0,-0.45)
  // while wrists sit in front at +Z; pantera's frame matches).
  let hipsFwdLocal = new THREE.Vector3(0, 0, 1);
  if (hips && ref && ref.fwd) {
    hipsFwdLocal = ref.fwd.clone().applyQuaternion(
      hips.getWorldQuaternion(new THREE.Quaternion()).invert());
  }
  const hipsFwd = () => hipsFwdLocal.clone()
    .applyQuaternion(hips.getWorldQuaternion(new THREE.Quaternion()));
  const wristL = findBone(model, /LeftHand$/i), wristR = findBone(model, /RightHand$/i);
  const head = findBone(model, /^(mixamorig[:_]?)?Head$/i);
  let bindY0 = Infinity, bindY1 = -Infinity;
  let bindX0 = Infinity, bindX1 = -Infinity, bindZ0 = Infinity, bindZ1 = -Infinity;
  for (let i = 0; i < bindPos.length; i += 3) {
    bindY0 = Math.min(bindY0, bindPos[i + 1]); bindY1 = Math.max(bindY1, bindPos[i + 1]);
    bindX0 = Math.min(bindX0, bindPos[i]); bindX1 = Math.max(bindX1, bindPos[i]);
    bindZ0 = Math.min(bindZ0, bindPos[i + 2]); bindZ1 = Math.max(bindZ1, bindPos[i + 2]);
  }
  const restH = Math.max(1e-6, bindY1 - bindY0);
  const restWidthHeight = Math.max(bindX1 - bindX0, bindZ1 - bindZ0) / restH;
  const out = { id, sampledTris: samples.length, clips: {} };
  for (const name of clips) {
    const clip = fx.clips && fx.clips[name];
    if (!clip) { out.clips[name] = { missing: true }; continue; }
    inst.mixer.stopAllAction();
    const a = inst.mixer.clipAction(clip);
    a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.setEffectiveWeight(1); a.play();
    const nF = Math.max(1, Math.round(Math.min(secs, clip.duration || secs) * fps));
    let crushBad = 0, crushTotal = 0, holes = 0, holeTotal = 0, handcuffFrames = 0;
    let shardBad = 0, shardTotal = 0, widthHeight = 0, heightRatio = Infinity, headAboveHips = Infinity;
    const legFails = new Set();
    let hipsStart = null, hipsEnd = null, fwdSum = new THREE.Vector3();
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / fps);
      fx.root.updateMatrixWorld(true);
      const tris = sampler.sample();
      const edges = edgeLensArr(tris, samples.length);
      for (let i = 0; i < edges.length; i++) {
        if (bindEdges[i] < 1e-5) continue;
        crushTotal++;
        const r = edges[i] / bindEdges[i];
        if (r < LIMITS.crushRatioLo || r > LIMITS.crushRatioHi) crushBad++;
      }
      // Shape/shard metrics on the same sampled triangles.
      {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (let i = 0; i < tris.length; i += 3) {
          x0 = Math.min(x0, tris[i]); x1 = Math.max(x1, tris[i]);
          y0 = Math.min(y0, tris[i + 1]); y1 = Math.max(y1, tris[i + 1]);
          z0 = Math.min(z0, tris[i + 2]); z1 = Math.max(z1, tris[i + 2]);
        }
        const ph = Math.max(1e-6, y1 - y0);
        widthHeight = Math.max(widthHeight, Math.max(x1 - x0, z1 - z0) / ph);
        heightRatio = Math.min(heightRatio, ph / restH);
        for (let i = 0; i < edges.length; i++) { shardTotal++; if (edges[i] > 0.3 * restH) shardBad++; }
        if (head && hips) {
          const hy = head.getWorldPosition(new THREE.Vector3()).y;
          const py = hips.getWorldPosition(new THREE.Vector3()).y;
          headAboveHips = Math.min(headAboveHips, (hy - py) / restH);
        }
      }
      const areas = triAreasArr(tris, samples.length);
      for (let i = 0; i < areas.length; i++) {
        if (bindAreas[i] < 1e-7) continue;
        holeTotal++;
        if (areas[i] < bindAreas[i] * 0.02) holes++;
      }
      if (ref) for (const fail of LG.judge(LG.measure(model, L.legs, ref))) { const k = fail.replace(/-?\d+(\.\d+)?/g, '#'); if (![...legFails].some((f) => f.replace(/-?\d+(\.\d+)?/g, '#') === k)) legFails.add(fail); }
      if (hips && wristL && wristR && name !== 'light') {
        const hp = hips.getWorldPosition(new THREE.Vector3());
        const fwd = hipsFwd();
        fwd.y = 0; fwd.normalize();
        const wl = wristL.getWorldPosition(new THREE.Vector3());
        const wr = wristR.getWorldPosition(new THREE.Vector3());
        const behindL = wl.clone().sub(hp).dot(fwd) < -0.12;
        const behindR = wr.clone().sub(hp).dot(fwd) < -0.12;
        if (behindL && behindR && wl.distanceTo(wr) < LIMITS.handcuffDist) handcuffFrames++;
      }
      if (hips && name === 'walkFwd') {
        const hp = hips.getWorldPosition(new THREE.Vector3());
        if (!hipsStart) hipsStart = hp.clone();
        hipsEnd = hp.clone();
        const fwd = hipsFwd();
        fwd.y = 0; if (fwd.lengthSq() > 1e-8) fwdSum.add(fwd.normalize());
      }
    }
    let facingVelocityDot = null;
    if (hipsStart && hipsEnd) {
      const vel = hipsEnd.clone().sub(hipsStart); vel.y = 0;
      if (vel.length() > 0.05 && fwdSum.lengthSq() > 1e-8)
        facingVelocityDot = fwdSum.normalize().dot(vel.normalize());
    }
    const m = {
      frames: nF,
      crushBadFrac: crushTotal ? crushBad / crushTotal : 0,
      holeFrac: holeTotal ? holes / holeTotal : 0,
      handcuffFrames, facingVelocityDot,
      shardEdgeFrac: shardTotal ? shardBad / shardTotal : 0,
      widthHeight, widthHeightExcess: restWidthHeight > 0 ? widthHeight / restWidthHeight : null,
      heightRatio: heightRatio === Infinity ? null : heightRatio,
      headAboveHips: headAboveHips === Infinity ? null : headAboveHips,
      legFails: [...legFails],
    };
    m.fails = judgeDynamic(m, name);
    out.clips[name] = m;
  }
  inst.mixer.stopAllAction();
  out.textureFails = textureFails(fx);
  out.fails = [...Object.values(out.clips).flatMap((c) => c.fails || []), ...out.textureFails];
  out.missingClips = Object.entries(out.clips).filter(([, c]) => c.missing).map(([n]) => n);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));
  // Test rigs (madelyn: morphs/bones/joints/keys reference, owner
  // 2026-12-22) are not roster fighters: excluded from --all and
  // from the clean denominator. --fighter madelyn still measures her.
  const ids = args.includes('--all') ? FULL_ROSTER.filter((r) => !r.testRig).map((r) => r.id)
    : (opt('--fighter') || '').split(',').filter(Boolean);
  const report = [];
  let measured = 0, clean = 0;
  if (args.includes('--all') && !process.env.WH_GATE_CHILD) {
    // One child process per fighter: buildFighter caches GLTFs/banks
    // in-process and the full 84-fighter run OOM-killed at ~24/84 on
    // a 6GB VM (measured 2026-12-21). Isolation frees each model.
    const { execFileSync } = await import('node:child_process');
    const { mkdtempSync, readFileSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const dir = mkdtempSync(join(tmpdir(), 'wh-gate-'));
    for (const id of ids) {
      const jf = join(dir, id + '.json');
      let out = '';
      try {
        out = execFileSync(process.execPath, [process.argv[1], '--fighter', id, '--json', jf],
          { env: { ...process.env, WH_GATE_CHILD: '1' }, encoding: 'utf8', timeout: 600000 });
      } catch (e) { out = String(e.stdout || ''); if (!out) out = `${id}: ERROR child failed ${String(e.message || e).slice(0, 160)}\n`; }
      process.stdout.write(out.split('\n').filter((l) => !l.startsWith('roster dynamic gate:')).join('\n'));
      let r;
      try { r = JSON.parse(readFileSync(jf, 'utf8'))[0]; } catch { r = { id, error: 'child produced no JSON' }; }
      report.push(r);
      if (!r.error) { measured++; if (!r.fails.length && !r.missingClips.length) clean++; }
    }
    rmSync(dir, { recursive: true, force: true });
    console.log(`roster dynamic gate: measured ${measured}/${ids.length}, clean ${clean}/${ids.length}`);
    if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
    process.exit(clean === ids.length ? 0 : 1);
  }
  for (const id of ids) {
    let r;
    try {
      const l = console.log, w = console.warn; console.log = console.warn = () => {};
      const statMark = ['__WH_RIG_FRAME_STATS', '__WH_SKELETON_REPAIR_STATS',
        '__WH_SKIN_REWEIGHT_METRICS', '__WH_SKIN_STATS']
        .map((k) => (globalThis[k] || []).length);
      let fx; try { fx = await CR.buildFighter(id); } finally { console.log = l; console.warn = w; }
      r = await gateFighterDynamic(fx, { id });
      r.rigFixStats = Object.fromEntries(
        ['__WH_RIG_FRAME_STATS', '__WH_SKELETON_REPAIR_STATS',
          '__WH_SKIN_REWEIGHT_METRICS', '__WH_SKIN_STATS']
          .map((k, i) => [k.replace(/^__WH_|_STATS$|_METRICS$/g, '').toLowerCase(),
            (globalThis[k] || []).slice(statMark[i])]));
    } catch (e) { r = { id, error: String(e && e.message || e) }; }
    report.push(r);
    if (r.error) { console.log(`${id}: ERROR ${r.error}`); continue; }
    measured++;
    const ok = !r.fails.length && !r.missingClips.length;
    if (ok) clean++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} sampledTris=${r.sampledTris}` +
      (r.missingClips.length ? ` missing=${r.missingClips.join(',')}` : '') +
      (r.fails.length ? ` :: ${r.fails.join('; ')}` : ''));
  }
  console.log(`roster dynamic gate: measured ${measured}/${ids.length}, clean ${clean}/${ids.length}`);
  if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
  process.exit(clean === ids.length ? 0 : 1);
}
