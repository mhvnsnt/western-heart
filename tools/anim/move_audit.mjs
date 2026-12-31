#!/usr/bin/env node
/* Broad move audit (2026-12-22 owner verdict: Pantera/Purple Rain/
   Negativo looking good — get all their moves/animations working
   perfectly). Runs the 60 Hz dynamic gate over the full generic
   action set, not just stance/walk/light.
   Usage: node tools/anim/move_audit.mjs --fighters pantera,purplerain,negativo [--json out.json] */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.self = globalThis;
const CR = await import(join(ROOT, 'tools/anim/clay_render.mjs'));
const GATE = await import(join(ROOT, 'tools/anim/roster_dynamic_gate.mjs'));
const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const fighters = (opt('--fighters', 'pantera,purplerain,negativo')).split(',');
const CLIPS = ['stance', 'walkFwd', 'walkBack', 'dash', 'backdash', 'sidestepA', 'sidestepB',
  'crouch', 'crouchHold', 'jumpUp', 'jumpFwd', 'jumpBack', 'block', 'light', 'medium', 'heavy',
  'grab', 'hit', 'launch', 'ko'];
const report = [];
for (const id of fighters) {
  const fx = await CR.buildFighter(id);
  const bound = fx.clips ? Object.keys(fx.clips).filter((k) => !k.startsWith('row:')) : [];
  const r = await GATE.gateFighterDynamic(fx, { id, clips: CLIPS });
  r.boundClips = bound;
  report.push(r);
  console.log(`${id} bank=${fx.bank} bound=${bound.length} missing=${r.missingClips.join(',') || 'none'}`);
  for (const [name, c] of Object.entries(r.clips)) {
    if (c.missing) { console.log(`  ${name}: MISSING`); continue; }
    console.log(`  ${name}: crush ${(c.crushBadFrac * 100).toFixed(1)}%${c.fails.length ? ' FAIL ' + c.fails.join('; ') : ' ok'}`);
  }
  if (r.textureFails.length) console.log(`  texture FAIL ${r.textureFails.join('; ')}`);
}
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
