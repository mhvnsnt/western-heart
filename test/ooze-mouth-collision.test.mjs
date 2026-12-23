// Rin mouth SDF: teeth slide, tongue/cavity stick, no clipping. — Muse Cape
import {readFileSync} from 'fs';
import assert from 'assert';
import {MouthSDF, MouthCollider, MOUTH_MATERIALS} from '../game/js/ooze-mouth-collision.js';

const manifest = JSON.parse(readFileSync(new URL('../game/assets/liquid/rin-mouth-sdf.json', import.meta.url)));
const bin = readFileSync(new URL('../game/assets/liquid/rin-mouth-sdf.bin', import.meta.url));
const sdf = new MouthSDF(manifest, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));

// Material sanity: enamel must slide easier than tongue sticks.
assert(MOUTH_MATERIALS[0].tauY < MOUTH_MATERIALS[1].tauY);
assert(MOUTH_MATERIALS[0].adhesion < MOUTH_MATERIALS[1].adhesion);
// Tongue top is a tongue-material surface; cavity centre is free space.
assert.equal(MOUTH_MATERIALS[sdf.materialAt(0, 0.60, 0.06)].name, 'tongue');
assert(sdf.sample(0, 0.64, 0.02) > 0, 'mouth cavity free');
// Fast particle fired at teeth front must CCD-stop, never tunnel/clip.
const col = new MouthCollider(sdf);
const p = new Float32Array([0, 0.63, 0.30]), v = new Float32Array([0, 0, -3]);
let prev = [...p];
for (let i = 0; i < 240; i++) {
  prev = [...p]; p[2] += v[2] / 240;
  col.collide(p, 0, v, 0, prev, {dt: 1 / 240, radius: 0.005});
  assert(sdf.sample(...p) >= -0.001, `clipped teeth at step ${i}: ${sdf.sample(...p)}`);
}
assert(col.contacts.teeth > 0 && col.ccdHits > 0, 'teeth contact sensed');
// Particle dropped on tongue sticks (yield) instead of sliding off.
const col2 = new MouthCollider(sdf);
const p2 = new Float32Array([0, 0.645, 0.085]), v2 = new Float32Array([0, 0, 0]);
for (let i = 0; i < 480; i++) {
  const pr = [...p2]; v2[1] -= 9.81 / 240; p2[1] += v2[1] / 240;
  col2.collide(p2, 0, v2, 0, pr, {dt: 1 / 240, radius: 0.005});
}
assert(col2.contacts.tongue + col2.contacts.cavity > 0, 'tongue/cavity contact sensed');
assert(p2[1] > 0.56, `ooze fell through tongue: y=${p2[1]}`);
console.log('ooze-mouth-collision PASS', {teeth: col.contacts, tongue: col2.contacts, stuck: col2.stuck});
