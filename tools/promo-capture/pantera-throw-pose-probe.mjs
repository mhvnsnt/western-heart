// Throw POSE probe (2026-12-04): for one T7 throw, every virtual frame of the pair, dump the world position of EVERY
// bone of both fighters (thrower Pantera, receiver = THROW_OPP), each fighter's root, facing and the pair clock
// (pairT, seconds of the T7 pair; T7 frame = pairT*60), plus the running t7throw clips -> compare per joint with the
// King T7 FK of the same frames (throw-pose-fix/compare.py). usage: node pantera-throw-pose-probe.mjs <out.json> <input>
import { launch, startFight, frame, key } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2], INPUT = process.argv[3] || '1+3';
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'], n: [] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const S = { dist: +(process.env.THROW_CAM_DIST || 3.6), yaw: +(process.env.THROW_CAM_YAW || 0), height: 1.3 };
const { browser, page } = await launch({ width: 960, height: 540 });
// FBIK=0 -> the pre-2026-12-09 path (window.__whT7Fbik = false: #1881 lift warp + hand IK only) for before/after runs
if (process.env.FBIK === '0') await page.evaluate(() => { window.__whT7Fbik = false; });
await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio');
await page.waitForFunction(() => !!(window.__game.p1 && window.__game.p1._t7ThrowEntryFor), null, { timeout: 60000 });
await page.waitForTimeout(6000);
for (let i = 0; i < 40; i++) await frame(page, S);
await page.evaluate(() => { const g = window.__game; g.p1.root.position.set(-0.75, g.p1.root.position.y, 0); g.p2.root.position.set(0.75, g.p2.root.position.y, 0); });
// THROW_OPP_BT=1: opponent back-turned when the input is pressed (b,n,f+1+2: King's motbin req 99), same as pantera-throws.mjs
if (process.env.THROW_OPP_BT) await page.evaluate(() => { window.__game.p2._bt = true; });
for (let i = 0; i < 20; i++) await frame(page, S);
const body = () => page.evaluate(() => { const g = window.__game;
  const run = (f) => { const out = []; const m = f.mixer; if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) out.push([a.getClip().name, +a.time.toFixed(4), +a.getEffectiveWeight().toFixed(3)]); return out; };
  const s = (f) => { const bones = {}; f.root.updateWorldMatrix(true, true);
    f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
    return { x: +f.root.position.x.toFixed(4), y: +f.root.position.y.toFixed(4), z: +f.root.position.z.toFixed(4), facing: f.facing, faceYaw: +(f._faceYaw || 0).toFixed(4),
      rootYaw: +((f.root.rotation && f.root.rotation.y) || 0).toFixed(4), state: f.state, pairT: +(f._throwPairT || 0).toFixed(4), clips: run(f), bones }; };
  const pr = g.p1._throwPair;
  const warp = pr ? { liftDy: pr.t7LiftDy == null ? null : +pr.t7LiftDy.toFixed(4), handIk: pr.t7HandIk || null, kT: pr.t7KT || null, kR: pr.t7KR || null } : null;
  return { warp, fb: pr && pr.t7Fbik ? pr.t7Fbik : null, p1: s(g.p1), p2: s(g.p2), motion: pr && pr.t7 && pr.t7.sit ? pr.t7.sit.motion.key : null, receiver: pr && pr.t7 && pr.t7.sit ? pr.t7.sit.receiver.key : null }; });
const idle = await body();
// right before the press: both back at +-0.75 m and still (the opponent can drift while idle frames run), and the
// opponent back-turned for THROW_OPP_BT (it is cleared by a walk/turn; the first b,n,f+1+2 run fired the 1+2 strike)
await page.evaluate((bt) => { const g = window.__game; for (const f of [g.p1, g.p2]) { f.vx = 0; f.vz = 0; }
  g.p1.root.position.set(-0.75, g.p1.root.position.y, 0); g.p2.root.position.set(0.75, g.p2.root.position.y, 0); if (bt) g.p2._bt = true; }, !!process.env.THROW_OPP_BT);
for (const t of INPUT.split(',')) { const m = t.match(/^(d\/f|d\/b|u\/f|u\/b|f|b|d|u|n)?\+?([1-4](?:\+[1-4])*)?$/);
  const dirs = m[1] ? DIR[m[1]] : [], btns = m[2] ? m[2].split('+').map((x) => BTN[x]) : [];
  for (const k of dirs) await key(page, k, true); if (dirs.length && btns.length) await frame(page, S);
  for (const k of btns) await key(page, k, true); await frame(page, S);
  for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false); }
const rows = []; let c = -1;
for (let f = 0; f < 260; f++) { await frame(page, S); const b = await body(); b.f = f; rows.push(b);
  if (c < 0 && (b.p2.state === 'thrown' || b.p2.state === 'thrownExec')) c = f; // back throws go straight to thrownExec
  if (c >= 0 && process.env.POSE_SHOTS && (f - c) % (+process.env.POSE_SHOT_EVERY || 4) === 0) await page.screenshot({ path: OUT.replace(/\.json$/, `-${f - c}.png`) });
  if (c >= 0 && f > c + 10 && !b.motion && b.p1.state !== 'throwExec') break; }
fs.writeFileSync(OUT, JSON.stringify({ input: INPUT, idle, connect: c, rows }));
console.log('connect', c, 'rows', rows.length, 'p1 bones', Object.keys(idle.p1.bones).length, 'p2 bones', Object.keys(idle.p2.bones).length);
await browser.close();
