#!/usr/bin/env node
/* Uniformly rescale a skinned GLB by scaling its SKELETON ROOT node only (JSON chunk edit; BIN chunk, geometry,
   weights and inverse bind matrices untouched). 2026-12-14, for Byou's Tripo lizard body, which was rigged at its
   native 0.979-unit height while the roster stands ~1.7-1.8 m.

   Why the skeleton root and not a new scene root: three.js skins with
     bindMatrixInverse * boneWorld * inverseBind * bindMatrix * position, then the mesh node's own world matrix.
   Scaling a parent of BOTH the mesh node and the skeleton would apply the scale twice (bone chain + mesh node).
   The mesh node here sits at the scene root with an identity transform, so scaling only the node that parents the
   joints (its 'rig' node) scales every bone's world matrix once -> boneWorld * inverseBind = S at rest -> the skinned
   mesh comes out scaled exactly once. Joint-local translations stay as authored (the T3 retarget pins Hips to its
   local bind translation, so in-place motion is unaffected).

   usage: node tools/models/glb_rig_scale.mjs IN.glb OUT.glb --to-height <metres> | --scale <s>
   --to-height measures the bind-pose skinned height with three.js (the game's loader) and picks s for you. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const [inp, out] = args;
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (!inp || !out || !(opt('--to-height') || opt('--scale'))) {
  console.error('usage: glb_rig_scale.mjs IN.glb OUT.glb --to-height <m> | --scale <s>'); process.exit(2);
}
const buf = readFileSync(inp);
if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
const rest = buf.subarray(20 + jsonLen); // BIN chunk (and anything after), copied byte for byte

async function measureHeight() {
  globalThis.self = globalThis;
  await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.js');
  const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
  const w = console.warn; console.warn = () => {};
  const g = await l.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
  console.warn = w;
  g.scene.updateMatrixWorld(true);
  const bb = new THREE.Box3(), b = new THREE.Box3();
  g.scene.traverse((o) => { if (o.isSkinnedMesh) { o.computeBoundingBox(); b.copy(o.boundingBox).applyMatrix4(o.matrixWorld); bb.union(b); } });
  return bb.max.y - bb.min.y;
}

const skin = (json.skins || [])[0];
if (!skin) throw new Error('no skin');
const parentOf = new Map();
json.nodes.forEach((n, i) => (n.children || []).forEach((c) => parentOf.set(c, i)));
// the skeleton root: the joint with no joint parent; its scene-level ancestor carries the scale
const jointSet = new Set(skin.joints);
let top = skin.joints.find((j) => !jointSet.has(parentOf.get(j)));
while (parentOf.has(top)) top = parentOf.get(top);
// refuse if the mesh node shares that ancestor (double scaling, see header)
for (const [i, n] of json.nodes.entries()) {
  if (n.skin === undefined) continue;
  let a = i; while (parentOf.has(a)) a = parentOf.get(a);
  if (a === top) throw new Error(`mesh node ${i} shares the skeleton's root node ${top}; this tool would scale it twice`);
}
let s = +opt('--scale');
if (opt('--to-height')) {
  const h = await measureHeight();
  s = +opt('--to-height') / h;
  console.log(`bind-pose skinned height ${h.toFixed(4)} -> ${opt('--to-height')} m: scale ${s.toFixed(5)}`);
}
const n = json.nodes[top];
if (n.matrix) throw new Error('skeleton root uses a matrix; not handled');
const s0 = n.scale || [1, 1, 1];
n.scale = s0.map((v) => v * s);
if (n.translation) n.translation = n.translation.map((v) => v * s);
json.asset = json.asset || {};
json.asset.extras = { ...(json.asset.extras || {}), wh_rig_scale: { node: top, name: n.name || null, scale: +s.toFixed(6), tool: 'tools/models/glb_rig_scale.mjs', date: '2026-12-14' } };

let js = Buffer.from(JSON.stringify(json), 'utf8');
const pad = (4 - (js.length % 4)) % 4;
js = Buffer.concat([js, Buffer.alloc(pad, 0x20)]);
const head = Buffer.alloc(20);
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
head.writeUInt32LE(20 + js.length + rest.length, 8);
head.writeUInt32LE(js.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
writeFileSync(out, Buffer.concat([head, js, rest]));
console.log(`scaled node ${top} ('${n.name}') by ${s.toFixed(5)} -> ${out}`);
