// STEP7 pose probe (2026-12-09, Pantera full-body pose match on strikes / strings / stances): one input from
// parity-tests.json pressed with real keys exactly as pantera-parity.mjs does (Pantera vs passive Zen at +-0.75 m), or a
// stance mode (POSE=idle | crouch | walkf | walkb | bt). Every virtual frame: world position of every Pantera bone, the
// clip that owns the body (name, time, weight), the solver's report (fighter._t7BodyFbikLast: frame, per-joint error to
// the T7 pose at the rig's proportions, foot contacts), Zen's HP, and a HUD-off side shot (POSE_SHOTS=1).
// FBIK=0 runs the same with the solve off (window.__whT7BodyFbik = false) for the before/after.
// usage: MOVE='1,2' node pantera-fbik-pose-probe.mjs out.json   |   POSE=idle node pantera-fbik-pose-probe.mjs out.json
import { launch, startFight, frame, key } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; const MOVE = process.env.MOVE; const POSE = process.env.POSE;
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const S = { dist: +(process.env.CAM_DIST || 3.6), yaw: +(process.env.CAM_YAW || 0), height: 1.3 };
const TESTS = JSON.parse(fs.readFileSync(new URL('./parity-tests.json', import.meta.url)));
const t = MOVE ? TESTS.find((x) => x.input === MOVE) : null;
if (MOVE && !t) { console.error('no parity test', MOVE); process.exit(2); }
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, 'pantera', process.env.OPP || 'zen');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f.tryAttack); }, null, { timeout: 90000 });
await page.waitForTimeout(8000);
await page.evaluate((off) => { if (off) window.__whT7BodyFbik = 'measure'; }, process.env.FBIK === '0');
for (let i = 0; i < 40; i++) await frame(page, S);
const reset = () => page.evaluate(() => { const g = window.__game; g.p1.root.position.x = -0.75; g.p2.root.position.x = 0.75; g.p2.hp = g.p2.maxHp; g.p1.hp = g.p1.maxHp; g.p1.vx = g.p2.vx = 0; g.p1._bt = false; g.p1.stance = null; g.p1.stanceT = 0; });
await reset(); for (let i = 0; i < 30; i++) await frame(page, S); await reset(); for (let i = 0; i < 4; i++) await frame(page, S);
const body = () => page.evaluate(() => { const g = window.__game, f = g.p1, d = g.p2;
  const a = f._t3current; const cur = a ? [a.getClip().name, +a.time.toFixed(4), +(a.getEffectiveWeight ? a.getEffectiveWeight() : 1).toFixed(3)] : null;
  const bones = {}; f.root.updateWorldMatrix(true, true);
  f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
  return { p1: { x: +f.root.position.x.toFixed(4), gy: +f.root.position.y.toFixed(4), state: f.state, attack: f.attackName || null, cur, fbik: f._t7BodyFbikLast || null, bones },
    p2: { hp: +d.hp.toFixed(3), state: d.state } }; });
const rows = []; let n = 0;
const step = async (tag) => { await frame(page, S); const b = await body(); b.f = rows.length; b.tag = tag || null;
  if (process.env.POSE_SHOTS) { await page.screenshot({ path: OUT.replace(/\.json$/, '-' + n + '.png') }); b.shot = n++; }
  rows.push(b); return b; };
const hp0 = (await body()).p2.hp;
if (t) {
  // stance setup exactly as pantera-parity.mjs does it (BT / FC / WS / SS), so stance moves play their own T7 clip
  if (t.setup === 'FC') { await key(page, 'KeyS', true); for (let i = 0; i < 20; i++) await step('setup FC'); }
  else if (t.setup === 'WS') { await key(page, 'KeyS', true); for (let i = 0; i < 20; i++) await step('setup WS'); await key(page, 'KeyS', false); for (let i = 0; i < 2; i++) await step('setup WS'); }
  else if (t.setup === 'SS') { await page.evaluate(() => window.__game.p1.trySidestep(-1)); for (let i = 0; i < 12; i++) await step('setup SS'); }
  else if (t.setup === 'BT') { await page.evaluate(() => { const f = window.__game.p1; f.stance = 'BT'; f.stanceT = 0; f._bt = true; }); }
  for (let si = 0; si < t.steps.length; si++) {
    const m = t.steps[si].match(/^(?:(d\/f|d\/b|u\/f|u\/b|f|b|d|u)\+)?([1-4](?:\+[1-4])*)$/);
    const dirs = m[1] ? DIR[m[1]] : [], btns = m[2].split('+').map((x) => BTN[x]);
    const jumpDir = m[1] && /^(u|u\/f|u\/b)$/.test(m[1]);
    for (const k of dirs) await key(page, k, true);
    if (dirs.length && !jumpDir) await step('dir');
    for (const k of btns) await key(page, k, true);
    await step('press ' + t.steps[si]);
    for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false);
    const hold = si < t.steps.length - 1 ? 4 : 48;
    for (let i = 0; i < hold; i++) await step();
  }
} else {
  const mode = POSE || 'idle';
  if (mode === 'bt') await page.evaluate(() => { const f = window.__game.p1; f.stance = 'BT'; f.stanceT = 0; f._bt = true; });
  const hold = { crouch: ['KeyS'], walkf: ['KeyD'], walkb: ['KeyA'] }[mode] || [];
  for (const k of hold) await key(page, k, true);
  for (let i = 0; i < +(process.env.FRAMES || 60); i++) await step();
  for (const k of hold) await key(page, k, false);
  for (let i = 0; i < 10; i++) await step();
}
const total = +(hp0 - rows[rows.length - 1].p2.hp).toFixed(3);
const solved = rows.filter((r) => r.p1.fbik);
const worst = solved.reduce((m, r) => Math.max(m, r.p1.fbik.w >= 0.999 ? r.p1.fbik.max : 0), 0);
fs.writeFileSync(OUT, JSON.stringify({ input: MOVE || POSE, fbik: process.env.FBIK !== '0', total, rows }));
console.log(MOVE || POSE, 'fbik', process.env.FBIK !== '0', 'rows', rows.length, 'solved', solved.length, 'worst(full-weight)', worst.toFixed(4), 'damage', total, 'clips', [...new Set(rows.map((r) => r.p1.cur && r.p1.cur[0].split('@')[0]))].join(' '));
await browser.close();
