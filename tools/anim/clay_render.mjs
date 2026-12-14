#!/usr/bin/env node
/* Clay render of a fighter animating through the GAME'S OWN animation path, in Node, no browser (2026-12-14).

   Why: the proof harness (tools/proof-harness/fight.mjs) needs a Chromium, and a session without one could not show
   any change. This tool poses the fighter exactly the way a fight binds it and draws the skinned mesh with a small
   software rasterizer, so every rig / bank / clip change can be LOOKED AT from any box:
     - model: the fighter's own GLB from MODEL_URLS (game/js/assets.js), built with assets.createInstance (the same
       instance path a fight uses; textures are not decoded in Node, so the render is flat clay, not materials)
     - motion: bankIdFor -> loadT3Clips -> retargetT3Clips -> layerOwnSlots -> applyT7Stance -> createT3Actions,
       the order Fighter._bindT3 uses (game/js/fighter.js), sampled on the fighter's own AnimationMixer
     - skinning: three.js SkinnedMesh math (bindMatrix, skeleton.boneMatrices, bindMatrixInverse), per vertex
   It is NOT the game's renderer (no lighting, materials or post effects) and says so in its output; it proves the
   skeleton, the rig and the animation, not the look.

   Usage:
     node tools/anim/clay_render.mjs --fighter byou --clips stance,walk_fwd,light --out /tmp/byou [--size 320x420]
       [--fps 15] [--secs 1.5] [--views front,side] [--model <MODEL_URLS key>] [--mp4]
   --clips takes bank action names (stance, walkFwd, light, medium, heavy, grab, block, hit, ko, ...), 'row:<n>', or
   't7:<moveset key>' (a real T7 move clip from the fighter's T7_MOVES pack). Separate clips with '|' instead of ','
   when a moveset key holds a comma (strings: --clips 't7:f+3+4|t7:2,3,1,2,2~t7.dnc').
   Writes <out>/<clip>/f000.png ... and with --mp4 <out>/<clip>.mp4 (ffmpeg). Prints one line per clip with the
   bank, the action that played and the hips / head heights so a T-pose or a collapsed rig shows in text too. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis; // GLTFLoader reads self.URL at texture-parse time
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.js');
const A = await import(join(ROOT, 'game/js/assets.js'));
const M = await import(join(ROOT, 'game/js/movesets.js'));
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));

const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes(k);
const quiet = (fn) => async (...a) => { const l = console.log, w = console.warn, e = console.error; console.log = console.warn = console.error = () => {};
  try { return await fn(...a); } finally { console.log = l; console.warn = w; console.error = e; } };

export async function buildFighter(id, { modelKey = null } = {}) {
  const c = FULL_ROSTER.find((r) => r.id === id) || { id, model: modelKey };
  const key = modelKey || c.model;
  const url = A.MODEL_URLS[key];
  if (!url) throw new Error(`${id}: no MODEL_URLS entry for '${key}'`);
  const buf = readFileSync(resolve(ROOT, 'game', url));
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await quiet(() => loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), ''))();
  A.assets.gltfs[key] = gltf;
  // assets._ingest's grounding + facing, verbatim in effect (its material gate needs decoded textures, which Node
  // cannot do, so _ingest itself is not called): lift by the skinned rest bounds, turn by model-facing.json.
  gltf.scene.updateMatrixWorld(true);
  let y0 = Infinity; const bb = new THREE.Box3();
  gltf.scene.traverse((o) => { if (!o.isSkinnedMesh) return; o.computeBoundingBox(); bb.copy(o.boundingBox).applyMatrix4(o.matrixWorld); if (bb.min.y < y0) y0 = bb.min.y; });
  A.assets.groundY[key] = Number.isFinite(y0) ? y0 : 0;
  const facingTable = JSON.parse(readFileSync(join(ROOT, 'game/assets/models/model-facing.json'), 'utf8')).models || {};
  const rec = facingTable[key];
  A.assets.facingYaw[key] = rec === '+X' ? -Math.PI / 2 : rec === '-X' ? Math.PI / 2 : 0;
  A.assets.facing[key] = rec === '-Z' ? -1 : 1;
  const inst = await quiet(async () => A.assets.createInstance(key, (c.colors && c.colors.suit) || 0x888888, (c.colors && c.colors.trim) || 0xcccccc, c.tintStrength || 0))();
  await quiet(M.loadFighterMovesets)();
  await quiet(M.ensureMovesets)([id]);
  const movesetId = M.getMovesetInfo && M.getMovesetInfo(id) ? id : (c.moveset || id);
  const bank = F.bankIdFor(id, movesetId);
  let clips = null, t3 = null;
  if (bank) {
    t3 = await quiet(() => T.loadT3Clips(THREE, bank))();
    const own = F.ownSlotBankFor(id);
    if (own) await quiet(() => T.loadT3Clips(THREE, own))();
    clips = await quiet(async () => T.retargetT3Clips(t3, bank, inst.model, THREE, key))();
    if (clips) {
      await quiet(async () => F.layerOwnSlots(id, clips, inst.model, THREE, key))();
      await quiet(async () => T.applyT7Stance(id, bank, clips, inst.model, THREE, key))();
    }
  }
  // fighter.js 4b CANON SIZING: the root (here a wrapper group) scales so the posed stance is canon height.
  const root = new THREE.Group(); root.add(inst.model);
  let size = null;
  try {
    const CS = await import(join(ROOT, 'game/js/canon-sizing.js'));
    if (clips && clips.stance) { const a = inst.mixer.clipAction(clips.stance); a.play(); inst.mixer.update(0.1); root.updateMatrixWorld(true); }
    const cs = CS.canonRootScale(key, inst.model, root);
    if (cs) { root.scale.set(cs.w, cs.h, cs.w); size = cs; }
    inst.mixer.stopAllAction();
  } catch (e) { /* sizing is cosmetic */ }
  return { c, key, inst, root, size, bank, t3, clips };
}

