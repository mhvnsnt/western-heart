/* ============================================================
   WESTERN HEART — defective skin-weight reweight (2026-12-22
   owner verdict: Charger/Dio/Burger "really broken all types
   ways"; Pantera/Purple Rain/Negativo looking good).

   Measured defect (dominant-bone shares, sampled):
     burger  single-influence 72.9%, 17 bones used of 49,
             LeftForeArm/LeftHand/RightForeArm/RightHand 0.00%,
             LeftArm 4.14% vs RightArm 0.52%
     charger single-influence 61.5%, 19 bones used of 49,
             hands 0.00%, LeftLeg 0.21% vs RightLeg 7.83%
     dio     RightArm 15.69% vs LeftArm 1.74%, RightForeArm
             9.54% vs LeftForeArm 1.39% (one arm owns the torso)
   Pantera/Purple Rain/Negativo show none of these signatures
   (single 43.5/6.3/51.8%, every limb core bone populated,
   left/right shares within ~2.7x) and are left byte-identical.

   When a mesh carries the defect signature, its weights are
   rebuilt from the authored rest pose: each vertex's rest
   world position (skinned with the source weights, which is
   exact at rest) is scored against the core bone segments
   (Hips..Head, Shoulder..Hand, UpLeg..ToeBase) by Gaussian
   falloff on segment distance, with anatomical region gates
   (side, height band, limb laterality) so torso vertices do
   not take arm weights just because an A-pose arm hangs near
   the ribs. Top 4 influences, renormalized, then adjacency
   heat-diffusion smoothing passes over mesh neighbours so joint
   blends are continuous. Source GLBs are untouched; this runs
   once per geometry at instance creation, same contract as
   skin-cleanup.js. A/B: WH_SKIN_REWEIGHT=off|force|auto.
   ============================================================ */
import * as THREE from 'three';

const done = new WeakSet();

const CORE = [
  'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
  'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase',
];
const CHILD = {
  Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head',
  LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand',
  RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand',
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase',
  RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase',
};
const LIMB_CORE = [
  'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand',
  'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot',
];
const PAIRS = ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot'];

function envNum(name, dflt) {
  const raw = typeof process !== 'undefined' && process.env && process.env[name];
  const v = raw == null || raw === '' ? NaN : +raw;
  return Number.isFinite(v) ? v : dflt;
}
export function reweightMode() {
  if (globalThis.__WH_SKIN_REWEIGHT) return globalThis.__WH_SKIN_REWEIGHT;
  return (typeof process !== 'undefined' && process.env && process.env.WH_SKIN_REWEIGHT) || 'auto';
}

/** Defect signature from sampled dominant-bone shares. */
function defectMetrics(mesh) {
  const geo = mesh.geometry;
  const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  const bones = mesh.skeleton.bones;
  const step = Math.max(1, Math.floor(si.count / 150000));
  const dom = new Map(); const used = new Set();
  let n = 0, single = 0;
  for (let i = 0; i < si.count; i += step) {
    n++;
    let bk = 0, mx = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k);
      if (w > mx) { mx = w; bk = k; }
      if (w > 0.01) used.add(si.getComponent(i, k));
    }
    if (mx > 0.99) single++;
    const name = bones[si.getComponent(i, bk)] && bones[si.getComponent(i, bk)].name;
    dom.set(name, (dom.get(name) || 0) + 1);
  }
  const share = (name) => (dom.get(name) || 0) / n;
  const missing = LIMB_CORE.filter((c) => share(c) < 0.001).length;
  let asym = 1;
  for (const p of PAIRS) {
    const l = share('Left' + p), r = share('Right' + p);
    if (l + r > 0.02 && Math.min(l, r) > 0.0005) asym = Math.max(asym, Math.max(l, r) / Math.min(l, r));
    else if (l + r > 0.02) asym = Math.max(asym, 10);
  }
  return { singleFrac: single / n, used: used.size, missing, asym };
}

