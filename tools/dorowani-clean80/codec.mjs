// Own codec wrapper: mode decode|encode, in out
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dequantize, quantize, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const [mode, inp, out] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder});
const doc = await io.read(inp);
if (mode === 'decode') {
  await doc.transform(dequantize());
  for (const ext of doc.getRoot().listExtensionsUsed()) ext.dispose();
} else if (mode === 'encode') {
  await doc.transform(prune(), quantize({quantizePosition:14, quantizeNormal:10, quantizeTexcoord:12, quantizeColor:8, quantizeGeneric:12, quantizeWeight:8}));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({method: EXTMeshoptCompression.EncoderMethod.QUANTIZE});
} else throw new Error(mode);
await io.write(out, doc);
console.log(mode, inp, '->', out);
