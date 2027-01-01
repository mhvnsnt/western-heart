// Pantera T7 throw-pair proof (2026-12-04): for each throw input, press the real keys (Pantera vs Zen, passive AI),
// step 30 fps virtual frames and record both fighters' running clips, states and every HP drop on Zen; then repeat
// with Zen pressing the data's escape button inside the window (must escape: Esc_* pair, no damage) and a wrong
// button (must not escape: full T7 damage). Saves HUD-off stills of both fighters mid-pair.
// usage: node pantera-throws.mjs <outDir> '<input>;<input>...'   (env THROW_SIDE=left|right|back puts Pantera there)
import { launch, startFight, frame, key, ensureDir } from './lib.mjs';
import fs from 'node:fs';
const OUT = ensureDir(process.argv[2]);
const INPUTS = (process.argv[3] || '1+3;2+4').split(';').filter(Boolean);
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'], n: [] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const T = JSON.parse(fs.readFileSync(new URL('../../game/assets/anim/t7/king/throws/pairs.json', import.meta.url)));
const { browser, page, errors } = await launch({ width: 960, height: 540 });
const logs = []; page.on('console', (m) => { const t = m.text(); if (/WH-THROW|T7 throw|t7throw/i.test(t)) logs.push(t.slice(0, 300)); });
console.log('launched'); await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio'); console.log('fight started');
// wait for the throw table + clips to preload
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f._t7ThrowEntryFor); }, null, { timeout: 60000 });
const snap = () => page.evaluate(() => { const g = window.__game; const run = (f) => { const out = []; const m = f.mixer;
    if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) out.push(a.getClip().name);
    return out; };
  const s = (f) => ({ hp: +f.hp.toFixed(2), state: f.state, clips: run(f), pairT: f._throwPairT || 0, pair: !!f._throwPair,
    x: +f.root.position.x.toFixed(2), z: +f.root.position.z.toFixed(2), yaw: +((f.root.rotation && f.root.rotation.y) || 0).toFixed(2) });
  return { p1: s(g.p1), p2: s(g.p2) }; });
const S = { dist: +(process.env.THROW_CAM_DIST || 3.6), yaw: +(process.env.THROW_CAM_YAW || 0.9), height: 1.3 }; // THROW_CAM_YAW=0 -> side-on stills
const reset = async (side) => { await page.evaluate((side) => { const g = window.__game, a = g.p1, b = g.p2;
    for (const f of [a, b]) { f.hp = f.maxHp; f.vx = 0; f.vz = 0; f._bt = false; f.stance = null; f._throwPair = null; f.lockVictim = null; f.lockPartner = null; }
    a.root.position.set(-0.75, a.root.position.y, 0); b.root.position.set(0.75, b.root.position.y, 0);
    if (a.tekken) { a.tekken.lastMove = null; a.tekken.lastMoveT = 0; a.tekken._strPath = null; } }, side);
  for (let i = 0; i < 90; i++) { const r = await frame(page, S); if (i >= 8 && r.p1.state === 'idle' && r.p2.state === 'idle' && !r.p1.atk) break; }
  await page.evaluate((side) => { const g = window.__game, a = g.p1, b = g.p2;
    a.root.position.x = -0.75; b.root.position.x = 0.75; a.root.position.z = b.root.position.z = 0; b.hp = b.maxHp; a.hp = a.maxHp;
    // side tests: turn Zen so Pantera stands on Zen's left / right / back (Zen's facing vector is what the situation reads)
    if (side === 'left' || side === 'right' || side === 'back') { b._harnessSide = side; }
  }, side);
  // THROW_OPP_BT=1 (2026-12-04, b,n,f+1+2: King's motbin gates the attempt on req 99 'Opponent facing Backwards'):
  // the opponent is back-turned when the input is pressed
  if (process.env.THROW_OPP_BT) await page.evaluate(() => { window.__game.p2._bt = true; });
  for (let i = 0; i < 3; i++) await frame(page, S); };
