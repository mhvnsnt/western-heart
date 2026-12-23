// Rin v20 gate: parts reassemble to manifest sha256; interior wall black
// prim present, teeth/exterior untouched counts in manifest. — Muse Cape
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const dir = new URL('../../roster/rin/source/', import.meta.url);
const man = JSON.parse(readFileSync(new URL('rin-mouth-wall-v20-manifest.json', dir)));
const parts = readdirSync(dir).filter(f => f.startsWith('rin-mouth-wall-v20.glb.part')).sort();
assert.equal(parts.length, man.parts, 'part count');
const buf = Buffer.concat(parts.map(p => readFileSync(new URL(p, dir))));
assert.equal(buf.length, man.bytes, 'bytes');
assert.equal(createHash('sha256').update(buf).digest('hex'), man.sha256, 'sha256');
const ln = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
assert.equal(g.meshes[0].primitives.length, 3, 'skin/cavity/white prims');
assert.ok(g.extras.mouthWallV20, 'mouthWallV20 extras');
assert.ok(g.meshes.some(m => m.name === 'oral_cavity_bag_contained_v18'), 'contained bag unchanged');
assert.equal(g.skins[0].joints.length, 73, 'joints');
assert.equal(man.exterior_faces_touched, 0, 'exterior untouched');
assert.equal(man.new_geometry, 0, 'no new geometry');
console.log('rin-mouth-wall-v20 gate PASS');
