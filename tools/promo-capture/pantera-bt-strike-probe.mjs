// Back-turned strike POSE probe (2026-12-09, Pantera turnaround): King starts back-turned (stance 'BT', _bt) at
// close range, presses ONE BT input from STRIKE (e.g. 'BT.d+3') with real keys, and on every virtual frame dumps the
// world position of every bone of the attacker, its root position/quaternion, the running clips (name, time, weight),
// the defender's HP / state / airborne, and a HUD-off side-camera shot (POSE_SHOTS=1). Feeds make_strike_video.py
// (synced King T7 FK vs WH side-by-side MP4).
// usage: STRIKE='BT.d+3' node pantera-bt-strike-probe.mjs <out.json>
import { launch, startFight, frame, key } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; const IN = process.env.STRIKE;
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const S = { dist: +(process.env.THROW_CAM_DIST || 3.6), yaw: +(process.env.THROW_CAM_YAW || 0), height: 1.3 };
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f.tryAttack); }, null, { timeout: 60000 });
await page.waitForTimeout(8000);
for (let i = 0; i < 40; i++) await frame(page, S);
await page.evaluate(() => { const g = window.__game; g.p1.root.position.set(-0.6, g.p1.root.position.y, 0); g.p2.root.position.set(0.6, g.p2.root.position.y, 0); });
for (let i = 0; i < 20; i++) await frame(page, S);
const body = () => page.evaluate(() => { const g = window.__game, f = g.p1, d = g.p2;
  const clips = []; const m = f.mixer; if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) clips.push([a.getClip().name, +a.time.toFixed(4), +a.getEffectiveWeight().toFixed(3)]);
  if (f._t3current) { const a = f._t3current; clips.push([a.getClip().name, +a.time.toFixed(4), 1]); } // the T7 clip plays as the t3current action
  const bones = {}; f.root.updateWorldMatrix(true, true);
  f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
  const q = f.root.quaternion;
  return { p1: { x: +f.root.position.x.toFixed(4), y: +f.root.position.y.toFixed(4), z: +f.root.position.z.toFixed(4), q: [q.x, q.y, q.z, q.w].map((v) => +v.toFixed(5)),
      state: f.state, bt: !!f._bt, attack: f.attackName || null, clips, bones },
    p2: { hp: +d.hp.toFixed(3), state: d.state, onGround: d.onGround, y: +d.root.position.y.toFixed(4) } }; });
const tok = IN.replace(/^BT\./, ''); const mm = tok.match(/^(d\/f|d\/b|u\/f|u\/b|f|b|d|u)?\+?([1-4](?:\+[1-4])*)$/);
const dirs = mm[1] ? DIR[mm[1]] : [], btns = mm[2].split('+').map((x) => BTN[x]);
await page.evaluate(() => { const f = window.__game.p1; f.stance = 'BT'; f.stanceT = 0; f._bt = true; });
await frame(page, S);
const idle = await body();
for (const k of dirs) await key(page, k, true); if (dirs.length) await frame(page, S);
for (const k of btns) await key(page, k, true); await frame(page, S);
for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false);
const rows = []; let n = 0, started = false;
for (let f = 0; f < 150; f++) {
  await frame(page, S); const b = await body(); b.f = f;
  if (process.env.POSE_SHOTS) { await page.screenshot({ path: OUT.replace(/\.json$/, '-' + n + '.png') }); b.shot = n++; }
  rows.push(b); if (b.p1.state === 'attack') started = true;
  if (started && f > 12 && b.p1.state !== 'attack' && b.p2.state !== 'hitstun' && b.p2.state !== 'knockdown' && b.p2.onGround) break;
}
const total = +(idle.p2.hp - rows[rows.length - 1].p2.hp).toFixed(3);
const react = [...new Set(rows.map((r) => r.p2.state))];
fs.writeFileSync(OUT, JSON.stringify({ input: IN, idle, total, defender_states: react, rows }));
console.log(IN, 'rows', rows.length, 'shots', n, 'damage', total, 'defender', react.join('>'), 'airborne', rows.some((r) => !r.p2.onGround));
await browser.close();
