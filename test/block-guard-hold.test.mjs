// Block guard: rise once, then HOLD the full guard (2026-12-14). Node, no browser.
// Run: node --test test/block-guard-hold.test.mjs
// Every bank's block clip (T3 slot 0xa85, the T7 C8 banks' block) is a one-way stand-to-guard rise,
// not a loop: its last frame is 42-88 deg away from its first on an arm, against a largest per-frame
// step of 3.6-13.5 deg. Looped (LoopRepeat, the old T3_CLIP_DEFS.block) the guard snapped from full
// guard back to standing every cycle, 0.25-1 s, on every fighter. Now it plays once and is held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));

const deg = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180 / Math.PI;

test('every bank block clip is a one-way rise (seam far above its own per-frame motion), so it must not loop', () => {
  const dir = join(ROOT, 'game/assets/anim/t3');
  let n = 0;
  for (const bank of readdirSync(dir)) {
    const p = join(dir, bank, 't3_block.json');
    if (!existsSync(p)) continue;
    const rot = JSON.parse(readFileSync(p, 'utf8')).rot_xyzw;
    const len = Math.min(...Object.values(rot).map(v => v.length));
    let seam = 0, step = 0;
    for (const v of Object.values(rot)) {
      seam = Math.max(seam, deg(v[0], v[len - 1]));
      for (let i = 0; i + 1 < len; i++) step = Math.max(step, deg(v[i], v[i + 1]));
    }
    assert.ok(seam > 3 * step, `${bank}: block seam ${seam.toFixed(1)} deg vs step ${step.toFixed(1)} deg; ` +
      'a block clip that really loops needs T3_CLIP_DEFS.block reviewed');
    n++;
  }
  assert.ok(n >= 30, `scanned ${n} banks`);
});

async function guardRig(bank) {
  const save = console.log; console.log = () => {};
  const clips = await T.loadT3Clips(THREE, bank);
  console.log = save;
  const root = new THREE.Object3D();
  const mixer = new THREE.AnimationMixer(root);
  const w = console.warn; console.warn = () => {};
  const acts = T.createT3Actions(mixer, { block: clips.block, stance: clips.stance }, THREE);
  console.warn = w;
  const f = Object.create(F.Fighter.prototype);
  Object.assign(f, { t3actions: acts, actions: {}, _t3current: null, state: 'idle' });
  return { f, mixer, block: acts.block, dur: clips.block.duration };
}
const run = (mixer, f, secs, opts) => { for (let t = 0; t < secs; t += 1 / 60) { f._playT3('block', opts); mixer.update(1 / 60); } };

test('the block clip loads as a held one-shot (LoopOnce + clamp)', async () => {
  for (const bank of ['jin', 't7_king']) {
    const { block } = await guardRig(bank);
    assert.equal(block.getClip().userData.hold, true, bank);
    assert.equal(block.loop, THREE.LoopOnce, bank);
    assert.equal(block.clampWhenFinished, true, bank);
  }
});

test('held every frame for 3 s, the guard rises once and stays on its last frame (no restart, no snap)', async () => {
  for (const bank of ['jin', 't7_king']) {
    const { f, mixer, block, dur } = await guardRig(bank);
    let restarts = 0, last = 0;
    for (let t = 0; t < 3; t += 1 / 60) {
      f._playT3('block'); mixer.update(1 / 60);
      if (block.time + 1e-6 < last) restarts++;
      last = block.time;
    }
    assert.equal(restarts, 0, `${bank}: guard restarted ${restarts}x in 3 s`);
    assert.ok(Math.abs(block.time - dur) < 1e-6, `${bank}: held at ${block.time} of ${dur}`);
  }
});

test('after a guard reaction the guard resumes on its held pose, not a fresh rise', async () => {
  const { f, mixer, block, dur } = await guardRig('jin');
  f._playT3('stance', { loop: true }); mixer.update(1 / 60); // stands in for the reaction clip
  f._playT3('block', { atEnd: true }); mixer.update(1 / 60);
  assert.ok(Math.abs(block.time - dur) < 1e-6, `resumed at ${block.time} of ${dur}`);
  run(mixer, f, 1);
  assert.ok(Math.abs(block.time - dur) < 1e-6, 'stays held');
});

test('a fresh block entry rises again; repeated attack clips (not hold) still restart when called again', async () => {
  const f = Object.create(F.Fighter.prototype);
  Object.assign(f, { state: 'block', stateT: 0, _guardUp: true });
  f._enter('idle'); f._enter('block');
  assert.equal(f._guardUp, false, 'a new block from idle starts with the rise');
  f._guardUp = true; f._enter('block');
  assert.equal(f._guardUp, true, 're-entering block while blocking keeps the guard up');
  const { mixer } = await guardRig('jin');
  const clip = new THREE.AnimationClip('jab', 0.2, [new THREE.NumberKeyframeTrack('.position[x]', [0, 0.2], [0, 1])]);
  const a = mixer.clipAction(clip); a.setLoop(THREE.LoopOnce, Infinity); a.clampWhenFinished = true;
  const g = Object.create(F.Fighter.prototype);
  Object.assign(g, { t3actions: { jab: a }, actions: {}, _t3current: null });
  g._playT3('jab'); mixer.update(0.5); assert.equal(a.paused, true);
  g._playT3('jab'); assert.equal(a.time, 0, 'a finished non-hold clip restarts on the next call, as before');
});
