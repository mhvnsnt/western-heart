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
const { glbBaseColorTextures } = await import(join(ROOT, 'tools/anim/tex_decode.mjs'));
const MR = await import(join(ROOT, 'game/js/material-resolve.js'));
const MS = await import(join(ROOT, 'game/js/material-status.js'));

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
  // Burger attires 2-7 rig from the attire-1 donor at instance
  // creation (game/js/burger-attire-rig.js); load it alongside.
  if (/^burger-(attire[2-7]|speed-demon|the-mouth)$/.test(key) && !A.assets.gltfs.burger) {
    const dbuf = readFileSync(resolve(ROOT, 'game', A.MODEL_URLS.burger));
    A.assets.gltfs.burger = await quiet(() => loader.parseAsync(
      dbuf.buffer.slice(dbuf.byteOffset, dbuf.byteOffset + dbuf.byteLength), ''))();
  }
  // TEXTURES (owner 2026-12-14: "why is she made of gray with no texture?"): tag every material with its glTF index
  // (Material.clone keeps userData, so createInstance's clones keep it), decode the base-colour textures from the GLB,
  // and take a donor model's maps where material-status.js says the game does (material-runtime.js resolve step).
  const assoc = gltf.parser && gltf.parser.associations;
  gltf.scene.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) {
    const a = m && assoc && assoc.get(m); if (m && a && a.materials != null) m.userData.gltfIndex = a.materials; } });
  const texs = glbBaseColorTextures(buf, dirname(resolve(ROOT, 'game', url)));
  const plan = (MS.MATERIAL_STATUS.resolve || {})[key];
  if (plan && A.MODEL_URLS[plan.donor]) {
    try {
      const dtex = glbBaseColorTextures(readFileSync(resolve(ROOT, 'game', A.MODEL_URLS[plan.donor])), dirname(resolve(ROOT, 'game', A.MODEL_URLS[plan.donor])));
      for (const [ti, di] of Object.entries(plan.map || {})) {
        const d = dtex.materials.get(+di), t = texs.materials.get(+ti);
        if (d && t) texs.materials.set(+ti, { ...d, name: t.name, donor: plan.donor });
      }
    } catch (e) { /* donor unreadable: the texture gate reports the material as it is */ }
  }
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
  // Authored rest snapshot (2026-12-22): skeleton.pose() is NOT the
  // rest pose on armature-transformed / quantized rigs (Burger/
  // Charger lying sideways, purplerain 16383 units wide), so every
  // bind reference must restore these locals instead.
  const rest = captureRest(inst.model);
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
  return { c, key, inst, root, size, bank, t3, clips, texs, rest };
}

/* Authored-rest bone locals: capture right after createInstance
   (fresh clone at rest), restore for any bind-pose measurement.
   Never skeleton.pose() — see buildFighter note. */
export function captureRest(model) {
  const bones = [];
  model.traverse((o) => { if (o.isBone) bones.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });
  return bones;
}
export function restoreRest(rest) {
  if (!rest) return false;
  for (const [b, p, q, s] of rest) { b.position.copy(p); b.quaternion.copy(q); b.scale.copy(s); }
  return true;
}

