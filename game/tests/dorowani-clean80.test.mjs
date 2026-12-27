// Dorowani clean-80 gate: registry + shipped GLB structure.
// Run: node game/tests/dorowani-clean80.test.mjs  (from repo root)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const reg = JSON.parse(readFileSync('game/data/dorowani-clean80-20261226.json', 'utf8'));
assert.equal(reg.gate_after.arm_leg_bleed_gt15, 0);
assert.equal(reg.gate_after.zero_quat_keys_all_clips, 0);
assert.equal(reg.gate_after.unused_verts, 0);
assert.equal(reg.gate_after.stance_mid_frame15.ymin_all_30_frames, 0);
for (const v of Object.values(reg.gate_after.stance_mid_frame15.capsule_clearance_worst_m))
  assert.ok(v > 0, `stance capsule clearance ${v}`);
const glb = readFileSync(reg.base.glb);
assert.equal(glb.readUInt32LE(0), 0x46546c67, 'GLB magic');
const jsonLen = glb.readUInt32LE(12);
const g = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
const anims = Object.fromEntries(g.animations.map(a => [a.name, a.channels.length]));
assert.deepEqual(anims, {
  CMU135_04_boxing_r5_delta_retarget: 21,
  R5_limb_test: 8,
  Stance_T3_Gon_t3_neutral: 15,
});
assert.equal(g.skins[0].joints.length, 73);
assert.ok(g.extensionsUsed.includes('EXT_meshopt_compression'));
console.log('dorowani-clean80 gate PASS', anims);
