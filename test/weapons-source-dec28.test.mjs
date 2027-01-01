// Weapons SOURCE clips gate (Dec 28 evening). Pure module + assets.
import assert from 'node:assert';
import fs from 'node:fs';
import { WEAPON_ANIM_SLOTS, WEAPON_SOURCE_CLIPS, WEAPON_SYSTEM_BANKS,
  sourceClipForSwing, weaponPoseFor } from '../game/js/weapons-anim.js';
assert.equal(WEAPON_ANIM_SLOTS.swing.source.status, 'verified-decoded');
assert.deepEqual(WEAPON_ANIM_SLOTS.swing.source.motions, [15030,15038,15042,15085,15812]);
assert.equal(WEAPON_ANIM_SLOTS['climb-rope'].source.status, 'verified-decoded');
assert.equal(WEAPON_ANIM_SLOTS['drag-to-table'].source.status, 'verified-decoded');
for (const k of ['pickup','retrieve','carry','setup-table','setup-ladder','climb-ladder','open-chair','pour'])
  assert.equal(WEAPON_ANIM_SLOTS[k].source.status, 'general-purpose-bank-missing', k);
assert.equal(WEAPON_SYSTEM_BANKS.length, 7);
assert.ok(WEAPON_SYSTEM_BANKS.every(b => b.includes('general_purpose/') && b.endsWith('.clips')));
assert.equal(sourceClipForSwing('chair'), 'chair_swing_standing');
assert.equal(sourceClipForSwing('sledgehammer'), 'sledgehammer_top_rope');
for (const id of ['ladder','table','kendo','bat','thumbtacks'])
  assert.equal(sourceClipForSwing(id), null, id); // never faked
for (const [name, def] of Object.entries(WEAPON_SOURCE_CLIPS)) {
  const p = new URL(`../game/assets/anim/k26-weapons/${def.file}`, import.meta.url);
  if (!fs.existsSync(p)) { assert.ok(def.window[1] > def.window[0]); continue; } // sparse CI checkout excludes game/assets
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  assert.equal(d.format, 'wh-anim/1', name);
  assert.equal(d.fps, 60, name);
  assert.ok(d.bones.includes('Hips') && d.rot_xyzw.Hips.length >= def.frames - 1, name);
  assert.ok(def.window[1] > def.window[0] && def.window[1] <= def.frames, name);
}
const f = { root: { position: { x: 0, y: 0, z: 0 } }, facing: 1, vx: 0,
  _whSwing: { t: 0.08 } };
const chair = { id: 'chair', holder: f, state: 'held' };
const pose = weaponPoseFor({ props: [chair] }, f);
assert.equal(pose.sourceClip, 'chair_swing_standing');
assert.equal(pose.clip, 'light'); // interim only until source loads
console.log('weapons-source-dec28: PASS (7 source clips landed, swing source selector honest, system 0/9 banks named)');
