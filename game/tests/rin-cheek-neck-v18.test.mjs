// Rin v18 gate: parts reassemble to manifest sha256; white cheek prim +
// contained bag present. — Muse Cape
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const dir = new URL('../../roster/rin/source/', import.meta.url);
const man = JSON.parse(readFileSync(new URL('rin-cheek-neck-v18-manifest.json', dir)));
const parts = readdirSync(dir).filter(f => f.startsWith('rin-cheek-neck-v18.glb.part')).sort();
assert.equal(parts.length, man.parts, 'part count');
const buf = Buffer.concat(parts.map(p => readFileSync(new URL(p, dir))));
assert.equal(buf.length, man.bytes, 'bytes');
assert.equal(createHash('sha256').update(buf).digest('hex'), man.sha256, 'sha256');
const ln = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
assert.equal(g.meshes[0].primitives.length, 3, 'skin/cavity/white prims');
assert.ok(g.materials.some(m => m.name === 'rin_white_skin_cheek_v18'), 'white cheek material');
assert.ok(g.meshes.some(m => m.name === 'oral_cavity_bag_contained_v18'), 'contained bag');
assert.equal(g.skins[0].joints.length, 73, 'joints');
console.log('rin-cheek-neck-v18 gate PASS');
