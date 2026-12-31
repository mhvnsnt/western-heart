#!/usr/bin/env node
/* Rig shape diagnostic (2026-12-22 owner verdict: Charger/Dio/Burger
   "really broken all types ways" while the dynamic gate passed
   Charger clean and Burger crush-fixed). The gate measures edge
   ratios against skeleton.pose() bind, so a model already exploded
   AT bind (bind matrices / joint order / skin mismatch) measures
   ratio ~1 and passes. This tool measures ABSOLUTE shape:
   authored geometry bbox vs bind-pose skinned bbox vs stance
   skinned bbox, per mesh and whole model, plus weight sums and
   skin-index range vs bone count. A humanoid stance is taller
   than wide, feet near floor, head at top; exploded shards are
   wider than tall / displaced far from authored geometry.
   Usage: node tools/anim/rig_shape_diag.mjs pantera,burger,... */
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');

const ids = (process.argv[2] || 'pantera,purplerain,negativo,burger,charger,dio').split(',');
const bboxOf = (meshes) => {
  let b = null;
  for (const m of meshes) for (let i = 0; i < m.n; i++) {
    const x = m.world[i * 3], y = m.world[i * 3 + 1], z = m.world[i * 3 + 2];
    if (!b) b = { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z };
    b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x);
    b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
    b.z0 = Math.min(b.z0, z); b.z1 = Math.max(b.z1, z);
  }
  return b;
};
const dims = (b) => b ? [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0].map((v) => +v.toFixed(2)) : null;

for (const id of ids) {
  const fx = await CR.buildFighter(id);
  const meshes = CR.collectMeshes(fx.root, fx.texs);
  console.log(`\n== ${id} model=${fx.key} bank=${fx.bank} meshes=${meshes.length} verts=${meshes.reduce((s, m) => s + m.n, 0)}`);
  // authored geometry (unskinned, mesh matrixWorld only)
  for (const m of meshes) { const save = m.si; m.si = null; CR.skinMeshes([m]); m.si = save; }
  const authored = bboxOf(meshes);
  console.log(`  authored geom dims xyz=${dims(authored)} y=[${authored.y0.toFixed(2)},${authored.y1.toFixed(2)}]`);
  const authoredWorld = meshes.map((m) => m.world.slice());
  // bind pose
  CR.restoreRest(fx.rest);
  fx.root.updateMatrixWorld(true); CR.skinMeshes(meshes);
  const bind = bboxOf(meshes);
  console.log(`  bind pose     dims xyz=${dims(bind)} y=[${bind.y0.toFixed(2)},${bind.y1.toFixed(2)}]`);
  // displacement authored -> bind (sampled)
  let disp = [];
  meshes.forEach((m, mi) => { for (let i = 0; i < m.n; i += 13) {
    const dx = m.world[i*3]-authoredWorld[mi][i*3], dy = m.world[i*3+1]-authoredWorld[mi][i*3+1], dz = m.world[i*3+2]-authoredWorld[mi][i*3+2];
    disp.push(Math.hypot(dx, dy, dz)); } });
  disp.sort((a, b) => a - b);
  const h = authored.y1 - authored.y0;
  console.log(`  authored->bind displacement p50=${disp[Math.floor(disp.length/2)].toFixed(3)} p95=${disp[Math.floor(disp.length*0.95)].toFixed(3)} max=${disp[disp.length-1].toFixed(3)} (authored height ${h.toFixed(2)})`);
  // per-mesh
  meshes.forEach((m, mi) => {
    const o = m.o, g = o.geometry;
    let wsumBad = 0, siMax = -1;
    if (m.sw) for (let i = 0; i < m.n; i += 7) {
      const s = m.sw[i*4]+m.sw[i*4+1]+m.sw[i*4+2]+m.sw[i*4+3];
      if (Math.abs(s - 1) > 0.02) wsumBad++;
      siMax = Math.max(siMax, m.si[i*4], m.si[i*4+1], m.si[i*4+2], m.si[i*4+3]);
    }
    console.log(`   mesh[${mi}] ${o.name || '?'} verts=${m.n} skinned=${!!m.si} bones=${o.skeleton ? o.skeleton.bones.length : 0} siMax=${siMax} wsumBad(sampled)=${wsumBad} morphs=${g.morphAttributes && g.morphAttributes.position ? g.morphAttributes.position.length : 0} bindDims=${dims(bboxOf([m]))}`);
  });
  // bones
  const boneNames = [];
  fx.inst.model.traverse((o) => { if (o.isBone) boneNames.push(o.name); });
  console.log(`  bones(${boneNames.length}): ${boneNames.slice(0, 40).join(', ')}${boneNames.length > 40 ? ' ...' : ''}`);
  // stance + light mid-clip
  for (const clipName of ['stance', 'walkFwd', 'light']) {
    const clip = fx.clips && fx.clips[clipName];
    if (!clip) { console.log(`  ${clipName}: NO CLIP`); continue; }
    fx.inst.mixer.stopAllAction();
    const a = fx.inst.mixer.clipAction(clip); a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play();
    fx.inst.mixer.update(0.4); fx.root.updateMatrixWorld(true); CR.skinMeshes(meshes);
    const b = bboxOf(meshes);
    console.log(`  ${clipName} dims xyz=${dims(b)} y=[${b.y0.toFixed(2)},${b.y1.toFixed(2)}] width/height=${((b.x1-b.x0)/(b.y1-b.y0)).toFixed(2)}`);
    fx.inst.mixer.stopAllAction();
  }
  console.log(`  clips available: ${fx.clips ? Object.keys(fx.clips).join(',') : 'none'}`);
}