/* ---- software rasterizer ---- */
function collectMeshes(root) {
  const out = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.visible === false) return;
    const g = o.geometry, pa = g.attributes.position, n = pa.count;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = pa.getX(i); pos[i * 3 + 1] = pa.getY(i); pos[i * 3 + 2] = pa.getZ(i); }
    let si = null, sw = null;
    if (o.isSkinnedMesh && g.attributes.skinIndex && g.attributes.skinWeight) {
      const a = g.attributes.skinIndex, b = g.attributes.skinWeight;
      si = new Uint16Array(n * 4); sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        si[i * 4] = a.getX(i); si[i * 4 + 1] = a.getY(i); si[i * 4 + 2] = a.getZ(i); si[i * 4 + 3] = a.getW(i);
        sw[i * 4] = b.getX(i); sw[i * 4 + 1] = b.getY(i); sw[i * 4 + 2] = b.getZ(i); sw[i * 4 + 3] = b.getW(i);
      }
    }
    let idx = g.index ? Uint32Array.from(g.index.array) : null;
    if (!idx) { idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; }
    out.push({ o, pos, si, sw, idx, n, world: new Float32Array(n * 3) });
  });
  return out;
}
const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();
function skin(meshes) {
  for (const m of meshes) {
    const o = m.o, P = m.pos, W = m.world;
    if (m.si && o.skeleton) {
      o.skeleton.update();
      const bm = o.skeleton.boneMatrices, nb = bm.length / 16;
      // per bone: matrixWorld * bindMatrixInverse * boneMatrix * bindMatrix
      const pre = new Float32Array(nb * 16);
      for (let b = 0; b < nb; b++) {
        _t.fromArray(bm, b * 16);
        _m.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(_t).multiply(o.bindMatrix);
        pre.set(_m.elements, b * 16);
      }
      const SI = m.si, SW = m.sw;
      for (let i = 0; i < m.n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        let ox = 0, oy = 0, oz = 0;
        for (let k = 0; k < 4; k++) {
          const w = SW[i * 4 + k]; if (!w) continue;
          const e = SI[i * 4 + k] * 16;
          ox += w * (pre[e] * x + pre[e + 4] * y + pre[e + 8] * z + pre[e + 12]);
          oy += w * (pre[e + 1] * x + pre[e + 5] * y + pre[e + 9] * z + pre[e + 13]);
          oz += w * (pre[e + 2] * x + pre[e + 6] * y + pre[e + 10] * z + pre[e + 14]);
        }
        W[i * 3] = ox; W[i * 3 + 1] = oy; W[i * 3 + 2] = oz;
      }
    } else {
      const e = o.matrixWorld.elements;
      for (let i = 0; i < m.n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        W[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
        W[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        W[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      }
    }
  }
}
/* view: 'front' looks down -Z (camera on +Z), 'side' looks down -X (camera on +X). Orthographic, fixed framing. */
function raster(meshes, W, H, view, frame, tint = [0.78, 0.74, 0.70]) {
  const img = new Uint8Array(W * H * 3);
  const zb = new Float32Array(W * H).fill(-Infinity);
  for (let i = 0; i < W * H; i++) { const v = 34 + Math.floor(18 * (i / W) / H); img[i * 3] = v; img[i * 3 + 1] = v; img[i * 3 + 2] = v + 6; }
  const { cx, cz, ymin, scale } = frame;
  const proj = (x, y, z) => view === 'side'
    ? [W / 2 + (-(z - cz)) * scale, H - 14 - (y - ymin) * scale, x]
    : [W / 2 + (x - cx) * scale, H - 14 - (y - ymin) * scale, z];
  // floor line
  const fy = Math.round(H - 14 - (0 - ymin) * scale);
  if (fy >= 0 && fy < H) for (let x = 0; x < W; x++) { const p = (fy * W + x) * 3; img[p] = 90; img[p + 1] = 110; img[p + 2] = 90; }
  const L = view === 'side' ? [0.55, 0.6, 0.58] : [-0.45, 0.6, 0.66];
  const Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
  for (const m of meshes) {
    const Wp = m.world, I = m.idx;
    for (let t = 0; t + 2 < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      const ux = Wp[b] - Wp[a], uy = Wp[b + 1] - Wp[a + 1], uz = Wp[b + 2] - Wp[a + 2];
      const vx = Wp[c] - Wp[a], vy = Wp[c + 1] - Wp[a + 1], vz = Wp[c + 2] - Wp[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let lam = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
      const sh = 0.22 + 0.78 * lam;
      const p0 = proj(Wp[a], Wp[a + 1], Wp[a + 2]), p1 = proj(Wp[b], Wp[b + 1], Wp[b + 2]), p2 = proj(Wp[c], Wp[c + 1], Wp[c + 2]);
      const minX = Math.max(0, Math.floor(Math.min(p0[0], p1[0], p2[0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
      const minY = Math.max(0, Math.floor(Math.min(p0[1], p1[1], p2[1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
      if (minX > maxX || minY > maxY) continue;
      const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
      const r = Math.round(255 * Math.min(1, tint[0] * sh)), g = Math.round(255 * Math.min(1, tint[1] * sh)), bl = Math.round(255 * Math.min(1, tint[2] * sh));
      if (Math.abs(area) < 1e-6 || (maxX - minX <= 1 && maxY - minY <= 1)) {
        const px = Math.round((p0[0] + p1[0] + p2[0]) / 3), py = Math.round((p0[1] + p1[1] + p2[1]) / 3);
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        const z = (p0[2] + p1[2] + p2[2]) / 3, k = py * W + px;
        if (z > zb[k]) { zb[k] = z; img[k * 3] = r; img[k * 3 + 1] = g; img[k * 3 + 2] = bl; }
        continue;
      }
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((p1[0] - px) * (p2[1] - py) - (p2[0] - px) * (p1[1] - py)) / area;
        const w1 = ((p2[0] - px) * (p0[1] - py) - (p0[0] - px) * (p2[1] - py)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * p0[2] + w1 * p1[2] + w2 * p2[2], k = y * W + x;
        if (z > zb[k]) { zb[k] = z; img[k * 3] = r; img[k * 3 + 1] = g; img[k * 3 + 2] = bl; }
      }
    }
  }
  return img;
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function png(rgb, W, H) {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(rgb.buffer, rgb.byteOffset + y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function sideBySide(imgs, W, H) {
  const n = imgs.length, out = new Uint8Array(W * n * H * 3);
  for (let k = 0; k < n; k++) for (let y = 0; y < H; y++) out.set(imgs[k].subarray(y * W * 3, (y + 1) * W * 3), (y * W * n + k * W) * 3);
  return out;
}
export function frameFor(meshes, W, H) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const m of meshes) for (let i = 0; i < m.n; i++) {
    const x = m.world[i * 3], y = m.world[i * 3 + 1], z = m.world[i * 3 + 2];
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  const h = Math.max(0.5, y1 - Math.min(0, y0));
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ymin: Math.min(0, y0), scale: (H - 40) / (h * 1.25), height: y1 - y0 };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const id = opt('--fighter');
  if (!id) { console.error('usage: --fighter <id> --clips a,b --out <dir>'); process.exit(2); }
  const [W, H] = (opt('--size', '300x400')).split('x').map(Number);
  const fps = +opt('--fps', '15'), secs = +opt('--secs', '1.5');
  const views = opt('--views', 'front,side').split(',');
  const out = resolve(opt('--out', `/tmp/clay-${id}`));
  const fx = await buildFighter(id, { modelKey: opt('--model') });
  const { inst, bank, t3, key } = fx;
  const meshes = collectMeshes(fx.root);
  if (fx.size) console.log(`[clay] canon sizing: stance ${fx.size.measured.toFixed(3)} -> ${fx.size.entry.height_cm} cm, root scale h=${fx.size.h.toFixed(3)}`);
  console.log(`[clay] ${id}: model '${key}', ${meshes.length} meshes, ${meshes.reduce((s, m) => s + m.idx.length / 3, 0)} tris, bank '${bank}', ` +
    `${fx.clips ? Object.keys(fx.clips).length : 0} bound actions. Flat clay render of the game's own animation path (not the game renderer).`);
  // framing from the rest pose
  skin(meshes);
  const frame = frameFor(meshes, W, H);
  const clipNames = opt('--clips', 'stance').split(opt('--clips', 'stance').includes('|') ? '|' : ',');
  for (const name of clipNames) {
    let clips = fx.clips;
    if (name.startsWith('row:') && t3) clips = await quiet(async () => T.retargetT3Clips(t3, bank, inst.model, THREE, key, [name]))();
    // 't7:<moveset key>': the fighter's real T7 move clip (T7_MOVES pack), retargeted the way the fight does it
    // (ensureT7Moves + t7MoveRetarget on the rest pose the T7 stance captured at bind)
    if (name.startsWith('t7:')) {
      await quiet(async () => T.ensureT7Moves(id, THREE))();
      clips = await quiet(async () => T.t7MoveRetarget(id, bank, name.slice(3), inst.model, THREE, key))();
      if (!clips) console.log(`[clay] ${id} ${name}: no T7 move clip (not in the pack, or the stance rest pose was not captured)`);
    }
    // 't7r:<pack key>': one real T7 hit-reaction clip (game/assets/anim/t7/hit-reactions/), retargeted onto this
    // fighter the way a hit does it (t3anims.js t7HitReactionRetargetSync; the sync call is retried while its shard
    // and source skeleton load).
    if (name.startsWith('t7r:')) {
      clips = null;
      await quiet(async () => T.ensureT7HitReactions())();
      for (let tries = 0; tries < 40 && !clips; tries++) {
        clips = T.t7HitReactionRetargetSync(name.slice(4), inst.model, THREE);
        if (!clips) await new Promise((r) => setTimeout(r, 50));
      }
      if (!clips) console.log(`[clay] ${id} ${name}: no T7 reaction clip (not baked into the pack)`);
    }
    const clip = clips && clips[name];
    const dir = join(out, name.replace(/[^a-z0-9_.-]/gi, '_'));
    mkdirSync(dir, { recursive: true });
    inst.mixer.stopAllAction();
    let action = null;
    if (clip) { action = inst.mixer.clipAction(clip); action.reset(); action.setLoop(THREE.LoopRepeat, Infinity); action.setEffectiveWeight(1); action.play(); }
    const nF = Math.max(1, Math.round(secs * fps));
    let hipsMin = Infinity, hipsMax = -Infinity, headMin = Infinity;
    const bones = inst.bones || {};
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / fps);
      fx.root.updateMatrixWorld(true);
      skin(meshes);
      if (bones.Hips) { const v = bones.Hips.getWorldPosition(new THREE.Vector3()); hipsMin = Math.min(hipsMin, v.y); hipsMax = Math.max(hipsMax, v.y); }
      if (bones.Head) { const v = bones.Head.getWorldPosition(new THREE.Vector3()); headMin = Math.min(headMin, v.y); }
      const imgs = views.map((v) => raster(meshes, W, H, v, frame));
      writeFileSync(join(dir, `f${String(f).padStart(3, '0')}.png`), png(sideBySide(imgs, W, H), W * views.length, H));
    }
    console.log(`[clay] ${id} ${name}: ${clip ? `played '${clip.name}' (${clip.duration.toFixed(2)} s)` : 'NO CLIP BOUND (bind pose)'}; ` +
      `hips y ${hipsMin.toFixed(2)}..${hipsMax.toFixed(2)} m, head min y ${headMin.toFixed(2)} m -> ${dir}`);
    if (flag('--mp4')) {
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(dir, 'f%03d.png'), '-pix_fmt', 'yuv420p',
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', join(out, `${name.replace(/[^a-z0-9_.-]/gi, '_')}.mp4`)]);
      } catch (e) { console.log(`[clay] ffmpeg failed: ${e.message}`); }
    }
  }
}
