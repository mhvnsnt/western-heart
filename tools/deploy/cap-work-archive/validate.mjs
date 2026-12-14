// validate.mjs — `gltf-transform validate` + skin checks for a packed GLB.
// Usage: node validate.mjs <file.glb>
// Uses the repo-pinned @gltf-transform/cli in cap-work/node_modules.
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization, EXTMeshoptCompression, KHRDracoMeshCompression, KHRTextureTransform, EXTTextureWebP } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = process.argv[2];
if (!file) { console.error('usage: node validate.mjs <file.glb>'); process.exit(2); }

const bin = join(dirname(fileURLToPath(import.meta.url)), 'node_modules', '.bin', 'gltf-transform');
let out = '';
try {
  out = execFileSync(bin, ['validate', file], { encoding: 'utf-8', timeout: 120000 });
  console.log(out.trim());
} catch (e) {
  console.log((e.stdout || '') + (e.stderr || ''));
  console.log('VALIDATE: FAIL (gltf-transform validate errored)');
  process.exit(1);
}

const io = new NodeIO();
io.registerExtensions([KHRMeshQuantization, EXTMeshoptCompression, KHRDracoMeshCompression, KHRTextureTransform, EXTTextureWebP]);
io.registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(file);
const root = doc.getRoot();
let prims = 0, skinned = 0;
const unskinned = [];
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    prims++;
    const hasJ = !!prim.getAttribute('JOINTS_0');
    const hasW = !!prim.getAttribute('WEIGHTS_0');
    if (hasJ && hasW) skinned++;
    else unskinned.push(`${mesh.getName() || '(unnamed)'}: JOINTS_0=${hasJ} WEIGHTS_0=${hasW}`);
  }
}
console.log(JSON.stringify({ primitives: prims, skinned, unskinned, skins: root.listSkins().length, meshes: root.listMeshes().length, materials: root.listMaterials().length, textures: root.listTextures().length }, null, 1));
if (unskinned.length > 0) { console.log('VALIDATE: FAIL (unskinned primitives)'); process.exit(1); }
console.log('VALIDATE: PASS');
