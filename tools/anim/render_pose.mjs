#!/usr/bin/env node
/* Fast pose render for rig diagnosis/proof (2026-12-22): actual
   textured 3D model through the game animation path, triangle-
   decimated raster (stride to ~80k tris) so 1M-vert Tripo bodies
   render in seconds. Bind pose included — a model exploded at
   bind vs exploded only in clip are different defect families.
   Usage: node tools/anim/render_pose.mjs --out DIR --fighters a,b
          [--poses bind,stance,walkFwd,light] [--t 0.4] */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');
const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const out = resolve(opt('--out', '/tmp/pose-render'));
const fighters = opt('--fighters', 'pantera').split(',');
const poses = opt('--poses', 'bind,stance,light').split(',');
const T = +opt('--t', '0.4');
mkdirSync(out, { recursive: true });
const W = 420, H = 520;
for (const id of fighters) {
  const fx = await CR.buildFighter(id);
  const meshes = CR.collectMeshes(fx.root, fx.texs);
  for (const m of meshes) { // decimate triangles for raster speed
    const tris = m.idx.length / 3, stride = Math.max(1, Math.floor(tris / 80000));
    if (stride > 1) {
      const idx = [], tm = [];
      for (let t = 0; t < tris; t += stride) { idx.push(m.idx[t*3], m.idx[t*3+1], m.idx[t*3+2]); tm.push(m.triMat[t]); }
      m.idx = new Uint32Array(idx); m.triMat = new Uint16Array(tm);
    }
  }
  for (const pose of poses) {
    fx.inst.mixer.stopAllAction();
    if (pose === 'bind') {
      CR.restoreRest(fx.rest);
    } else {
      const clip = fx.clips && fx.clips[pose];
      if (!clip) { console.log(`${id} ${pose}: NO CLIP`); continue; }
      const a = fx.inst.mixer.clipAction(clip); a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play();
      fx.inst.mixer.update(T);
    }
    fx.root.updateMatrixWorld(true); CR.skinMeshes(meshes);
    const frame = CR.frameFor(meshes, W, H);
    const front = CR.raster(meshes, W, H, 'front', frame);
    const side = CR.raster(meshes, W, H, 'side', frame);
    const back = CR.raster(meshes, W, H, 'back', frame);
    writeFileSync(join(out, `${id}-${pose}.png`), CR.png(CR.sideBySide([front, side, back], W, H), W * 3, H));
    console.log(`${id} ${pose} -> ${id}-${pose}.png`);
    fx.inst.mixer.stopAllAction();
  }
}
