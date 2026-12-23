#!/usr/bin/env node
/* Crush diagnostic (2026-12-23, Dio/Charger still bit broken):
   where are the gate's bad edges? Same sampling as
   roster_dynamic_gate (5000 tris, stance/walkFwd/light, 60 Hz),
   tallied by dominant-bone pair of the edge endpoints, bind
   height band, and crush (<0.35x) vs stretch (>2.6x).
   Usage: node tools/anim/crush_diag.mjs --fighter dio,charger */
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');
const ids = (process.argv[process.argv.indexOf('--fighter') + 1] || 'dio,charger').split(',');

for (const id of ids) {
  const l = console.log, w = console.warn; console.log = console.warn = () => {};
  let fx; try { fx = await CR.buildFighter(id); } finally { console.log = l; console.warn = w; }
  const { inst } = fx, model = inst.model;
  const samples = [];
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const g = o.geometry, idx = g.index;
    const stride = Math.max(1, Math.floor(idx.count / 3 / 5000));
    for (let t = 0; t < idx.count / 3; t += stride)
      samples.push({ mesh: o, tri: [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)] });
  });
  const skin = (mesh, vi, out) => {
    const g = mesh.geometry, pos = g.attributes.position;
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const v = new THREE.Vector3(pos.getX(vi), pos.getY(vi), pos.getZ(vi)).applyMatrix4(mesh.bindMatrix);
    const acc = new THREE.Vector3(), tmp = new THREE.Vector3(), m = new THREE.Matrix4();
    let dom = '?', dw = -1;
    for (let k = 0; k < 4; k++) {
      const wt = sw[['getX','getY','getZ','getW'][k]](vi); if (!wt) continue;
      const b = si[['getX','getY','getZ','getW'][k]](vi);
      if (wt > dw) { dw = wt; dom = mesh.skeleton.bones[b].name; }
      m.multiplyMatrices(mesh.skeleton.bones[b].matrixWorld, mesh.skeleton.boneInverses[b]);
      acc.add(tmp.copy(v).applyMatrix4(m).multiplyScalar(wt));
    }
    acc.applyMatrix4(new THREE.Matrix4().multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse));
    out.set(acc.x, acc.y, acc.z); return dom;
  };
  CR.restoreRest(fx.rest); fx.root.updateMatrixWorld(true);
  const bind = samples.map((s) => s.tri.map((vi) => { const p = new THREE.Vector3(); const d = skin(s.mesh, vi, p); return { p, d }; }));
  let y0 = 1e9, y1 = -1e9;
  bind.flat().forEach(({ p }) => { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
  const H = y1 - y0;
  for (const name of ['stance', 'walkFwd', 'light']) {
    const clip = fx.clips[name]; if (!clip) continue;
    inst.mixer.stopAllAction();
    const a = inst.mixer.clipAction(clip);
    a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.setEffectiveWeight(1); a.play();
    const nF = Math.max(1, Math.round(Math.min(1.5, clip.duration) * 60));
    const pair = new Map(), band = new Map(); let bad = 0, total = 0, crush = 0, stretch = 0;
    for (let f = 0; f < nF; f++) {
      inst.mixer.update(f === 0 ? 0 : 1 / 60); fx.root.updateMatrixWorld(true);
      samples.forEach((s, ti) => {
        const posed = s.tri.map((vi) => { const p = new THREE.Vector3(); skin(s.mesh, vi, p); return p; });
        for (let c = 0; c < 3; c++) {
          const b0 = bind[ti][c], b1 = bind[ti][(c + 1) % 3];
          const bl = b0.p.distanceTo(b1.p); if (bl < 1e-5) continue;
          total++;
          const r = posed[c].distanceTo(posed[(c + 1) % 3]) / bl;
          if (r >= 0.35 && r <= 2.6) continue;
          bad++; if (r < 0.35) crush++; else stretch++;
          const key = [b0.d, b1.d].sort().join('|');
          pair.set(key, (pair.get(key) || 0) + 1);
          const hb = Math.min(9, Math.max(0, Math.floor(((b0.p.y + b1.p.y) / 2 - y0) / H * 10)));
          band.set(hb, (band.get(hb) || 0) + 1);
        }
      });
    }
    console.log(`${id} ${name}: bad ${(100 * bad / total).toFixed(2)}% crush ${crush} stretch ${stretch} of ${total}`);
    console.log('  bands(0=feet..9=head):', [...band.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${(100 * v / bad).toFixed(0)}%`).join(' '));
    [...pair.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
      .forEach(([k, v]) => console.log(`  ${(100 * v / bad).toFixed(1)}% ${k}`));
  }
  inst.mixer.stopAllAction();
}