function reweightMesh(model, mesh, metrics) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  const bones = mesh.skeleton.bones;
  const byName = new Map();
  bones.forEach((b, i) => { if (!byName.has(b.name)) byName.set(b.name, i); });
  model.updateMatrixWorld(true);
  mesh.skeleton.update();
  const bonePos = bones.map((b) => b.getWorldPosition(new THREE.Vector3()));
  const hips = bonePos[byName.get('Hips')];
  const leftArm = bonePos[byName.get('LeftArm')], rightArm = bonePos[byName.get('RightArm')];
  if (!hips || !leftArm || !rightArm) return false;
  // Anatomical basis: left = LeftArm-RightArm (horizontal), up = Y.
  const left = leftArm.clone().sub(rightArm); left.y = 0;
  if (left.lengthSq() < 1e-9) return false;
  left.normalize();
  let y0 = Infinity, y1 = -Infinity;
  for (const p of bonePos) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const H = Math.max(0.5, (y1 - y0) * 1.15);
  const neckV = byName.has('Neck') ? bonePos[byName.get('Neck')].y - hips.y : 0.32 * H;
  const shoulderU = Math.abs(bonePos[byName.get('LeftShoulder')].clone().sub(hips).dot(left));
  // Core segments with per-bone falloff sigma and region kind.
  // Defaults tuned 2026-12-23 by 60 Hz gate A/B on the owner-named
  // broken three: sigma 0.7 / power 3 took Charger crush
  // 3.8/4.7/4.0 -> 2.5 (one clip), Burger 3.1/4.5/4.3 ->
  // 2.2/2.7/3.2, Dio 6.2/5.4/5.7 -> 4.1/3.3/4.2; Pantera
  // (not defective, untouched) stayed clean.
  const sigmaScale = envNum('WH_REWEIGHT_SIGMA', 0.7);
  const segs = [];
  for (const name of CORE) {
    if (!byName.has(name)) continue;
    const a = bonePos[byName.get(name)];
    let b;
    const child = CHILD[name];
    if (child && byName.has(child)) b = bonePos[byName.get(child)];
    else if (name === 'Head' && byName.has('Neck')) b = a.clone().add(a.clone().sub(bonePos[byName.get('Neck')]).multiplyScalar(1.6));
    else if (name.endsWith('Hand')) {
      const f = bonePos[byName.get(name.replace('Hand', 'ForeArm'))];
      b = a.clone().add(a.clone().sub(f).multiplyScalar(0.7));
    } else if (name.endsWith('ToeBase')) {
      const f = bonePos[byName.get(name.replace('ToeBase', 'Foot'))];
      b = a.clone().add(a.clone().sub(f).multiplyScalar(0.8));
    } else b = a.clone();
    const kind = /^(Left|Right)/.test(name)
      ? (/(Shoulder|Arm|ForeArm|Hand)$/.test(name) ? 'arm' : 'leg')
      : (name === 'Head' || name === 'Neck' ? 'head' : name === 'Hips' ? 'hips' : 'spine');
    const side = name.startsWith('Left') ? 1 : name.startsWith('Right') ? -1 : 0;
    const sigma = (kind === 'spine' || kind === 'hips' ? 0.11
      : kind === 'head' ? 0.09
      : /Shoulder$/.test(name) ? 0.08
      : /(Hand|Foot|ToeBase)$/.test(name) ? 0.05 : 0.065) * H * sigmaScale;
    segs.push({ bone: byName.get(name), name, kind, side, sigma,
      ax: a.x, ay: a.y, az: a.z, bx: b.x, by: b.y, bz: b.z });
  }
  if (segs.length < 12) return false;
  // Per-bone skinning matrices to world at authored rest, to get
  // each vertex's rest world position with the source weights.
  const nb = bones.length;
  const boneMats = new Float64Array(nb * 16);
  const tmpM = new THREE.Matrix4(), tmp2 = new THREE.Matrix4();
  for (let i = 0; i < nb; i++) {
    tmpM.multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse)
      .multiply(tmp2.multiplyMatrices(bones[i].matrixWorld, mesh.skeleton.boneInverses[i]))
      .multiply(mesh.bindMatrix);
    boneMats.set(tmpM.elements, i * 16);
  }
  const power = envNum('WH_REWEIGHT_POWER', 3);
  const n = pos.count;
  const I = new Int32Array(n * 4), W = new Float32Array(n * 4);
  const scores = new Float64Array(segs.length);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let px = 0, py = 0, pz = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k); if (!w) continue;
      const e = si.getComponent(i, k) * 16, m = boneMats;
      px += w * (m[e] * x + m[e + 4] * y + m[e + 8] * z + m[e + 12]);
      py += w * (m[e + 1] * x + m[e + 5] * y + m[e + 9] * z + m[e + 13]);
      pz += w * (m[e + 2] * x + m[e + 6] * y + m[e + 10] * z + m[e + 14]);
    }
    const u = (px - hips.x) * left.x + (pz - hips.z) * left.z;
    const v = py - hips.y;
    let minD2 = Infinity;
    for (let s = 0; s < segs.length; s++) {
      const g = segs[s];
      if (g.side && u * g.side < -0.02 * H) { scores[s] = 0; continue; }
      const abx = g.bx - g.ax, aby = g.by - g.ay, abz = g.bz - g.az;
      const len2 = abx * abx + aby * aby + abz * abz;
      let t = len2 > 1e-12 ? ((px - g.ax) * abx + (py - g.ay) * aby + (pz - g.az) * abz) / len2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - (g.ax + abx * t), dy = py - (g.ay + aby * t), dz = pz - (g.az + abz * t);
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < minD2) minD2 = d2;
      let score = Math.exp(-d2 / (g.sigma * g.sigma));
      // Anatomical region gates.
      if (g.kind === 'arm') {
        if (v < -0.18 * H) score *= 0.05;
        if (Math.abs(u) < 0.55 * shoulderU && d2 > (0.045 * H) ** 2) score *= 0.15;
      } else if (g.kind === 'leg') {
        if (v > 0.08 * H) score *= 0.05;
      } else if (g.kind === 'head') {
        if (g.name === 'Head' && v < neckV - 0.04 * H) score *= 0.02;
        if (g.name === 'Neck' && v < 0.16 * H) score *= 0.1;
      } else if (g.kind === 'spine') {
        if (v < -0.08 * H || v > neckV + 0.03 * H) score *= 0.05;
      } else if (g.kind === 'hips') {
        if (v > 0.22 * H) score *= 0.05;
        if (v < -0.35 * H) score *= 0.2;
      }
      scores[s] = score;
    }
    // Prop handling (2026-12-23, Dio's sword): vertices far from
    // every core segment are held props / costume pieces, not
    // body. Gaussian rebuild assigned the sword (vertical at his
    // side in bind) to leg segments and it swung as a diagonal
    // slab through stance/walk (shape width/height 1.17);
    // source weights did the same. Bind far verts rigidly to
    // Hips so the prop rides the pelvis like a belted weapon.
    if (minD2 > (0.18 * H) ** 2) {
      I[i * 4] = byName.get('Hips'); W[i * 4] = 1;
      continue;
    }
    // Top 4 by score.
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      let best = -1;
      for (let s = 0; s < segs.length; s++) if (scores[s] > 0 && (best < 0 || scores[s] > scores[best])) best = s;
      if (best < 0) break;
      I[i * 4 + k] = segs[best].bone;
      W[i * 4 + k] = Math.pow(scores[best], power);
      sum += W[i * 4 + k];
      scores[best] = 0;
    }
    if (sum > 1e-12) for (let k = 0; k < 4; k++) W[i * 4 + k] /= sum;
    else { I[i * 4] = byName.get('Hips'); W[i * 4] = 1; }
  }
  // Adjacency smoothing so blends are continuous across joints.
  const iters = Math.round(envNum('WH_REWEIGHT_SMOOTH', 1));
  const alpha = envNum('WH_REWEIGHT_SMOOTH_ALPHA', 0.5);
  const idxAttr = geo.index;
  if (iters > 0 && idxAttr) {
    const idx = idxAttr.array;
    const deg = new Int32Array(n);
    for (let t = 0; t + 2 < idx.length; t += 3) { deg[idx[t]] += 2; deg[idx[t + 1]] += 2; deg[idx[t + 2]] += 2; }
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
    for (let it = 0; it < iters; it++) {
      const W2 = new Float32Array(n * 4), I2 = new Int32Array(n * 4);
      const accB = new Int32Array(24), accW = new Float32Array(24);
      for (let i = 0; i < n; i++) {
        let m = 0;
        const add = (bone, w) => {
          if (w <= 0) return;
          for (let k = 0; k < m; k++) if (accB[k] === bone) { accW[k] += w; return; }
          if (m < 24) { accB[m] = bone; accW[m] = w; m++; }
        };
        for (let k = 0; k < 4; k++) add(I[i * 4 + k], W[i * 4 + k] * (1 - alpha));
        const d = off[i + 1] - off[i];
        if (d > 0) {
          const aw = alpha / d;
          for (let e = off[i]; e < off[i + 1]; e++) {
            const j = nbr[e];
            for (let k = 0; k < 4; k++) add(I[j * 4 + k], W[j * 4 + k] * aw);
          }
        }
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          let best = -1;
          for (let q = 0; q < m; q++) if (accW[q] > 0 && (best < 0 || accW[q] > accW[best])) best = q;
          if (best < 0) break;
          I2[i * 4 + k] = accB[best]; W2[i * 4 + k] = accW[best]; sum += accW[best]; accW[best] = 0;
        }
        if (sum > 1e-12) for (let k = 0; k < 4; k++) W2[i * 4 + k] /= sum;
      }
      W.set(W2); I.set(I2);
    }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
    si.setComponent(i, k, I[i * 4 + k]);
    sw.setComponent(i, k, W[i * 4 + k]);
  }
  si.needsUpdate = true; sw.needsUpdate = true;
  (globalThis.__WH_SKIN_REWEIGHT_STATS = globalThis.__WH_SKIN_REWEIGHT_STATS || [])
    .push({ mesh: mesh.name, verts: n, ...metrics });
  return true;
}

/** Reweight every defect-signature skinned mesh under `model`. */
export function reweightDefectiveSkin(model) {
  const mode = reweightMode();
  if (mode === 'off') return null;
  const meshes = [];
  model.traverse((o) => { if (o.isSkinnedMesh && o.skeleton && o.geometry) meshes.push(o); });
  let reweighted = 0;
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    if (done.has(geo)) continue;
    done.add(geo);
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    if (!si || !sw || !geo.attributes.position || si.count < 5000) continue;
    const metrics = defectMetrics(mesh);
    const defective = mode === 'force'
      || (metrics.singleFrac > 0.55 && metrics.used <= 25)
      || metrics.missing >= 2
      || metrics.asym > 4.5;
    (globalThis.__WH_SKIN_REWEIGHT_METRICS = globalThis.__WH_SKIN_REWEIGHT_METRICS || [])
      .push({ mesh: mesh.name, verts: si.count, defective, ...metrics });
    if (defective && reweightMesh(model, mesh, metrics)) reweighted++;
  }
  return { reweighted };
}