async function press(input) {
  const toks = input.split(',');
  for (let i = 0; i < toks.length; i++) {
    const m = toks[i].match(/^(d\/f|d\/b|u\/f|u\/b|f|b|d|u|n)?\+?([1-4](?:\+[1-4])*)?$/);
    const dirs = m[1] ? DIR[m[1]] : [], btns = m[2] ? m[2].split('+').map((x) => BTN[x]) : [];
    for (const k of dirs) await key(page, k, true);
    if (dirs.length && btns.length && !/^u/.test(m[1] || '')) await frame(page, S);
    for (const k of btns) await key(page, k, true);
    await frame(page, S);
    for (const k of btns) await key(page, k, false);
    for (const k of dirs) await key(page, k, false);
  }
}
async function run(input, mode, btn) {
  await reset();
  const rows = []; const p1c = new Set(), p2c = new Set(); let hp = null; const hits = []; let broke = null, connectF = -1;
  await press(input); console.log('  pressed', input);
  for (let f = 0; f < 420; f++) {
    const r = await frame(page, S); const s = await snap();
    if (hp == null) hp = s.p2.hp;
    if (s.p2.hp < hp - 1e-6) hits.push(+(hp - s.p2.hp).toFixed(2)); hp = s.p2.hp;
    s.p1.clips.forEach((c) => p1c.add(c)); s.p2.clips.forEach((c) => p2c.add(c));
    if (connectF < 0 && s.p2.pair) connectF = f;
    if (mode !== 'land' && connectF >= 0 && f === connectF + 3 && broke == null) broke = await page.evaluate((b) => window.__game.p2.tryThrowBreak(b), btn);
    rows.push({ f, p1: s.p1.state, p2: s.p2.state, p1c: s.p1.clips.filter((c) => /t7throw/.test(c)), p2c: s.p2.clips.filter((c) => /t7throw/.test(c)), hp: s.p2.hp, pairT: +s.p2.pairT.toFixed(3) });
    if (connectF >= 0 && (mode === 'land' ? (f === connectF + 12 || f === connectF + 30) : f === connectF + 14)) {
      const png = `${OUT}/${input.replace(/[^a-z0-9+]/gi, '_')}-${mode}${btn ? '-' + btn : ''}-${f - connectF}.png`; await page.screenshot({ path: png }); rows[rows.length - 1].still = png;
    }
    if (f > 20 && connectF >= 0 && !s.p1.pair && !s.p2.pair && s.p1.state === 'idle' && (s.p2.state === 'idle' || s.p2.state === 'down')) break;
    if (f > 60 && connectF < 0 && s.p1.state === 'idle') break;
  }
  const t7 = (set) => [...set].filter((c) => /t7throw/.test(c));
  return { input, mode, btn: btn || null, connectFrame: connectF, broke, hits, total: +hits.reduce((a, b) => a + b, 0).toFixed(2), p1: t7(p1c), p2: t7(p2c), trace: rows };
}
const results = [];
for (const input of INPUTS) {
  const e = (T.inputs[input] || []).find((x) => !(x.requires || []).length) || (T.inputs[input] || [])[0];
  const SIT = process.env.THROW_SIT || 'front'; // the situation the data expects for this setup (THROW_OPP_BT: see README)
  const fr = e && e.situations[SIT];
  const good = fr && fr.escapes.length ? fr.escapes[0].button : null;
  const wrong = ['1', '2', '1+2'].find((b) => !(fr ? fr.escapes.map((x) => x.button) : []).includes(b));
  const exp = fr ? { attempt: e.attempt.key, motion: fr.motion.key, receiver: fr.receiver.key, damage: fr.damage.total,
    escapes: fr.escapes.map((x) => ({ button: x.button, escaper: x.escaper.key, thrower: x.thrower.key })) } : null;
  console.log('run', input); const land = await run(input, 'land'); console.log('land', JSON.stringify({c: land.connectFrame, t: land.total, p1: land.p1, p2: land.p2}));
  const out = { input, expect: exp, land };
  // every distinct escape button in the data gets its own break run (1+3 / 2+4: the motbin accepts 1 or 2)
  const goods = fr ? [...new Set(fr.escapes.map((x) => x.button).filter(Boolean))] : [];
  if (process.env.THROW_SKIP_BREAKS) goods.length = 0;
  out.goodBreaks = [];
  for (const b of goods) out.goodBreaks.push(await run(input, 'break', b));
  if (good) out.goodBreak = out.goodBreaks[0];
  if (wrong && !process.env.THROW_SKIP_BREAKS) out.wrongBreak = await run(input, 'break', wrong);
  // running clip names are 't7throw_<fid>_<key>@rig' (jsonToClip name + retarget suffix)
  const has = (list, key) => list.some((c) => new RegExp('^t7throw_[a-z0-9]+_' + key + '(@|$)').test(c));
  const ok = (r) => r && exp && has(r.p1, exp.attempt) && has(r.p1, exp.motion) && has(r.p2, exp.receiver);
  out.verdict = {
    land_pair: ok(land), land_damage: exp && Math.abs(land.total - exp.damage) < 0.01,
    good_break_escapes: out.goodBreaks.length ? out.goodBreaks.every((g) => { const x = exp.escapes.find((e) => e.button === g.btn);
      return g.broke === true && g.total === 0 && has(g.p2, x.escaper) && has(g.p1, x.thrower); }) : (process.env.THROW_SKIP_BREAKS ? 'skipped (THROW_SKIP_BREAKS)' : goods.length ? null : 'unbreakable in data'),
    good_break_buttons: out.goodBreaks.map((g) => g.btn),
    wrong_break_lands: out.wrongBreak ? (out.wrongBreak.broke === false && Math.abs(out.wrongBreak.total - exp.damage) < 0.01) : null,
  };
  for (const r of [out.land, ...out.goodBreaks, out.wrongBreak]) if (r && r.trace) { r.traceFile = `${OUT}/${input.replace(/[^a-z0-9+]/gi, '_')}-${r.mode}${r.btn ? '-' + r.btn : ''}.trace.json`; fs.writeFileSync(r.traceFile, JSON.stringify(r.trace)); delete r.trace; }
  results.push(out);
  console.log(input, JSON.stringify(out.verdict), 'land', land.total, land.p1.join(' '), '|', land.p2.join(' '));
}
fs.writeFileSync(`${OUT}/throws.json`, JSON.stringify({ results, logs: logs.slice(0, 200), errors }, null, 1));
await browser.close();
