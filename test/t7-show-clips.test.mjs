// Pantera STEP6 (2026-12-09): his real King T7 round intros (kg_s00..kg_s04) and win poses (kg_w00 / kg_w01) are
// baked SHOW clips of the t7_king bank, never FIGHT actions; they become INTRO_OUTRO actions only through the
// crossover.json show_to_fight slots intro_t7 / win_t7. Run: node --test test/t7-show-clips.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const G = await import(join(root, 'game', 'js', 'anim-gate.js'));
const T3 = await import(join(root, 'game', 'js', 't3anims.js'));
const xo = JSON.parse(readFileSync(join(root, 'game', 'data', 'crossover.json'), 'utf8'));
const BANK = join(root, 'game', 'assets', 'anim', 't3', 't7_king');
// T7 anim name -> kinrotsm clip and frame count (King T7 motbin / kinrotsm.arc, read by the graph bake)
const SRC = { kg_s00: [1131, 150], kg_s01: [1132, 171], kg_s02: [1133, 191], kg_s03: [1134, 369], kg_s04: [1135, 171], kg_w00: [1136, 150], kg_w01: [1137, 204] };
const THREE = { LoopPingPong: 2, LoopRepeat: 1, LoopOnce: 0 };
const fakeMixer = () => ({ clipAction: (clip) => ({ clip, getClip: () => clip, setLoop(l, r) { this.loop = l; this.reps = r; }, setEffectiveWeight() {} }) });

test('t7_king lists five intros and two win poses, each file a real T7 show clip', () => {
  const d = T3.T7_SHOW_CLIPS.t7_king;
  assert.deepEqual(d.intro.map((f) => f.replace(/^show_|\.json$/g, '')), ['kg_s00', 'kg_s01', 'kg_s02', 'kg_s03', 'kg_s04']);
  assert.deepEqual(d.win.map((f) => f.replace(/^show_|\.json$/g, '')), ['kg_w00', 'kg_w01']);
  for (const f of [...d.intro, ...d.win]) {
    const p = join(BANK, f); assert.ok(existsSync(p), f);
    const c = JSON.parse(readFileSync(p, 'utf8')); const anim = f.replace(/^show_|\.json$/g, '');
    assert.equal(c.format, 'wh-anim/1'); assert.equal(c.anim_set, 'SHOW', f + ' is a SHOW clip');
    assert.equal(c.loop, false); assert.equal(c.t7_show_anim, anim);
    assert.equal(c.show_slot, anim.startsWith('kg_s') ? 'intro_t7' : 'win_t7');
    assert.equal(c.t7_source.clip, SRC[anim][0]); assert.ok(String(c.t7_source.anim).startsWith(anim));
    assert.equal(c.root_t.length, SRC[anim][1], f + ' keeps every source frame');
    assert.equal(c.bones.length, 21);
    for (const b of c.bones) assert.equal(c.rot_xyzw[b].length, SRC[anim][1], f + ' ' + b);
  }
  assert.equal(Object.keys(T3.T7_SHOW_CLIPS).join(','), 't7_king', 'only the t7_king bank fetches show clips');
});

test('crossover allows the T7 show slots in INTRO_OUTRO only, never FIGHT', () => {
  G.setCrossover(xo);
  for (const slot of ['intro_t7', 'win_t7']) {
    assert.ok(xo.show_to_fight.clips.includes(slot));
    const clip = G.markShowClip({ name: slot, userData: {} }, slot);
    assert.equal(G.checkClip('show:' + slot, clip, G.CTX.FIGHT).ok, false);
    assert.equal(G.checkClip('show:' + slot, clip, G.CTX.INTRO_OUTRO).ok, true);
  }
  assert.ok(!xo.show_to_fight.allowed_contexts.includes('FIGHT'));
});

test('show clips never become fight actions; createT3ShowActions makes play-once INTRO_OUTRO actions per kind', () => {
  G.setCrossover(xo);
  const warn = console.warn; console.warn = () => {};
  const mk = (kind, i) => { const c = G.markShowClip({ name: 'x', userData: { loop: false } }, kind + '_t7'); c.userData.showKind = kind; return ['show:' + kind + ':' + i, c]; };
  const clips = Object.fromEntries([mk('intro', 0), mk('intro', 1), mk('win', 0), ['stance', { name: 's', userData: { loop: true } }]]);
  const fight = T3.createT3Actions(fakeMixer(), clips, THREE);
  assert.deepEqual(Object.keys(fight), ['stance']);
  const show = T3.createT3ShowActions(fakeMixer(), clips, THREE);
  assert.equal(show.intro.length, 2); assert.equal(show.win.length, 1);
  for (const a of [...show.intro, ...show.win]) { assert.equal(a.loop, THREE.LoopOnce); assert.equal(a.clampWhenFinished, true); }
  // a show clip outside the allowlisted slots is not made an action
  const bad = G.markShowClip({ name: 'y', userData: {} }, 'not_listed'); bad.userData.showKind = 'intro';
  assert.equal(Object.keys(T3.createT3ShowActions(fakeMixer(), { 'show:intro:0': bad }, THREE)).length, 0);
  console.warn = warn;
});
