#!/usr/bin/env node
/* t7_pack_model_check.mjs (2026-12-14): play every move of a fighter's real T7 move pack ON THE FIGHTER'S OWN MODEL,
   through the game's own path (tools/anim/clay_render.mjs buildFighter: ingest, facing, bank, T7 stance capture;
   then ensureT7Moves + t7MoveRetarget, exactly what the fight does), and report each clip's lowest weighted bone height,
   lowest head height and highest hips height. test/t7-moves-0x64.test.mjs checks the clips on the T7 mannequin; this
   catches the moves that pass there but sink the fighter's own body through the floor after the retarget.
   Node, no browser.
   Usage: node tools/anim/t7_pack_model_check.mjs --fighter ryusan [--floor -0.15] [--json out.json] [--keys k1|k2]
   Exit 1 when any move's lowest bone is below --floor (metres, default -0.15). */
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const id = opt('--fighter');
if (!id) { console.error('usage: --fighter <id> [--floor -0.15] [--json out.json]'); process.exit(2); }
const floor = +opt('--floor', '-0.15');
const { buildFighter } = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const THREE = await import('three');
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const quiet = (fn) => async (...a) => { const l = console.log, w = console.warn; console.log = console.warn = () => {};
  try { return await fn(...a); } finally { console.log = l; console.warn = w; } };

const def = T.T7_MOVES[id];
if (!def) { console.error(`${id}: not in T7_MOVES`); process.exit(2); }
const pack = JSON.parse(readFileSync(join(ROOT, 'game', def.dir, def.pack || 'moves.pack.json'), 'utf8'));
const fx = await buildFighter(id);
await quiet(async () => T.ensureT7Moves(id, THREE))();
const { inst, bank, key } = fx;
// Only bones that move the mesh count: a skinned bone with real weight (> 0.05 on some vertex). Control bones such
// as a Rigify 'root' at the floor or IK targets carry no weight and are not body parts, so they never fail a move.
const weighted = new Set();
inst.model.traverse((o) => {
  if (!o.isSkinnedMesh || !o.geometry.attributes.skinIndex) return;
  const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
  for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0.05) weighted.add(o.skeleton.bones[si.getComponent(i, k)]);
});
const bones = [];
inst.model.traverse((o) => { if (o.isBone && (!weighted.size || weighted.has(o))) bones.push(o); });
const head = inst.bones && inst.bones.Head, hips = inst.bones && inst.bones.Hips;
const only = opt('--keys') ? new Set(opt('--keys').split('|')) : null;
const rows = [];
const v = new THREE.Vector3();
for (const mk of Object.keys(pack.moves)) {
  if (only && !only.has(mk)) continue;
  const clips = await quiet(async () => T.t7MoveRetarget(id, bank, mk, inst.model, THREE, key))();
  const clip = clips && clips['t7:' + mk];
  if (!clip) { rows.push({ key: mk, clip: pack.moves[mk].clip, error: 'no retargeted clip' }); continue; }
  inst.mixer.stopAllAction();
  const a = inst.mixer.clipAction(clip); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play();
  let low = Infinity, headLow = Infinity, hipsHigh = -Infinity;
  const n = Math.max(2, Math.ceil(clip.duration * 30));
  for (let f = 0; f <= n; f++) {
    inst.mixer.update(f === 0 ? 0 : clip.duration / n);
    fx.root.updateMatrixWorld(true);
    for (const b of bones) { b.getWorldPosition(v); if (v.y < low) low = v.y; }
    if (head) { head.getWorldPosition(v); headLow = Math.min(headLow, v.y); }
    if (hips) { hips.getWorldPosition(v); hipsHigh = Math.max(hipsHigh, v.y); }
  }
  a.stop(); inst.mixer.uncacheAction(clip);
  rows.push({ key: mk, clip: pack.moves[mk].clip, low: +low.toFixed(3), headLow: +headLow.toFixed(3), hipsHigh: +hipsHigh.toFixed(3),
    ok: low >= floor });
}
const bad = rows.filter((r) => r.error || !r.ok);
for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.key.padEnd(34)} ${String(r.clip).padEnd(22)} ` +
  (r.error ? r.error : `lowest bone ${r.low} m, head min ${r.headLow} m, hips max ${r.hipsHigh} m`));
console.log(`\n${id}: ${rows.length - bad.length}/${rows.length} moves keep the body above ${floor} m on its own model`);
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify({ fighter: id, floor, tool: 'tools/anim/t7_pack_model_check.mjs', rows }, null, 1) + '\n');
process.exit(bad.length ? 1 : 0);
