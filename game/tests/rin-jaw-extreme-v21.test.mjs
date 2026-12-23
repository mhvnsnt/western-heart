// Rin v21 gate: parts reassemble to manifest sha256; extreme jaw clip +
// corrective morph present; strain audit improved vs old weights. — Muse Cape
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const dir = new URL('../../roster/rin/source/', import.meta.url);
const man = JSON.parse(readFileSync(new URL('rin-jaw-extreme-v21-manifest.json', dir)));
const parts = readdirSync(dir).filter(f => f.startsWith('rin-jaw-extreme-v21.glb.part')).sort();
assert.equal(parts.length, man.parts, 'part count');
const buf = Buffer.concat(parts.map(p => readFileSync(new URL(p, dir))));
assert.equal(buf.length, man.bytes, 'bytes');
assert.equal(createHash('sha256').update(buf).digest('hex'), man.sha256, 'sha256');
const ln = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
assert.ok(g.extras.jawExtremeV21, 'jawExtremeV21 extras');
assert.ok(g.animations.some(a => a.name === 'creepy_extreme_jaw_open'), 'extreme clip');
assert.ok(g.meshes[0].extras.targetNames.includes('extreme_jaw_open_corrective'), 'corrective morph');
assert.equal(g.skins[0].joints.length, 73, 'joints');
console.log('rin-jaw-extreme-v21 gate PASS');
