#!/usr/bin/env node
/* In-arena animated 3D proof (2026-12-22 rig/texture fix wave).
   Owner: schematic/2D procedural proof is banned as gameplay
   proof; rig/texture proof must be actual 3D models in an arena
   with animations, named and eye-checked.
   Renders each fighter through the game's own animation path
   (clay_render.buildFighter: createInstance + bound bank clips,
   textured with the model's real base-colour maps incl.
   KHR_texture_transform) standing on a 3D ring (platform, apron,
   posts, ropes as triangulated geometry in the same scene),
   front + side views, stance and light clips.
   Usage: node tools/anim/arena_proof.mjs --out <dir> [--fighters a,b]
   Writes <out>/<fighter>-<clip>-fNNN.png frames + gates.json.
   Assemble video with ffmpeg (see proof README). */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');

const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const out = resolve(opt('--out', '/tmp/arena-proof'));
const fighters = (opt('--fighters', 'pantera,burger,dio,purplerain,negativo,charger')).split(',');
const W = 420, H = 520, FPS = +opt('--fps', '10'), SECS = +opt('--secs', '1.6');
mkdirSync(out, { recursive: true });

/* Ring geometry in fighter world units (metres for plain rigs,
   quantized units for quantized exports — scaled by the fighter's
   measured height so the ring fits every rig). */
function boxMesh(cx, cy, cz, sx, sy, sz, color) {
  const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
  const quads = [
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], // top
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], // front
    [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], // back
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], // left
    [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], // right
  ];
  const pos = [], idx = [];
  quads.forEach((q, qi) => {
    q.forEach((p) => pos.push(...p));
    const b = qi * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const n = pos.length / 3;
  return {
    o: { name: 'ring' }, pos: new Float32Array(pos), si: null, sw: null,
    idx: new Uint32Array(idx), n, uv: null, vc: null,
    mats: [{ mat: null, name: 'ring', tex: null, texRef: false, factor: null, donor: null,
      color, alphaMode: 'OPAQUE', alphaCutoff: 0.5, opacity: 1, transform: null,
      vertexColors: false, visible: true }],
    triMat: new Uint16Array(idx.length / 3),
    world: new Float32Array(pos),
  };
}

function ringMeshes(cx, cz, floorY, h) {
  const s = h; // fighter height = scale unit
  const meshes = [];
  // canvas + apron
  meshes.push(boxMesh(cx, floorY - 0.06 * s, cz, 1.7 * s, 0.12 * s, 1.7 * s, [0.62, 0.64, 0.68]));
  meshes.push(boxMesh(cx, floorY - 0.22 * s, cz, 1.8 * s, 0.2 * s, 1.8 * s, [0.16, 0.18, 0.42]));
  // posts + ropes (3 heights, 4 sides)
  const px = 0.78 * s, pz = 0.78 * s;
  for (const [dx, dz] of [[-px, -pz], [px, -pz], [-px, pz], [px, pz]])
    meshes.push(boxMesh(cx + dx, floorY + 0.42 * s, cz + dz, 0.05 * s, 0.84 * s, 0.05 * s, [0.55, 0.12, 0.12]));
  const ropeCols = [[0.75, 0.15, 0.15], [0.85, 0.85, 0.88], [0.15, 0.25, 0.75]];
  [0.78, 0.58, 0.38].forEach((ry, ri) => {
    const y = floorY + ry * s, t = 0.018 * s;
    meshes.push(boxMesh(cx, y, cz - pz, 2 * px, t, t, ropeCols[ri]));
    meshes.push(boxMesh(cx, y, cz + pz, 2 * px, t, t, ropeCols[ri]));
    meshes.push(boxMesh(cx - px, y, cz, t, t, 2 * pz, ropeCols[ri]));
    meshes.push(boxMesh(cx + px, y, cz, t, t, 2 * pz, ropeCols[ri]));
  });
  return meshes;
}

const report = {};
for (const id of fighters) {
  const fx = await CR.buildFighter(id);
  const meshes = CR.collectMeshes(fx.root, fx.texs);
  const tg = CR.textureGate(meshes);
  report[id] = { model: fx.key, bank: fx.bank, textureGate: tg, clips: {} };
  console.log(`[arena] ${id} model=${fx.key} bank=${fx.bank} texture ${tg.ok ? 'PASS' : 'FAIL ' + tg.fails.join('; ')}`);
  for (const clipName of ['stance', 'light']) {
    const clip = fx.clips && fx.clips[clipName];
    if (!clip) { report[id].clips[clipName] = { missing: true }; console.log(`[arena] ${id} ${clipName}: NO CLIP`); continue; }
    fx.inst.mixer.stopAllAction();
    const a = fx.inst.mixer.clipAction(clip);
    a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play();
    // Pre-sample bounds over the clip so framing fits every frame
    // (head + feet in frame, the purplerain/negativo crop fix).
    let bounds = null;
    const nF = Math.round(SECS * FPS);
    const frames = [];
    for (let f = 0; f < nF; f++) {
      fx.inst.mixer.update(f === 0 ? 0 : 1 / FPS);
      fx.root.updateMatrixWorld(true);
      CR.skinMeshes(meshes);
      frames.push(meshes.map((m) => m.world.slice()));
      for (const m of meshes) for (let i = 0; i < m.n; i += 37) {
        const x = m.world[i * 3], y = m.world[i * 3 + 1], z = m.world[i * 3 + 2];
        if (!bounds) bounds = { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z };
        bounds.x0 = Math.min(bounds.x0, x); bounds.x1 = Math.max(bounds.x1, x);
        bounds.y0 = Math.min(bounds.y0, y); bounds.y1 = Math.max(bounds.y1, y);
        bounds.z0 = Math.min(bounds.z0, z); bounds.z1 = Math.max(bounds.z1, z);
      }
    }
    const height = Math.max(0.5, bounds.y1 - bounds.y0);
    const floorY = bounds.y0;
    const ring = ringMeshes((bounds.x0 + bounds.x1) / 2, (bounds.z0 + bounds.z1) / 2, floorY, height);
    const all = [...ring, ...meshes];
    const frame = CR.frameFor(all, W, H);
    frames.forEach((worlds, f) => {
      meshes.forEach((m, mi) => m.world.set(worlds[mi]));
      const front = CR.raster(all, W, H, 'front', frame);
      const side = CR.raster(all, W, H, 'side', frame);
      const sheet = CR.sideBySide([front, side], W, H);
      writeFileSync(join(out, `${id}-${clipName}-f${String(f).padStart(3, '0')}.png`),
        CR.png(sheet, W * 2, H));
    });
    report[id].clips[clipName] = { clip: clip.name, frames: nF, height };
    console.log(`[arena] ${id} ${clipName}: ${nF} frames height=${height.toFixed(2)}`);
    fx.inst.mixer.stopAllAction();
  }
}
writeFileSync(join(out, 'gates.json'), JSON.stringify(report, null, 1));
console.log(`[arena] done -> ${out}`);
