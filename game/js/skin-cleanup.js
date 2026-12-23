/* ============================================================
   WESTERN HEART — generic skin-weight cleanup (2026-12-22 rig /
   texture fix wave, owner verdict: Burger + every model with the
   same skin-weight / deformation issue must look like its source
   file; Pantera is the clean standard).

   Measured basis (60 Hz roster gate, 83 fighters): crush/stretch
   on 39 fighters. Pantera (clean, worst crush 0.43%): 22 core
   bones, far-influence mass 2.2%, max-weight p50 0.91. Burger
   (crush 3.4-4.4%): far-influence mass 11.7% — vertices carrying
   weight from bones far from the vertex in bind space. When those
   bones rotate apart in a clip, the blend stretches/crushes the
   mesh away from the source look. The same distant/accessory-bone
   pattern is the generic defect across the crush family.

   Cleanup, applied once per geometry at instance creation (the
   game path and the gate path share createInstance, so both see
   the same weights; source GLBs are untouched):
     1. drop noise influences (w < 0.005; 0.02 measured regressing nightwolf/deathfang clean -> crush 2.2/2.0%) when others remain;
     2. drop distant influences: bone-segment distance in skinned
        bind space > 0.25 * body height and w < 0.65 (a far bone
        may still own a vertex outright — capes/tails keep theirs);
     3. renormalize. At least the strongest influence always stays.
   Opt out per session: globalThis.__WH_SKIN_CLEANUP = false
   (gate A/B). Mode override for measurement:
   globalThis.__WH_SKIN_MODE = 'off' | 'prune' | 'sharpen' | 'both'
   ('sharpen' squares weights before renormalizing).
   Typed-array inner loop, no per-vertex allocation: Tripo bodies
   carry ~1M vertices and this runs at load.
   ============================================================ */
import * as THREE from 'three';

const cleaned = new WeakSet();

export function skinCleanupMode() {
  if (globalThis.__WH_SKIN_CLEANUP === false) return 'off';
  return globalThis.__WH_SKIN_MODE || (typeof process !== 'undefined' && process.env && process.env.WH_SKIN_MODE) || 'prune';
}

