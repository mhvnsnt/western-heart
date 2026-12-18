// tools/models/fix_tripo_metallic.mjs — undo Tripo's export default of a fully metallic material with no
// metallic/roughness map.
//
// Why (2026-12-06, bf-maime from AshLane): Tripo GLBs often ship one material with metallicFactor 1.0 and NO
// metallicRoughnessTexture. Without the map nothing scales that 1.0 down, so three.js shades the whole body as bare
// metal: no diffuse colour, only environment reflections (a dark chrome figure). A material that HAS the map is left
// alone (the map's blue channel is the real metalness, as on the other Brutal Fist models). Only metallicFactor
// changes; geometry, skin, textures and every other material value stay byte-for-byte as they were.
//
// usage: node tools/models/fix_tripo_metallic.mjs IN.glb OUT.glb [--metal 0] [--dry]
//   (needs @gltf-transform/core + extensions and meshoptimizer resolvable from this file or via GLTF_TRANSFORM_DIR,
//    like tools/models/realign_mesh_to_skeleton.mjs)
import { createRequire } from 'module';
const base = process.env.GLTF_TRANSFORM_DIR ? process.env.GLTF_TRANSFORM_DIR.replace(/\/?$/, '/node_modules/') : import.meta.url;
const req = createRequire(base);
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');

const args = process.argv.slice(2);
const [inp, out] = args.filter((a) => !a.startsWith('--') && !/^\d/.test(a));
const metal = args.includes('--metal') ? +args[args.indexOf('--metal') + 1] : 0;
const dry = args.includes('--dry');
if (!inp || (!out && !dry)) { console.error('usage: fix_tripo_metallic.mjs IN.glb OUT.glb [--metal 0] [--dry]'); process.exit(2); }
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
const fixed = [];
for (const m of doc.getRoot().listMaterials()) {
  if (m.getMetallicFactor() >= 0.99 && !m.getMetallicRoughnessTexture()) {
    fixed.push({ material: m.getName(), from: m.getMetallicFactor(), to: metal });
    m.setMetallicFactor(metal);
  }
}
console.log(JSON.stringify({ file: inp, fixed }, null, 1));
if (!dry) { await io.write(out, doc); console.log('wrote', out); }
