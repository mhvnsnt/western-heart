#!/usr/bin/env node
/* Dorowani moving proof (2026-12-28, lane B).
   Renders a GLB's OWN embedded clips (Stance_T3_Gon_t3_neutral looped x2,
   then CMU135_04_boxing_r5_delta_retarget) with three.js skinning math and
   a software rasterizer (adapted from tools/anim/clay_render.mjs), textured
   from the GLB's decoded base-colour map. Full geometry: no decimation,
   no flat-fill, no molecule/point rendering. This is a SOFTWARE proof,
   not an in-engine capture: no game renderer, lighting or post effects.
   Usage:
     node tools/anim/dorowani_moving_proof.mjs --glb <path> --out <dir> [--fps 24]
   Writes f000.png... (front|side), metrics.json; caller encodes mp4. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.js');
const { glbBaseColorTextures } = await import(join(ROOT, 'tools/anim/tex_decode.mjs'));
const { png } = await import(join(ROOT, 'tools/anim/clay_render.mjs'));

const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const glbPath = resolve(opt('--glb'));
const outDir = resolve(opt('--out', '/tmp/dorowani-moving'));
const FPS = +(opt('--fps', '24'));
mkdirSync(outDir, { recursive: true });

const buf = readFileSync(glbPath);
const sha256 = createHash('sha256').update(buf).digest('hex');
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
const texs = glbBaseColorTextures(buf, dirname(glbPath));
const tex = texs.materials.get(0)?.tex || null;
if (!tex) throw new Error('base-colour texture did not decode; refusing flat/grey proof');

const root = gltf.scene;
root.updateMatrixWorld(true);
let mesh = null;
root.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
if (!mesh) throw new Error('no skinned mesh');
const g = mesh.geometry, n = g.attributes.position.count;
const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
const pa = g.attributes.position, ua = g.attributes.uv;
const sa = g.attributes.skinIndex, wa = g.attributes.skinWeight;
for (let i = 0; i < n; i++) {
  pos[i * 3] = pa.getX(i); pos[i * 3 + 1] = pa.getY(i); pos[i * 3 + 2] = pa.getZ(i);
  uv[i * 2] = ua.getX(i); uv[i * 2 + 1] = ua.getY(i);
  si[i * 4] = sa.getX(i); si[i * 4 + 1] = sa.getY(i); si[i * 4 + 2] = sa.getZ(i); si[i * 4 + 3] = sa.getW(i);
  sw[i * 4] = wa.getX(i); sw[i * 4 + 1] = wa.getY(i); sw[i * 4 + 2] = wa.getZ(i); sw[i * 4 + 3] = wa.getW(i);
}
const idx = Uint32Array.from(g.index.array);
const world = new Float32Array(n * 3);
const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();
function skin() {
  root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const bm = mesh.skeleton.boneMatrices, nb = bm.length / 16;
  const pre = new Float32Array(nb * 16);
  for (let b = 0; b < nb; b++) {
    _t.fromArray(bm, b * 16);
    _m.copy(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(_t).multiply(mesh.bindMatrix);
    pre.set(_m.elements, b * 16);
  }
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let ox = 0, oy = 0, oz = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw[i * 4 + k]; if (!w) continue;
      const e = si[i * 4 + k] * 16;
      ox += w * (pre[e] * x + pre[e + 4] * y + pre[e + 8] * z + pre[e + 12]);
      oy += w * (pre[e + 1] * x + pre[e + 5] * y + pre[e + 9] * z + pre[e + 13]);
      oz += w * (pre[e + 2] * x + pre[e + 6] * y + pre[e + 10] * z + pre[e + 14]);
    }
    world[i * 3] = ox; world[i * 3 + 1] = oy; world[i * 3 + 2] = oz;
  }
}
function bounds() {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) {
    const x = world[i * 3], y = world[i * 3 + 1], z = world[i * 3 + 2];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return { x0, x1, y0, y1, z0, z1 };
}
const SS = 2, W = 540 * SS, H = 720 * SS; // 2x supersample, box-downscaled: subpixel tris leave speckle holes at 1x
function raster(view, frame) {
  const img = new Uint8Array(W * H * 3);
  const zb = new Float32Array(W * H).fill(-Infinity);
  for (let i = 0; i < W * H; i++) { const v = 34 + Math.floor(18 * (i / W) / H); img[i * 3] = v; img[i * 3 + 1] = v; img[i * 3 + 2] = v + 6; }
  const { cx, cz, ymin, scale } = frame;
  const fy = Math.round(H - 14 - (0 - ymin) * scale);
  if (fy >= 0 && fy < H) for (let x = 0; x < W; x++) { const p = (fy * W + x) * 3; img[p] = 90; img[p + 1] = 110; img[p + 2] = 90; }
  const L = view === 'side' ? [0.55, 0.6, 0.58] : [-0.45, 0.6, 0.66];
  const Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
  const tw = tex.w, th = tex.h, rgba = tex.rgba;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const ia = idx[t], ib = idx[t + 1], ic = idx[t + 2];
    const a = ia * 3, b = ib * 3, c = ic * 3;
    const ux = world[b] - world[a], uy = world[b + 1] - world[a + 1], uz = world[b + 2] - world[a + 2];
    const vx = world[c] - world[a], vy = world[c + 1] - world[a + 1], vz = world[c + 2] - world[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lam = Math.abs((nx * L[0] + ny * L[1] + nz * L[2]) / nl);
    const sh = 0.42 + 0.58 * lam;
    let p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z;
    if (view === 'side') {
      p0x = W / 2 + (-(world[a + 2] - cz)) * scale; p1x = W / 2 + (-(world[b + 2] - cz)) * scale; p2x = W / 2 + (-(world[c + 2] - cz)) * scale;
      p0z = world[a]; p1z = world[b]; p2z = world[c];
    } else {
      p0x = W / 2 + (world[a] - cx) * scale; p1x = W / 2 + (world[b] - cx) * scale; p2x = W / 2 + (world[c] - cx) * scale;
      p0z = world[a + 2]; p1z = world[b + 2]; p2z = world[c + 2];
    }
    p0y = H - 14 - (world[a + 1] - ymin) * scale;
    p1y = H - 14 - (world[b + 1] - ymin) * scale;
    p2y = H - 14 - (world[c + 1] - ymin) * scale;
    const minX = Math.max(0, Math.floor(Math.min(p0x, p1x, p2x))), maxX = Math.min(W - 1, Math.ceil(Math.max(p0x, p1x, p2x)));
    const minY = Math.max(0, Math.floor(Math.min(p0y, p1y, p2y))), maxY = Math.min(H - 1, Math.ceil(Math.max(p0y, p1y, p2y)));
    if (minX > maxX || minY > maxY) continue;
    const area = (p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y);
    const shadeAt = (w0, w1, w2) => {
      let u = w0 * uv[ia * 2] + w1 * uv[ib * 2] + w2 * uv[ic * 2];
      let v = w0 * uv[ia * 2 + 1] + w1 * uv[ib * 2 + 1] + w2 * uv[ic * 2 + 1];
      u -= Math.floor(u); v -= Math.floor(v);
      const q = (Math.min(th - 1, Math.floor(v * th)) * tw + Math.min(tw - 1, Math.floor(u * tw))) * 4;
      return [Math.round(rgba[q] * sh), Math.round(rgba[q + 1] * sh), Math.round(rgba[q + 2] * sh)];
    };
    if (Math.abs(area) < 1e-6 || (maxX - minX <= 1 && maxY - minY <= 1)) {
      const px = Math.round((p0x + p1x + p2x) / 3), py = Math.round((p0y + p1y + p2y) / 3);
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const k = py * W + px, z = (p0z + p1z + p2z) / 3;
      if (z <= zb[k]) continue;
      const col = shadeAt(1 / 3, 1 / 3, 1 / 3);
      zb[k] = z; img[k * 3] = col[0]; img[k * 3 + 1] = col[1]; img[k * 3 + 2] = col[2];
      continue;
    }
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((p1x - px) * (p2y - py) - (p2x - px) * (p1y - py)) / area;
      const w1 = ((p2x - px) * (p0y - py) - (p0x - px) * (p2y - py)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * p0z + w1 * p1z + w2 * p2z, k = y * W + x;
      if (z <= zb[k]) continue;
      const col = shadeAt(w0, w1, w2);
      zb[k] = z; img[k * 3] = col[0]; img[k * 3 + 1] = col[1]; img[k * 3 + 2] = col[2];
    }
  }
  return img;
}

const clips = Object.fromEntries(gltf.animations.map((a) => [a.name, a]));
const plan = [
  { name: 'Stance_T3_Gon_t3_neutral', loops: 2 },
  { name: 'CMU135_04_boxing_r5_delta_retarget', loops: 1 },
];
for (const p of plan) if (!clips[p.name]) throw new Error(`embedded clip missing: ${p.name} (have ${Object.keys(clips)})`);

// Fixed framing from stance frame 0 bounds, padded for boxing reach.
const mixer = new THREE.AnimationMixer(root);
const stanceAction = mixer.clipAction(clips[plan[0].name]);
stanceAction.play(); mixer.update(0); skin();
const b0 = bounds();
const frame = {
  cx: (b0.x0 + b0.x1) / 2, cz: (b0.z0 + b0.z1) / 2,
  ymin: Math.min(0, b0.y0),
  scale: (H - 40 * SS) / (Math.max(0.5, b0.y1 - Math.min(0, b0.y0)) * 1.18),
};
mixer.stopAllAction();

const bones = {};
root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
const trackNames = Object.keys(bones).filter((nm) => /hand|hips|head/i.test(nm));
const ranges = {};
let frameNo = 0, prevImg = null, diffSum = 0, diffFrames = 0;
const clipStats = [];
for (const p of plan) {
  const clip = clips[p.name];
  const totalSecs = clip.duration * p.loops;
  const nF = Math.round(totalSecs * FPS);
  const action = mixer.clipAction(clip);
  action.reset(); action.setLoop(THREE.LoopRepeat, Infinity); action.setEffectiveWeight(1); action.play();
  let ymin = 1e9, ymax = -1e9;
  for (let f = 0; f < nF; f++) {
    mixer.update(f === 0 ? 0 : 1 / FPS);
    skin();
    const bb = bounds();
    ymin = Math.min(ymin, bb.y0); ymax = Math.max(ymax, bb.y1);
    for (const nm of trackNames) {
      const v = bones[nm].getWorldPosition(new THREE.Vector3());
      const r = ranges[nm] || (ranges[nm] = { x: [1e9, -1e9], y: [1e9, -1e9], z: [1e9, -1e9] });
      for (const ax of ['x', 'y', 'z']) { r[ax][0] = Math.min(r[ax][0], v[ax]); r[ax][1] = Math.max(r[ax][1], v[ax]); }
    }
    const down = (img) => {
      const ow = W / SS, oh = H / SS, out = new Uint8Array(ow * oh * 3);
      for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
        let r = 0, g = 0, b = 0;
        for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) {
          const q = ((y * SS + dy) * W + x * SS + dx) * 3;
          r += img[q]; g += img[q + 1]; b += img[q + 2];
        }
        const o = (y * ow + x) * 3, inv = 1 / (SS * SS);
        out[o] = r * inv; out[o + 1] = g * inv; out[o + 2] = b * inv;
      }
      return out;
    };
    const front = down(raster('front', frame)), side = down(raster('side', frame));
    const OW = W / SS, OH = H / SS;
    const sheet = new Uint8Array(OW * 2 * OH * 3);
    for (let y = 0; y < OH; y++) {
      sheet.set(front.subarray(y * OW * 3, (y + 1) * OW * 3), y * OW * 2 * 3);
      sheet.set(side.subarray(y * OW * 3, (y + 1) * OW * 3), y * OW * 2 * 3 + OW * 3);
    }
    if (prevImg) {
      let d = 0;
      for (let i = 0; i < sheet.length; i += 7) d += Math.abs(sheet[i] - prevImg[i]);
      diffSum += d / (sheet.length / 7); diffFrames++;
    }
    prevImg = sheet;
    writeFileSync(join(outDir, `f${String(frameNo).padStart(3, '0')}.png`), png(sheet, OW * 2, OH));
    frameNo++;
    if (frameNo % 24 === 0) console.log(`frame ${frameNo} (${p.name})`);
  }
  mixer.stopAllAction();
  clipStats.push({ clip: p.name, durationSecs: clip.duration, loops: p.loops, frames: nF, meshYmin: ymin, meshYmax: ymax });
}
const metrics = {
  glb: glbPath, bytes: buf.length, sha256,
  verts: n, tris: idx.length / 3, joints: mesh.skeleton.bones.length,
  texture: { w: tex.w, h: tex.h }, fps: FPS, frames: frameNo,
  size: [W / SS * 2, H / SS], supersample: SS, views: ['front', 'side'], clips: clipStats,
  meanAbsFrameDiffSampled: diffFrames ? diffSum / diffFrames : 0,
  boneRangesM: Object.fromEntries(Object.entries(ranges).map(([k, r]) => [k,
    Object.fromEntries(Object.entries(r).map(([ax, [lo, hi]]) => [ax, [lo, hi, hi - lo]]))])),
  honest: 'Software proof: three.js skinning + software rasterizer, textured from GLB base-colour. Not in-engine capture.',
};
writeFileSync(join(outDir, 'metrics.json'), JSON.stringify(metrics, null, 1));
console.log(JSON.stringify({ frames: frameNo, tris: metrics.tris, sha256, meanAbsFrameDiffSampled: metrics.meanAbsFrameDiffSampled }));
