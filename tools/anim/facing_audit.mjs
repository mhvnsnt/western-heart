#!/usr/bin/env node
/* Model facing audit (2026-12-18). Star's twisted legs came from one wrong line in game/assets/models/model-facing.json
   (star-house49.glb listed +Z, its mesh faces -Z), so every clip drove her rig turned around and bent her knees backward.
   This checks every model the roster loads against that table, from the model's own rest geometry:
     - feet: mean position of the mesh vertices skinned (weight >= 0.5) to the foot / toe bones, minus the ankle bone,
       along Z. Feet point the way the body faces.
   Prints one line per model: table entry, measured facing, and MISMATCH when they disagree with a clear margin.
   Usage: node tools/anim/facing_audit.mjs [--keys star,sakura] [--json out.json] */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.js');
const A = await import(join(ROOT, 'game/js/assets.js'));
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));

const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const table = JSON.parse(readFileSync(join(ROOT, 'game/assets/models/model-facing.json'), 'utf8')).models || {};

export async function measureFacing(url) {
  const buf = readFileSync(resolve(ROOT, 'game', url));
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const l = console.log, w = console.warn, e = console.error; console.log = console.warn = console.error = () => {};
  let gltf; try { gltf = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), ''); } finally { console.log = l; console.warn = w; console.error = e; }
  const scene = gltf.scene;
  scene.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.pose(); });
  scene.updateMatrixWorld(true);
  let dz = 0, n = 0, height = 0; const v = new THREE.Vector3(), bp = new THREE.Vector3();
  const box = new THREE.Box3().setFromObject(scene); height = box.max.y - box.min.y;
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = g.attributes.position;
    if (!si || !sw) return;
    for (let i = 0; i < p.count; i++) for (let k = 0; k < 4; k++) {
      if (sw.getComponent(i, k) < 0.5) continue;
      const b = o.skeleton.bones[si.getComponent(i, k)];
      if (!b || !/foot|toe|ball/i.test(b.name)) continue;
      v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld);
      const ankle = /toe|ball/i.test(b.name) && b.parent && b.parent.isBone ? b.parent : b;
      ankle.getWorldPosition(bp);
      dz += v.z - bp.z; n++;
    }
  });
  if (!n) return { measured: null, margin: 0 };
  const mean = dz / n, margin = Math.abs(mean) / (height || 1);
  return { measured: mean >= 0 ? '+Z' : '-Z', margin, n };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const keys = opt('--keys') ? opt('--keys').split(',') : [...new Set(FULL_ROSTER.map((r) => r.model).filter(Boolean))];
  const rows = []; let bad = 0;
  for (const key of keys) {
    const url = A.MODEL_URLS[key];
    if (!url || !existsSync(resolve(ROOT, 'game', url))) { rows.push({ key, error: 'no local model file' }); console.log(`${key}: no local model file (${url || 'no MODEL_URLS entry'})`); continue; }
    let r; try { r = await measureFacing(url); } catch (e) { r = { error: String(e.message || e) }; }
    const entry = table[key] || null;
    const clear = r.measured && r.margin > 0.01;
    const mismatch = clear && (entry || '+Z') !== r.measured;
    if (mismatch) bad++;
    rows.push({ key, url, entry, ...r, mismatch });
    console.log(`${mismatch ? 'MISMATCH' : 'ok      '} ${key}: table ${entry || '(unlisted, +Z default)'}, feet ${r.measured || '?'} (margin ${(r.margin || 0).toFixed(3)} of height)${r.error ? ' ERROR ' + r.error : ''}`);
  }
  console.log(`${bad} of ${keys.length} models disagree with model-facing.json`);
  if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(rows, null, 1));
}
