// Ooze skin-collision tests — SDF sample/normal/contact/adhesion/flow,
// plus baked Rin/Retsu asset sanity when present. — Muse Cape
import {SkinSDF, WGSL_SDF_COLLIDE} from '../game/js/ooze-collision.js';
import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert';

// Synthetic sphere SDF (r=0.3 at origin) in bake format.
function sphereSDF() {
  const voxel = 0.01, dims = [81, 81, 81], origin = [-0.4, -0.4, -0.4], band = 0.06;
  const n = dims[0] * dims[1] * dims[2];
  const dist = new Int8Array(n), joint = new Uint8Array(n);
  let i = 0;
  for (let ix = 0; ix < dims[0]; ix++) for (let iy = 0; iy < dims[1]; iy++)
    for (let iz = 0; iz < dims[2]; iz++, i++) {
      const x = origin[0] + ix * voxel, y = origin[1] + iy * voxel, z = origin[2] + iz * voxel;
      const d = Math.hypot(x, y, z) - 0.3;
      dist[i] = Math.max(-127, Math.min(127, Math.round(d / band * 127)));
      joint[i] = y > 0 ? 4 : 0;
    }
  const buf = new ArrayBuffer(n * 2);
  new Int8Array(buf, 0, n).set(dist); new Uint8Array(buf, n, n).set(joint);
  return new SkinSDF({origin, voxel, dims, band, joints: []}, buf);
}
const sdf = sphereSDF();
assert(Math.abs(sdf.sample(0.3, 0, 0)) < 0.004, 'surface dist ~0');
assert(sdf.sample(0, 0, 0) < -0.05, 'inside negative');
assert(sdf.sample(0.39, 0, 0) > 0.05, 'outside positive');
const nrm = sdf.normal(0.3, 0, 0);
assert(nrm[0] > 0.95, 'normal points out +x');
assert.equal(sdf.jointAt(0, 0.3, 0), 4, 'joint grid');

// Particle fired into skin: projected out, inward velocity killed, no tunnel.
{
  const p = new Float32Array([0.28, 0.05, 0]), v = new Float32Array([-2, -1, 0]);
  const hit = sdf.collide(p, 0, v, 0, {dt: 1 / 240});
  assert.equal(hit, 1);
  assert(Math.hypot(p[0], p[1], p[2]) >= 0.3, 'pushed out of skin');
  const vn = v[0] * nrm[0] + v[1] * 0.16;
  assert(v[0] > -0.5, 'inward velocity removed');
}
// Adhesion band: particle near skin pulled toward it, not pushed away.
{
  const p = new Float32Array([0.33, 0, 0]), v = new Float32Array([0, 0, 0]);
  sdf.collide(p, 0, v, 0, {dt: 1 / 60});
  assert(v[0] < 0, 'adhesion pulls ooze to skin');
}
// Skin flow: contact particle on top of sphere creeps downward tangentially.
{
  const p = new Float32Array([0.12, 0.275, 0]), v = new Float32Array([0, 0, 0]);
  for (let s = 0; s < 240; s++) {
    v[1] -= 9.81 / 240;
    p[0] += v[0] / 240; p[1] += v[1] / 240;
    sdf.collide(p, 0, v, 0, {dt: 1 / 240});
    assert(Math.hypot(p[0], p[1], p[2]) > 0.29, 'never inside skin');
  }
  assert(p[0] > 0.13, 'ooze ran down the topology');
}
assert(WGSL_SDF_COLLIDE.includes('collideSkin'), 'WGSL kernel present');

// Baked fighter assets: whole-topology grid, sane sign split.
for (const f of ['rin', 'retsu']) {
  const jp = new URL(`../game/assets/liquid/${f}-skin-sdf.json`, import.meta.url);
  if (!existsSync(jp)) continue;
  const m = JSON.parse(readFileSync(jp));
  const bin = readFileSync(new URL(`../game/assets/liquid/${f}-skin-sdf.bin`, import.meta.url));
  const vox = m.dims[0] * m.dims[1] * m.dims[2];
  assert.equal(bin.length, vox * 2, `${f} bin size`);
  assert(m.sourceVerts > 2_000_000, `${f} whole topology verts`);
  assert(m.insideVoxels > vox * 0.02 && m.insideVoxels < vox * 0.6, `${f} sign split`);
  const s = new SkinSDF(m, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length));
  // Center of torso height, front surface: scan z for skin crossing.
  let crossed = false;
  for (let z = m.origin[2]; z < m.origin[2] + m.dims[2] * m.voxel; z += m.voxel)
    if (s.sample(0, 0, z) < 0) crossed = true;
  assert(crossed, `${f} torso interior found on center line`);
  console.log(f, 'dims', m.dims, 'verts', m.sourceVerts, 'inside', m.insideVoxels);
}
console.log('ooze-collision PASS');
