// Strike POSE probe (roster wiring 2026-12-04): fighter <F> vs opponent, presses one input (steps comma-separated), then for
// every virtual frame dumps p1's world bones, the running mixer clips (name, time, weight) and a HUD-off side-camera
// screenshot. make_strike_video.py pairs each frame with the T7 FK of the same pack clip at the same clip time.
// usage: node fighter-strike-probe.mjs <out.json> <fighter> <input> [opponent]
import { launch, startFight, frame, key } from '../lib.mjs';
import fs from 'node:fs';
const [OUT, F, INPUT, OPP = 'zen'] = process.argv.slice(2);
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const S = { dist: 3.6, yaw: 0, height: 1.2 };
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, F, OPP);
await page.waitForTimeout(8000);
for (let i = 0; i < 40; i++) await frame(page, S);
await page.evaluate(() => { const g = window.__game; g.p1.root.position.x = -0.9; g.p2.root.position.x = 0.9; });
for (let i = 0; i < 20; i++) await frame(page, S);
const body = () => page.evaluate(() => { const g = window.__game, f = g.p1; const clips = []; const m = f.mixer;
  if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) clips.push([a.getClip().name, +a.time.toFixed(4), +a.getEffectiveWeight().toFixed(3)]);
  const bones = {}; f.root.updateWorldMatrix(true, true);
  f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
  return { x: +f.root.position.x.toFixed(4), z: +f.root.position.z.toFixed(4), state: f.state, atk: f.attackName || null, hp2: g.p2.hp, clips, bones }; });
const rows = []; const steps = INPUT.split(','); let f = 0;
const rec = async () => { await frame(page, S); const b = await body(); b.f = f; rows.push(b); await page.screenshot({ path: OUT.replace(/\.json$/, `-${f}.png`) }); f++; };
for (let si = 0; si < steps.length; si++) {
  const m = steps[si].match(/^(?:(d\/f|d\/b|u\/f|u\/b|f|b|d|u)\+)?([1-4](?:\+[1-4])*)$/);
  const dirs = m[1] ? DIR[m[1]] : [], btns = m[2].split('+').map((x) => BTN[x]);
  const jump = m[1] && /^(u|u\/f|u\/b)$/.test(m[1]);
  for (const k of dirs) await key(page, k, true); if (dirs.length && !jump) await rec();
  for (const k of btns) await key(page, k, true); await rec();
  for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false);
  const hold = si < steps.length - 1 ? 6 : 0; for (let i = 0; i < hold; i++) await rec();
}
for (let i = 0; i < 70; i++) { await rec(); const b = rows[rows.length - 1]; if (i > 20 && b.state === 'idle' && !b.atk) break; }
fs.writeFileSync(OUT, JSON.stringify({ fighter: F, input: INPUT, rows }));
console.log('rows', rows.length, 't7 clips', [...new Set(rows.flatMap((r) => r.clips.map((c) => c[0])).filter((n) => n.startsWith('t7_')))].join(' '));
await browser.close();
