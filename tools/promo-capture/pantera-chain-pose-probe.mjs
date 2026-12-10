// Chain-throw POSE probe (2026-12-04): run ONE chain case (CHAIN_CASE env JSON, same shape as pantera-chain-throws.mjs)
// with real keys, and on every virtual frame dump the world position of every bone of both fighters, the running
// t7throw clips (name, time, weight), the pair motion and the opponent's HP; HUD-off side-camera shot every frame
// (POSE_SHOTS=1). Feeds make_chain_video.py (synced T7-vs-WH side-by-side) and the stills sheet.
// usage: node pantera-chain-pose-probe.mjs <out.json>
import { launch, startFight, frame, key } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; const C = JSON.parse(process.env.CHAIN_CASE);
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'], n: [] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const S = { dist: +(process.env.THROW_CAM_DIST || 3.6), yaw: +(process.env.THROW_CAM_YAW || 0), height: 1.3 };
const { browser, page } = await launch({ width: 960, height: 540 });
// FBIK=0 -> window.__whT7Fbik = false (pre-2026-12-09 path) for before/after runs; rows carry the runtime solve record 'fb'
if (process.env.FBIK === '0') await page.evaluate(() => { window.__whT7Fbik = false; });
await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f._t7ThrowEntryFor && f._t7ChainPress); }, null, { timeout: 60000 });
await page.waitForTimeout(8000);
for (let i = 0; i < 40; i++) await frame(page, S);
await page.evaluate(() => { const g = window.__game; g.p1.root.position.set(-0.75, g.p1.root.position.y, 0); g.p2.root.position.set(0.75, g.p2.root.position.y, 0); });
for (let i = 0; i < 20; i++) await frame(page, S);
const body = () => page.evaluate(() => { const g = window.__game;
  const run = (f) => { const out = []; const m = f.mixer; if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) out.push([a.getClip().name, +a.time.toFixed(4), +a.getEffectiveWeight().toFixed(3)]); return out; };
  const s = (f) => { const bones = {}; f.root.updateWorldMatrix(true, true);
    f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
    return { x: +f.root.position.x.toFixed(4), y: +f.root.position.y.toFixed(4), z: +f.root.position.z.toFixed(4), hp: +f.hp.toFixed(3), state: f.state,
      pairT: +(f._throwPairT || 0).toFixed(4), pair: !!f._throwPair, clips: run(f), bones }; };
  const pr = g.p1._throwPair;
  return { fb: pr && pr.t7Fbik ? pr.t7Fbik : null, p1: s(g.p1), p2: s(g.p2), esc: !!(pr && pr.isEscape), motion: pr && pr.t7 && pr.t7.sit ? pr.t7.sit.motion.name : null }; });
async function pressOne(tok) {
  const m = tok.match(/^(d\/f|d\/b|u\/f|u\/b|f|b|d|u|n)?\+?([1-4](?:\+[1-4])*)?$/i); const d = m[1] ? m[1].toLowerCase() : null;
  const dirs = d ? DIR[d] : [], btns = m[2] ? m[2].split('+').map((x) => BTN[x]) : [];
  for (const k of dirs) await key(page, k, true); if (dirs.length && btns.length && !/^u/.test(d || '')) await frame(page, S);
  for (const k of btns) await key(page, k, true); await frame(page, S);
  for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false); }
const idle = await body();
// opponent posture and string starters, as in pantera-chain-throws.mjs (2026-12-09): oppCrouch, oppAir, startGap
if (C.selfBT) await page.evaluate(() => { const f = window.__game.p1; f.stance = 'BT'; f.stanceT = 0; f._bt = true; });
if (C.oppCrouch) { await page.evaluate(() => window.__game.p2.tryCrouch(true)); for (let k = 0; k < 4; k++) await frame(page, S); }
if (C.oppAir) { await page.evaluate(() => window.__game.p2.tryJump()); for (let k = 0; k < C.oppAir; k++) await frame(page, S); }
{ let first = true; for (const tok of C.start.split(',')) { if (!first) for (let k = 0; k < (C.startGap || 0); k++) await frame(page, S); first = false; await pressOne(tok); } }
const rows = [], path = []; let c = -1, linkIdx = 0, lastMotion = null, n = 0;
const shoot = async (b) => { if (c >= 0 && process.env.POSE_SHOTS) { await page.screenshot({ path: OUT.replace(/\.json$/, `-${n}.png`) }); b.shot = n++; } };
for (let f = 0; f < 1400; f++) {
  if (C.oppCrouch && c < 0) await page.evaluate(() => window.__game.p2.tryCrouch(true));
  await frame(page, S); const b = await body(); b.f = f;
  if (b.motion && !b.esc && b.motion !== lastMotion) { path.push(b.motion); lastMotion = b.motion; b.linkStart = true; if (c < 0) c = f; }
  await shoot(b); rows.push(b);
  const L = C.links[linkIdx];
  if (L && b.motion === path[linkIdx] && path.length === linkIdx + 1 && b.p1.pairT * 60 >= L.at) {
    for (const p of L.presses) { await pressOne(p); const b2 = await body(); b2.f = ++f; await shoot(b2); rows.push(b2);
      for (let k = 0; k < 3; k++) { await frame(page, S); const b3 = await body(); b3.f = ++f; await shoot(b3); rows.push(b3); } }
    linkIdx++; }
  if (c >= 0 && f > c + 20 && !b.p1.pair && !b.p2.pair && b.p1.state === 'idle') break;
}
const hp0 = idle.p2.hp, hpEnd = rows[rows.length - 1].p2.hp;
fs.writeFileSync(OUT, JSON.stringify({ case: C, idle, connect: c, path, total: +(hp0 - hpEnd).toFixed(3), rows }));
console.log('connect', c, 'rows', rows.length, 'shots', n, 'path', path.join('>'), 'total', +(hp0 - hpEnd).toFixed(3));
await browser.close();