/** Clean every skinned mesh under `model`. Returns stats or null. */
export function cleanSkinWeights(model) {
  const mode = skinCleanupMode();
  if (mode === 'off') return null;
  const meshes = [];
  model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton && o.geometry) meshes.push(o); });
  let verts = 0, pruned = 0, touched = 0;
  const tmpM = new THREE.Matrix4();
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    if (cleaned.has(geo)) continue;
    const pos = geo.attributes.position;
    const si = geo.attributes.skinIndex;
    const sw = geo.attributes.skinWeight;
    if (!pos || !si || !sw) { cleaned.add(geo); continue; }
    // Measure at the AUTHORED rest pose (bones as loaded), never
    // skeleton.pose(): pose() writes inverse-bind matrices back as
    // LOCAL bone transforms, which is only the rest pose when the
    // armature chain carries no transform. Measured 2026-12-22
    // (owner: Charger/Dio/Burger "really broken all types ways",
    // Pantera/Purple Rain/Negativo good): Burger/Charger carry a
    // -90deg X "Character" armature node, so pose() left the rig
    // lying sideways (Hips z=-1.10, head z=-1.62) and the retarget
    // then built every clip on a lying rest — shattered stance,
    // leg slabs. Quantized rigs (purplerain/negativo/dio) pose()
    // to raw quantized units (bbox 16383 wide). Authored rest is
    // upright metres for all of them; createInstance clones are
    // always at rest when this first runs per geometry.
    model.updateMatrixWorld(true);
    mesh.skeleton.update();
    const bones = mesh.skeleton.bones;
    const nb = bones.length;
    const bonePos = new Float64Array(nb * 3);
    const segs = []; // per bone: flat [ax,ay,az,bx,by,bz,...] to child bones
    let y0 = Infinity, y1 = -Infinity;
    const v3 = new THREE.Vector3();
    bones.forEach((b, i) => {
      b.getWorldPosition(v3);
      bonePos[i * 3] = v3.x; bonePos[i * 3 + 1] = v3.y; bonePos[i * 3 + 2] = v3.z;
      y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y);
    });
    bones.forEach((b, i) => {
      const arr = [];
      for (const c of b.children) {
        if (!c.isBone) continue;
        c.getWorldPosition(v3);
        arr.push(bonePos[i * 3], bonePos[i * 3 + 1], bonePos[i * 3 + 2], v3.x, v3.y, v3.z);
      }
      segs.push(arr);
    });
    const height = Math.max(0.5, (y1 - y0) * 1.15);
    const farFrac = (typeof process !== 'undefined' && process.env && +process.env.WH_SKIN_FAR) || 0.25;
    const far2 = (farFrac * height) ** 2;
    // Per-bone skinning matrix to world at bind:
    // meshMW * bindMatrixInverse * (boneMW * boneInverse) * bindMatrix
    const boneMats = new Float64Array(nb * 16);
    for (let i = 0; i < nb; i++) {
      tmpM.multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse)
        .multiply(tmpM.clone().multiplyMatrices(bones[i].matrixWorld, mesh.skeleton.boneInverses[i]))
        .multiply(mesh.bindMatrix);
      boneMats.set(tmpM.elements, i * 16);
    }
    const sharpen = mode === 'sharpen' || mode === 'both' || mode === 'top2prune' || mode === 'top2sharpen';
    const prune = mode === 'prune' || mode === 'both' || mode === 'top2prune' || mode === 'smoothprune';
    const top2 = mode === 'top2' || mode === 'top2prune' || mode === 'top1' || mode === 'top2sharpen';
    const topN = mode === 'top1' ? 1 : 2;
    const exp = (typeof process !== 'undefined' && process.env && +process.env.WH_SKIN_EXP) || 2;
    // Deferred apply: only meshes whose far-influence mass is
    // actually defective get cleaned. Pantera far mass 2.2%,
    // Burger 11.7%; retsu's far influences are legitimate blend
    // (pruning regressed him clean -> crush 3.0%). Below the
    // threshold the source weights stay byte-identical.
    const pending = [];
    let prunedMass = 0, totalMass = 0;
    for (let i = 0; i < pos.count; i++) {
      const i0 = si.getComponent(i, 0), i1 = si.getComponent(i, 1),
        i2 = si.getComponent(i, 2), i3 = si.getComponent(i, 3);
      let w0 = sw.getComponent(i, 0), w1 = sw.getComponent(i, 1),
        w2 = sw.getComponent(i, 2), w3 = sw.getComponent(i, 3);
      const live = (w0 > 0.0001) + (w1 > 0.0001) + (w2 > 0.0001) + (w3 > 0.0001);
      if (live <= 1) continue;
      verts++; totalMass += w0 + w1 + w2 + w3;
      let changed = false;
      if (prune) {
        const ws = [w0, w1, w2, w3], idx = [i0, i1, i2, i3];
        let strongest = 0;
        for (let k = 1; k < 4; k++) if (ws[k] > ws[strongest]) strongest = k;
        const wMax = (typeof process !== 'undefined' && process.env && +process.env.WH_SKIN_WMAX) || 0.65;
        const needPos = ws.some((w, k) => k !== strongest && w > 0.0001 && w < wMax);
        let px = 0, py = 0, pz = 0;
        if (needPos) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          for (let k = 0; k < 4; k++) {
            const w = ws[k]; if (!w) continue;
            const e = idx[k] * 16, m = boneMats;
            px += w * (m[e] * x + m[e + 4] * y + m[e + 8] * z + m[e + 12]);
            py += w * (m[e + 1] * x + m[e + 5] * y + m[e + 9] * z + m[e + 13]);
            pz += w * (m[e + 2] * x + m[e + 6] * y + m[e + 10] * z + m[e + 14]);
          }
        }
        for (let k = 0; k < 4; k++) {
          const w = ws[k];
          if (k === strongest || w <= 0.0001) continue;
          
          if (w < wMax && needPos) {
            const b = idx[k];
            let d2 = (px - bonePos[b * 3]) ** 2 + (py - bonePos[b * 3 + 1]) ** 2 + (pz - bonePos[b * 3 + 2]) ** 2;
            const arr = segs[b];
            for (let s = 0; s < arr.length; s += 6) {
              const ax = arr[s], ay = arr[s + 1], az = arr[s + 2];
              const abx = arr[s + 3] - ax, aby = arr[s + 4] - ay, abz = arr[s + 5] - az;
              const len2 = abx * abx + aby * aby + abz * abz;
              let t = len2 > 1e-12 ? ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / len2 : 0;
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const dx = px - (ax + abx * t), dy = py - (ay + aby * t), dz = pz - (az + abz * t);
              const dd = dx * dx + dy * dy + dz * dz;
              if (dd < d2) d2 = dd;
            }
            if (d2 > far2) { ws[k] = 0; changed = true; pruned++; prunedMass += w; }
          }
        }
        [w0, w1, w2, w3] = ws;
      }
      if (top2) {
        const ws = [w0, w1, w2, w3].sort((a, b) => b - a);
        const cut = ws[topN - 1];
        let kept = 0;
        const keep = [w0, w1, w2, w3].map((w) => { const k = w >= cut && kept < topN && w > 0; if (k) kept++; return k ? w : 0; });
        [w0, w1, w2, w3] = keep; changed = true;
      }
      // top2sharpen (2026-12-23 A/B, Dio/Charger): keep top-2
      // influences then sharpen them; top1 passed the edge gate
      // but tore thin streaks in arena eye-check, plain sharpen
      // regressed Burger. Default mode unchanged until gate+eye.
      if (sharpen && mode !== 'top2prune') { w0 **= exp; w1 **= exp; w2 **= exp; w3 **= exp; changed = true; }
      if (!changed) continue;
      const sum = w0 + w1 + w2 + w3;
      if (!(sum > 1e-9)) continue;
      pending.push(i, w0 / sum, w1 / sum, w2 / sum, w3 / sum);
      touched++;
    }
    const massGate = prune && !top2 && !sharpen;
    (globalThis.__WH_SKIN_STATS = globalThis.__WH_SKIN_STATS || [])
      .push({ mesh: mesh.name, verts: pos.count, prunedMassFrac: totalMass ? prunedMass / totalMass : 0 });
    if (!massGate || (pos.count > 50000 && totalMass > 0 && prunedMass / totalMass > 0.06)) {
      for (let q = 0; q < pending.length; q += 5) {
        sw.setComponent(pending[q], 0, pending[q + 1]);
        sw.setComponent(pending[q], 1, pending[q + 2]);
        sw.setComponent(pending[q], 2, pending[q + 3]);
        sw.setComponent(pending[q], 3, pending[q + 4]);
      }
    } else {
      touched = 0;
    }
    if (mode === 'smooth' || mode === 'smoothprune') {
      // Adjacency weight smoothing (Pantera standard: his weights
      // were re-smoothed on game poses). Auto-rig weights are noisy
      // per-vertex on dense Tripo bodies; neighbouring vertices with
      // discontinuous blends stretch/crush tiny edges at every
      // joint. Two Laplacian iterations over mesh adjacency, then
      // keep the top 4 influences and renormalize.
      const idxAttr = geo.index;
      if (idxAttr) {
        const n = pos.count;
        const W = new Float32Array(n * 4), I = new Int32Array(n * 4);
        for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
          I[i * 4 + k] = si.getComponent(i, k);
          W[i * 4 + k] = sw.getComponent(i, k);
        }
        const deg = new Int32Array(n);
        const idx = idxAttr.array;
        for (let t = 0; t + 2 < idx.length; t += 3) {
          deg[idx[t]] += 2; deg[idx[t + 1]] += 2; deg[idx[t + 2]] += 2;
        }
        const off = new Int32Array(n + 1);
        for (let i = 0; i < n; i++) off[i + 1] = off[i] + deg[i];
        const nbr = new Int32Array(off[n]);
        const cur = Int32Array.from(off.subarray(0, n));
        for (let t = 0; t + 2 < idx.length; t += 3) {
          const a = idx[t], b = idx[t + 1], c = idx[t + 2];
          nbr[cur[a]++] = b; nbr[cur[a]++] = c;
          nbr[cur[b]++] = a; nbr[cur[b]++] = c;
          nbr[cur[c]++] = a; nbr[cur[c]++] = b;
        }
        const iters = (typeof process !== 'undefined' && process.env && +process.env.WH_SKIN_SMOOTH_ITERS) || 2;
        for (let it = 0; it < iters; it++) {
          const W2 = new Float32Array(n * 4), I2 = new Int32Array(n * 4);
          const bones = new Int32Array(24), acc = new Float32Array(24);
          for (let i = 0; i < n; i++) {
            let nb2 = 0;
            const add = (bone, w) => {
              if (w <= 0) return;
              for (let k = 0; k < nb2; k++) if (bones[k] === bone) { acc[k] += w; return; }
              if (nb2 < 24) { bones[nb2] = bone; acc[nb2] = w; nb2++; }
            };
            for (let k = 0; k < 4; k++) add(I[i * 4 + k], W[i * 4 + k] * 2);
            const d = off[i + 1] - off[i];
            if (d > 0) {
              const aw = 2 / d;
              for (let e = off[i]; e < off[i + 1]; e++) {
                const j = nbr[e];
                for (let k = 0; k < 4; k++) add(I[j * 4 + k], W[j * 4 + k] * aw);
              }
            }
            // top 4 by accumulated weight
            for (let k = 0; k < 4; k++) {
              let best = -1;
              for (let q = 0; q < nb2; q++) if (acc[q] > 0 && (best < 0 || acc[q] > acc[best])) best = q;
              if (best < 0) break;
              I2[i * 4 + k] = bones[best]; W2[i * 4 + k] = acc[best]; acc[best] = 0;
            }
            const sum = W2[i * 4] + W2[i * 4 + 1] + W2[i * 4 + 2] + W2[i * 4 + 3];
            if (sum > 1e-9) for (let k = 0; k < 4; k++) W2[i * 4 + k] /= sum;
          }
          W.set(W2); I.set(I2);
        }
        for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
          si.setComponent(i, k, I[i * 4 + k]);
          sw.setComponent(i, k, W[i * 4 + k]);
        }
        si.needsUpdate = true;
        touched += n;
      }
    }
    sw.needsUpdate = true;
    cleaned.add(geo);
  }
  return { mode, verts, pruned, touched };
}
