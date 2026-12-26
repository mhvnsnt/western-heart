// Rin v19 gate: parts reassemble to manifest sha256; sealed mouth bag +
// black cavity prim + white cheek prim present; bag containment audit
// recorded 0 shell violations. — Muse Cape
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const dir = new URL('../../roster/rin/source/', import.meta.url);
const man = JSON.parse(readFileSync(new URL('rin-mouth-v19-manifest.json', dir)));
const parts = readdirSync(dir).filter(f => f.startsWith('rin-mouth-v19.glb.part')).sort();
assert.equal(parts.length, man.parts, 'part count');
const buf = Buffer.concat(parts.map(p => readFileSync(new URL(p, dir))));
assert.equal(buf.length, man.bytes, 'bytes');
assert.equal(createHash('sha256').update(buf).digest('hex'), man.sha256, 'sha256');
const ln = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
assert.equal(g.meshes[0].primitives.length, 3, 'skin/cavity/white prims');
assert.ok(man.body_prims_skin_cavity_white[1] > 20000, 'whole interior black cavity faces');
assert.ok(g.materials.some(m => m.name === 'rin_white_skin_cheek_v19'), 'white cheek material');
assert.ok(g.meshes.some(m => m.name === 'oral_cavity_bag_sealed_v19'), 'sealed mouth bag');
assert.equal(man.bag_shell_violations, 0, 'bag contained inside head shell');
assert.ok(man.magenta_cavity_pixels.back_low < 200, 'no black back-low neck');
assert.equal(g.skins[0].joints.length, 73, 'joints');
assert.ok(g.animations.some(a => a.name === 'kunimitsu_stance'), 'kunimitsu stance');
console.log('rin-mouth-v19 gate PASS');
