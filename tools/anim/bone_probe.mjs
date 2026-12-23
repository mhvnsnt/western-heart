#!/usr/bin/env node
/* Bone/weight probe (2026-12-23): bind vs stance bone world scale
   (non-uniform scale stretches same-bone edges), weight-sum and
   influence-count stats, bank/clip identity per fighter.
   Usage: node tools/anim/bone_probe.mjs --fighter dio,charger,burger,pantera */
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
  const { inst } = fx;
  console.log(`${id}: bank=${fx.bank} key=${fx.key} clips=${fx.clips ? Object.keys(fx.clips).join(',') : 'none'}`);
  fx.inst.model.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    const pos = o.geometry.attributes.position;
    let sumBad = 0, infl = [0,0,0,0,0], n = 0;
    const step = Math.max(1, Math.floor(si.count / 50000));
    for (let i = 0; i < si.count; i += step) {
      n++; let s = 0, c = 0;
      for (let k = 0; k < 4; k++) { const wt = sw[['getX','getY','getZ','getW'][k]](i); s += wt; if (wt > 0.001) c++; }
      if (Math.abs(s - 1) > 0.01) sumBad++;
      infl[c]++;
    }
    { // neighbour weight discontinuity (sampled triangle edges)
      const idx=o.geometry.index; let l1=0,cnt=0;
      const wm=(vi)=>{const m=new Map();for(let k=0;k<4;k++){const w=sw[['getX','getY','getZ','getW'][k]](vi);if(w>0)m.set(si[['getX','getY','getZ','getW'][k]](vi),w);}return m;};
      const stride=Math.max(1,Math.floor(idx.count/3/20000));
      for(let t=0;t<idx.count/3;t+=stride){const a=wm(idx.getX(t*3)),b=wm(idx.getX(t*3+1));let d=0;for(const[k,w]of a)d+=Math.abs(w-(b.get(k)||0));for(const[k,w]of b)if(!a.has(k))d+=w;l1+=d/2;cnt++;}
      console.log(`  neighbour weight L1 mean=${(l1/cnt).toFixed(3)} sampledEdges=${cnt}`);
    }
    console.log(`  mesh ${o.name} verts=${si.count} bones=${o.skeleton.bones.length} posType=${pos.array.constructor.name} normalized=${!!pos.normalized} wsumBad=${(100*sumBad/n).toFixed(2)}% infl=${infl.map((v)=>(100*v/n).toFixed(0)).join('/')}`);
  });
  const scales = (label) => {
    fx.root.updateMatrixWorld(true);
    const rows = [];
    fx.inst.model.traverse((o) => {
      if (!o.isBone) return;
      const s = o.getWorldScale(new THREE.Vector3());
      const ratio = Math.max(s.x, s.y, s.z) / Math.max(1e-9, Math.min(s.x, s.y, s.z));
      if (ratio > 1.05) rows.push(`${o.name} ${s.x.toFixed(3)}/${s.y.toFixed(3)}/${s.z.toFixed(3)} r=${ratio.toFixed(2)}`);
    });
    console.log(`  ${label} nonuniform bones: ${rows.length ? rows.slice(0, 12).join('; ') : 'none'}`);
  };
  CR.restoreRest(fx.rest); scales('bind');
  const clip = fx.clips && fx.clips.stance;
  if (clip) {
    inst.mixer.stopAllAction();
    const a = inst.mixer.clipAction(clip); a.reset(); a.play(); inst.mixer.update(0.5);
    scales('stance@0.5s');
    inst.mixer.stopAllAction();
  }
}
