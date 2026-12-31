#!/usr/bin/env node
/* Dominant-bone distance diagnostic (2026-12-22 owner verdict:
   Charger/Dio/Burger shattered while edge-ratio gate passed).
   Rigid shards keep triangle edges intact, so crush metrics miss
   chunks bound to the WRONG bone. Measure, in bind pose, distance
   from each vertex to its dominant bone's segment (bone->children),
   normalized by body height; histogram far vertices by bone name.
   Usage: node tools/anim/rig_bone_dist_diag.mjs a,b,c */
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');
const ids = (process.argv[2] || 'pantera,purplerain,negativo,burger,charger,dio').split(',');
for (const id of ids) {
  const fx = await CR.buildFighter(id);
  const meshes = CR.collectMeshes(fx.root, fx.texs);
  CR.restoreRest(fx.rest);
  fx.root.updateMatrixWorld(true); CR.skinMeshes(meshes);
  let y0 = Infinity, y1 = -Infinity;
  for (const m of meshes) for (let i = 0; i < m.n; i += 7) { y0 = Math.min(y0, m.world[i*3+1]); y1 = Math.max(y1, m.world[i*3+1]); }
  const H = y1 - y0;
  const dists = []; const farByBone = new Map(); let far = 0, total = 0;
  for (const m of meshes) {
    if (!m.si) continue;
    const bones = m.o.skeleton.bones;
    const bp = bones.map((b) => b.getWorldPosition(new THREE.Vector3()));
    const segs = bones.map((b, i) => {
      const s = [[bp[i], bp[i]]];
      for (const c of b.children) if (c.isBone) s.push([bp[i], c.getWorldPosition(new THREE.Vector3())]);
      if (b.parent && b.parent.isBone) s.push([b.parent.getWorldPosition(new THREE.Vector3()), bp[i]]);
      return s;
    });
    for (let i = 0; i < m.n; i += 3) {
      let bk = 0; for (let k = 1; k < 4; k++) if (m.sw[i*4+k] > m.sw[i*4+bk]) bk = k;
      const b = m.si[i*4+bk]; if (b >= bones.length) continue;
      const p = new THREE.Vector3(m.world[i*3], m.world[i*3+1], m.world[i*3+2]);
      let d = Infinity;
      for (const [a, c] of segs[b]) {
        const ab = c.clone().sub(a); const len2 = ab.lengthSq();
        let t = len2 > 1e-12 ? p.clone().sub(a).dot(ab) / len2 : 0; t = Math.max(0, Math.min(1, t));
        d = Math.min(d, p.distanceTo(a.clone().add(ab.multiplyScalar(t))));
      }
      const dn = d / H; dists.push(dn); total++;
      if (dn > 0.18) { far++; farByBone.set(bones[b].name, (farByBone.get(bones[b].name) || 0) + 1); }
    }
  }
  dists.sort((a, b) => a - b);
  const q = (f) => dists[Math.min(dists.length - 1, Math.floor(dists.length * f))].toFixed(3);
  console.log(`${id}: H=${H.toFixed(2)} domBoneDist/H p50=${q(0.5)} p90=${q(0.9)} p99=${q(0.99)} far(>0.18H)=${(100*far/total).toFixed(1)}% topFar=${[...farByBone.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,c])=>`${n}:${c}`).join(' ')}`);
}