/* ---- software rasterizer ---- */
const srgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
function matInfo(mat, texs) {
  const t = texs && mat && mat.userData && mat.userData.gltfIndex != null ? texs.materials.get(mat.userData.gltfIndex) : null;
  const c = mat && mat.color ? [srgb(mat.color.r), srgb(mat.color.g), srgb(mat.color.b)] : [0.8, 0.8, 0.8];
  return { mat, name: (mat && mat.name) || (t && t.name) || '', tex: t ? t.tex : null, texRef: t ? t.texRef : !!(mat && mat.map),
    factor: t ? t.factor : null, donor: t ? t.donor || null : null, color: c,
    alphaMode: t ? t.alphaMode : (mat && mat.alphaTest > 0 ? 'MASK' : mat && mat.transparent ? 'BLEND' : 'OPAQUE'),
    alphaCutoff: t ? t.alphaCutoff : (mat && mat.alphaTest) || 0.5, opacity: mat && mat.opacity != null ? mat.opacity : 1, transform: t ? t.transform || null : null,
    vertexColors: !!(mat && mat.vertexColors), visible: !(mat && mat.visible === false) };
}
export function collectMeshes(root, texs = null) {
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
    const ua = g.attributes.uv; let uv = null;
    if (ua) { uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = ua.getX(i); uv[i * 2 + 1] = ua.getY(i); } }
    const ca = g.attributes.color; let vc = null;
    if (ca) { vc = new Float32Array(n * 3); for (let i = 0; i < n; i++) { vc[i * 3] = srgb(ca.getX(i)); vc[i * 3 + 1] = srgb(ca.getY(i)); vc[i * 3 + 2] = srgb(ca.getZ(i)); } }
    // per-triangle material (geometry groups for multi-material meshes)
    const mats = [].concat(o.material).map((m) => matInfo(m, texs));
    const triMat = new Uint16Array(idx.length / 3);
    if (Array.isArray(o.material) && g.groups && g.groups.length) {
      for (const gr of g.groups) for (let t = Math.floor(gr.start / 3); t < Math.min(triMat.length, Math.floor((gr.start + gr.count) / 3)); t++) triMat[t] = gr.materialIndex || 0;
    }
    out.push({ o, pos, si, sw, idx, n, uv, vc, mats, triMat, world: new Float32Array(n * 3) });
  });
  return out;
}
const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();
export function skinMeshes(meshes) {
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
export function raster(meshes, W, H, view, frame, tint = [0.78, 0.74, 0.70], clay = false) {
  const img = new Uint8Array(W * H * 3);
  const zb = new Float32Array(W * H).fill(-Infinity);
  for (let i = 0; i < W * H; i++) { const v = 34 + Math.floor(18 * (i / W) / H); img[i * 3] = v; img[i * 3 + 1] = v; img[i * 3 + 2] = v + 6; }
  const { cx, cz, ymin, scale } = frame;
  const proj = (x, y, z) => view === 'side'
    ? [W / 2 + (-(z - cz)) * scale, H - 14 - (y - ymin) * scale, x]
    : view === 'back'
      ? [W / 2 + (-(x - cx)) * scale, H - 14 - (y - ymin) * scale, -z]
      : [W / 2 + (x - cx) * scale, H - 14 - (y - ymin) * scale, z];
  const fy = Math.round(H - 14 - (0 - ymin) * scale);
  if (fy >= 0 && fy < H) for (let x = 0; x < W; x++) { const p = (fy * W + x) * 3; img[p] = 90; img[p + 1] = 110; img[p + 2] = 90; }
  const L = view === 'side' ? [0.55, 0.6, 0.58] : view === 'back' ? [0.45, 0.6, -0.66] : [-0.45, 0.6, 0.66];
  const Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
  const put = (k, z, r, g, b) => { if (z > zb[k]) { zb[k] = z; img[k * 3] = r; img[k * 3 + 1] = g; img[k * 3 + 2] = b; } };
  for (const m of meshes) {
    const Wp = m.world, I = m.idx, UV = m.uv, VC = m.vc;
    for (let t = 0; t + 2 < I.length; t += 3) {
      const mi = m.mats ? m.mats[m.triMat[t / 3]] || m.mats[0] : null;
      if (mi && (!mi.visible || mi.opacity < 0.05)) continue;
      const ia = I[t], ib = I[t + 1], ic = I[t + 2];
      const a = ia * 3, b = ib * 3, c = ic * 3;
      const ux = Wp[b] - Wp[a], uy = Wp[b + 1] - Wp[a + 1], uz = Wp[b + 2] - Wp[a + 2];
      const vx = Wp[c] - Wp[a], vy = Wp[c + 1] - Wp[a + 1], vz = Wp[c + 2] - Wp[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const lam = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
      const textured = !clay && mi;
      const sh = textured ? 0.42 + 0.58 * lam : 0.22 + 0.78 * lam;
      const p0 = proj(Wp[a], Wp[a + 1], Wp[a + 2]), p1 = proj(Wp[b], Wp[b + 1], Wp[b + 2]), p2 = proj(Wp[c], Wp[c + 1], Wp[c + 2]);
      const minX = Math.max(0, Math.floor(Math.min(p0[0], p1[0], p2[0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
      const minY = Math.max(0, Math.floor(Math.min(p0[1], p1[1], p2[1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
      if (minX > maxX || minY > maxY) continue;
      const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
      // colour at barycentric (w0, w1, w2): texture * material colour (* vertex colour), shaded; null = discarded (alpha)
      const tex = textured ? mi.tex : null, useUV = tex && UV;
      const base = textured ? mi.color : tint;
      const useVC = textured && VC && mi.vertexColors;
      const shade = (w0, w1, w2) => {
        let r = base[0], g = base[1], bl = base[2];
        if (useUV) {
          let u = w0 * UV[ia * 2] + w1 * UV[ib * 2] + w2 * UV[ic * 2], v = w0 * UV[ia * 2 + 1] + w1 * UV[ib * 2 + 1] + w2 * UV[ic * 2 + 1];
          // KHR_texture_transform: uv' = offset + R(rotation) * (scale * uv)
          const tr = mi.transform;
          if (tr) {
            const su = u * tr.scale[0], sv = v * tr.scale[1];
            const c = Math.cos(tr.rotation || 0), sn = Math.sin(tr.rotation || 0);
            u = tr.offset[0] + c * su - sn * sv;
            v = tr.offset[1] + sn * su + c * sv;
          }
          u -= Math.floor(u); v -= Math.floor(v);
          const tx = Math.min(tex.w - 1, Math.floor(u * tex.w)), ty = Math.min(tex.h - 1, Math.floor(v * tex.h)), q = (ty * tex.w + tx) * 4;
          const al = tex.rgba[q + 3] / 255 * ((mi.factor && mi.factor[3] != null) ? mi.factor[3] : 1);
          if (mi.alphaMode === 'MASK' && al < mi.alphaCutoff) return null;
          if (mi.alphaMode === 'BLEND' && al < 0.35) return null;
          r *= tex.rgba[q] / 255; g *= tex.rgba[q + 1] / 255; bl *= tex.rgba[q + 2] / 255;
        }
        if (useVC) { r *= w0 * VC[a] + w1 * VC[b] + w2 * VC[c]; g *= w0 * VC[a + 1] + w1 * VC[b + 1] + w2 * VC[c + 1]; bl *= w0 * VC[a + 2] + w1 * VC[b + 2] + w2 * VC[c + 2]; }
        return [Math.round(255 * Math.min(1, r * sh)), Math.round(255 * Math.min(1, g * sh)), Math.round(255 * Math.min(1, bl * sh))];
      };
      if (Math.abs(area) < 1e-6 || (maxX - minX <= 1 && maxY - minY <= 1)) {
        const px = Math.round((p0[0] + p1[0] + p2[0]) / 3), py = Math.round((p0[1] + p1[1] + p2[1]) / 3);
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        const col = shade(1 / 3, 1 / 3, 1 / 3); if (!col) continue;
        put(py * W + px, (p0[2] + p1[2] + p2[2]) / 3, col[0], col[1], col[2]);
        continue;
      }
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((p1[0] - px) * (p2[1] - py) - (p2[0] - px) * (p1[1] - py)) / area;
        const w1 = ((p2[0] - px) * (p0[1] - py) - (p0[0] - px) * (p2[1] - py)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * p0[2] + w1 * p1[2] + w2 * p2[2], k = y * W + x;
        if (z <= zb[k]) continue;
        const col = shade(w0, w1, w2); if (!col) continue;
        put(k, z, col[0], col[1], col[2]);
      }
    }
  }
  return img;
}
/* TEXTURE GATE (owner 2026-12-14). A proof render may not go out showing a model on a missing, placeholder or
   exporter-default material, or with a texture this renderer could not decode (it would draw grey where the game
   draws the texture). Same verdict rules as the game's material gate (game/js/material-resolve.js): a mesh is fine
   with a decoded base-colour texture, vertex colours, or an authored flat colour; it fails on a placeholder name, a
   white / 0.8 grey default with no texture, or a texture that is referenced but not decoded. Returns
   { ok, textured, flat, fails: [...] } with triangle counts. */
export function textureGate(meshes) {
  const fails = []; let textured = 0, flat = 0, total = 0;
  for (const m of meshes) {
    const nt = m.idx.length / 3, per = new Map();
    for (let t = 0; t < nt; t++) per.set(m.triMat[t], (per.get(m.triMat[t]) || 0) + 1);
    for (const [mi, n] of per) {
      const info = m.mats[mi] || m.mats[0]; if (!info || !info.visible || info.opacity < 0.05) continue;
      total += n;
      const where = `${m.o.name || 'mesh'} / "${info.name}"`;
      if (info.tex && m.uv) { textured += n; continue; }
      if (info.texRef) { fails.push(`${where}: texture referenced but not decoded by the proof renderer (${n} tris)`); continue; }
      if (m.vc && info.vertexColors) { flat += n; continue; }
      if (MR.PLACEHOLDER_RE.test(info.name.trim()) || !info.name.trim()) { fails.push(`${where}: placeholder material, no texture (${n} tris)`); continue; }
      const f = info.factor || (info.mat && info.mat.color ? [info.mat.color.r, info.mat.color.g, info.mat.color.b] : null);
      if (MR.authoredFlat(f)) { flat += n; continue; }
      fails.push(`${where}: no texture, default ${f ? f.slice(0, 3).map((x) => x.toFixed(2)).join(',') : '?'} colour (${n} tris)`);
    }
  }
  return { ok: fails.length === 0, textured, flat, total, fails };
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
function redBorder(img, W, H, t = 4) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= t && x < W - t && y >= t && y < H - t) continue;
    const p = (y * W + x) * 3; img[p] = 230; img[p + 1] = 30; img[p + 2] = 30;
  }
}
export function sideBySide(imgs, W, H) {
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
  // Framing fix (2026-12-22): fit BOTH axes with margin and centre
  // the bounds vertically. The old scale used height*1.25 with the
  // floor pinned 14px from the bottom, so wide/low poses (and the
  // purplerain/negativo sheets) cropped low / clipped the head.
  const h = Math.max(0.5, y1 - Math.min(0, y0));
  const wdt = Math.max(0.5, x1 - x0, z1 - z0);
  const scale = Math.min((H - 48) / h, (W - 32) / wdt);
  const ymin = Math.min(0, y0) - ((H - 28) / scale - h) / 2;
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ymin, scale, height: y1 - y0 };
}

/* CLI. Runs after this module has finished loading (setImmediate), so it can import leg_gate.mjs, which imports this
   module. Every render passes two gates before anything may be posted (owner 2026-12-14: "you shouldn't be missing it
   and showing it to me like it's confidently fixed"): the TEXTURE gate above and the LEG gate (tools/anim/leg_gate.mjs:
   shin twist, ankle twist, knee hinge, toes direction), measured on every rendered frame. Failing frames get a red
   border, <out>/gates.json records the verdicts, and the exit code is 1 when any gate fails. */
async function cliMain() {
  const id = opt('--fighter');
  if (!id) { console.error('usage: --fighter <id> --clips a,b --out <dir>'); process.exit(2); }
  const [W, H] = (opt('--size', '300x400')).split('x').map(Number);
  const fps = +opt('--fps', '15'), secs = +opt('--secs', '1.5');
  const views = opt('--views', 'front,side').split(',');
  const out = resolve(opt('--out', `/tmp/clay-${id}`));
  const fx = await buildFighter(id, { modelKey: opt('--model') });
  const { inst, bank, t3, key } = fx;
  const meshes = collectMeshes(fx.root, flag('--clay') ? null : fx.texs);
  const LG = await import(join(ROOT, 'tools/anim/leg_gate.mjs'));
  const legs = LG.findLegs(inst.model);
  const legRef = legs.legs.L && legs.legs.R ? LG.captureBind(inst.model, legs.legs, fx.rest) : null;
  const tg = textureGate(meshes);
  const gates = { fighter: id, model: key, texture: tg, legs: legRef ? {} : { error: 'leg bones not found' } };
  console.log(`[gate] texture ${tg.ok ? 'PASS' : 'FAIL'}: ${tg.textured}/${tg.total} tris textured, ${tg.flat} authored flat colour` +
    (tg.fails.length ? `\n  ${tg.fails.slice(0, 12).join('\n  ')}` : ''));
  if (fx.size) console.log(`[clay] canon sizing: stance ${fx.size.measured.toFixed(3)} -> ${fx.size.entry.height_cm} cm, root scale h=${fx.size.h.toFixed(3)}`);
  console.log(`[clay] ${id}: model '${key}', ${meshes.length} meshes, ${meshes.reduce((s, m) => s + m.idx.length / 3, 0)} tris, bank '${bank}', ` +
    `${fx.clips ? Object.keys(fx.clips).length : 0} bound actions. Flat clay render of the game's own animation path (not the game renderer).`);
  // framing from the rest pose
  skinMeshes(meshes);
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
    const badFrames = [];
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / fps);
      fx.root.updateMatrixWorld(true);
      skinMeshes(meshes);
      if (bones.Hips) { const v = bones.Hips.getWorldPosition(new THREE.Vector3()); hipsMin = Math.min(hipsMin, v.y); hipsMax = Math.max(hipsMax, v.y); }
      if (bones.Head) { const v = bones.Head.getWorldPosition(new THREE.Vector3()); headMin = Math.min(headMin, v.y); }
      let legFails = [];
      if (legRef) { legFails = LG.judge(LG.measure(inst.model, legs.legs, legRef)); if (legFails.length) badFrames.push({ f, fails: legFails }); }
      const imgs = views.map((v) => raster(meshes, W, H, v, frame, undefined, flag('--clay')));
      const sheet = sideBySide(imgs, W, H);
      if (legFails.length || !tg.ok) redBorder(sheet, W * views.length, H);
      writeFileSync(join(dir, `f${String(f).padStart(3, '0')}.png`), png(sheet, W * views.length, H));
    }
    console.log(`[clay] ${id} ${name}: ${clip ? `played '${clip.name}' (${clip.duration.toFixed(2)} s)` : 'NO CLIP BOUND (bind pose)'}; ` +
      `hips y ${hipsMin.toFixed(2)}..${hipsMax.toFixed(2)} m, head min y ${headMin.toFixed(2)} m -> ${dir}`);
    if (legRef) {
      gates.legs[name] = { frames: nF, failFrames: badFrames.length, first: badFrames.slice(0, 3) };
      console.log(`[gate] legs ${name}: ${badFrames.length ? `FAIL ${badFrames.length}/${nF} frames (${badFrames[0].fails.join('; ')})` : `PASS ${nF} frames`}`);
    }
    if (flag('--mp4')) {
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(dir, 'f%03d.png'), '-pix_fmt', 'yuv420p',
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', join(out, `${name.replace(/[^a-z0-9_.-]/gi, '_')}.mp4`)]);
      } catch (e) { console.log(`[clay] ffmpeg failed: ${e.message}`); }
    }
  }
  gates.ok = tg.ok && !!legRef && Object.values(gates.legs).every((g) => !g.failFrames);
  writeFileSync(join(out, 'gates.json'), JSON.stringify(gates, null, 1));
  console.log(`[gate] ${gates.ok ? 'ALL GATES PASS' : 'GATES FAIL: not postable as proof (red-bordered frames fail)'} -> ${join(out, 'gates.json')}`);
  if (!gates.ok) process.exitCode = 1;
}
if (import.meta.url === `file://${process.argv[1]}`) setImmediate(() => cliMain().catch((e) => { console.error(e); process.exit(1); }));
