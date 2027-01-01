// Pantera King T7 CHAIN-THROW proof (2026-12-04, grapples step 3). For each case: press the starter with real keys
// (Pantera vs a passive opponent), wait for the T7 pair, then press each link's buttons with real keys at a chosen
// frame of the motion it cancels; record both fighters' running t7throw clips, every HP drop on the opponent and the
// motion the attacker's pair is on. Cases (CHAIN_CASES env, JSON, else the Arm Breaker set below):
//   { name, start, links: [{ presses: [...], at: <parent frame> }], breakLink: <index>, breakBtn, oppCrouch, oppAir, startGap, selfBT, expect: {...} }
// expect.path: motion names the attacker must reach in order; expect.hits: the T7 damage per event (summed per link)
// expect.total: total damage. HUD-off stills at the middle of each reached link.
// usage: node pantera-chain-throws.mjs <outDir>
import { launch, startFight, frame, key, ensureDir } from './lib.mjs';
import fs from 'node:fs';
const OUT = ensureDir(process.argv[2]);
const DIR = { f: ['KeyD'], b: ['KeyA'], d: ['KeyS'], u: ['KeyW'], 'd/f': ['KeyS', 'KeyD'], 'd/b': ['KeyS', 'KeyA'], 'u/f': ['KeyW', 'KeyD'], 'u/b': ['KeyW', 'KeyA'], n: [] };
const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const T = JSON.parse(fs.readFileSync(new URL('../../game/assets/anim/t7/king/throws/pairs.json', import.meta.url)));
const S = { dist: +(process.env.THROW_CAM_DIST || 3.6), yaw: +(process.env.THROW_CAM_YAW || 0.9), height: 1.3 };
const START = 'f,n,d,D/F+1+4';
const CASES = process.env.CHAIN_CASES ? JSON.parse(process.env.CHAIN_CASES) : [
  { name: 'starter', start: START, links: [], expect: { path: ['Kg_com01_n'], total: 20 } },
  { name: 'triple-arm-breaker', start: START, links: [{ presses: ['1+2', '1+2'], at: 30 }], expect: { path: ['Kg_com01_n', 'Kg_com02_n'], total: 50 } },
  { name: 'head-jammer-struggle', start: START, links: [{ presses: ['1+2', '4', '2+4'], at: 30 }, { presses: ['4', '3', '4', '3+4', '1+2'], at: 60 }], expect: { path: ['Kg_com01_n', 'Kg_com03_n', 'Kg_com04_n'], total: 65 } },
  { name: 'chicken-wing-dragon-sleeper', start: START, links: [{ presses: ['2', '1', '1+2+3'], at: 30 }, { presses: ['2', '1', '3', '1+2+4', '1+2+4'], at: 60 }], expect: { path: ['Kg_com01_n', 'Kg_com05_n', 'Kg_com06_n'], total: 70 } },
  { name: 'chicken-wing-rolling-death-cradle', start: START, links: [{ presses: ['2', '1', '1+2+3'], at: 30 }, { presses: ['1+3', '3+4', '2+4', '1+2', '1+2+3'], at: 60 }], expect: { path: ['Kg_com01_n', 'Kg_com05_n', 'Kg_com07_n', 'Kg_com08_n'], total: 110 } },
  { name: 'wrong-input', start: START, links: [{ presses: ['1+2', '2'], at: 30 }], expect: { path: ['Kg_com01_n'], total: 20 } },
  { name: 'late-input', start: START, links: [{ presses: ['1+2', '1+2'], at: 70 }], expect: { path: ['Kg_com01_n'], total: 20 } },
  { name: 'triple-arm-breaker-escape-1', start: START, links: [{ presses: ['1+2', '1+2'], at: 30 }], breakLink: 1, breakBtn: '1', expect: { path: ['Kg_com01_n', 'Kg_com02_n'], escaped: true, total: 20 } },
  { name: 'triple-arm-breaker-wrong-break-2', start: START, links: [{ presses: ['1+2', '1+2'], at: 30 }], breakLink: 1, breakBtn: '2', expect: { path: ['Kg_com01_n', 'Kg_com02_n'], escaped: false, total: 50 } },
];
const ONLY = (process.env.CHAIN_ONLY || '').split(',').filter(Boolean);
const { browser, page, errors } = await launch({ width: 960, height: 540 });
const logs = []; page.on('console', (m) => { const t = m.text(); if (/WH-THROW|T7 throw|t7throw/i.test(t)) logs.push(t.slice(0, 300)); });
await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio'); console.log('fight started');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f._t7ThrowEntryFor && f._t7ChainPress); }, null, { timeout: 60000 });
await page.waitForTimeout(8000); // clip preload
const snap = () => page.evaluate(() => { const g = window.__game; const run = (f) => { const out = []; const m = f.mixer;
    if (m && m._actions) for (const a of m._actions) if (a.isRunning() && a.getEffectiveWeight() > 0.05) out.push(a.getClip().name);
    return out; };
  const pr = g.p1._throwPair;
  const s = (f) => ({ hp: +f.hp.toFixed(3), state: f.state, clips: run(f).filter((c) => /t7throw/.test(c)), pairT: f._throwPairT || 0, pair: !!f._throwPair });
  return { p1: s(g.p1), p2: s(g.p2), motion: pr && pr.t7 && pr.t7.sit ? pr.t7.sit.motion.name : null, esc: !!(pr && pr.isEscape),
    presses: pr && pr.t7Presses ? pr.t7Presses.map((p) => p.input + '@' + p.f).join(' ') : '', link: pr && pr.t7Link ? pr.t7Link.motion.name : null,
    attempt: pr && pr.t7 && pr.t7.attempt ? pr.t7.attempt.name : null }; });
const reset = async () => { await page.evaluate(() => { const g = window.__game, a = g.p1, b = g.p2;
    for (const f of [a, b]) { f.hp = f.maxHp; f.vx = 0; f.vz = 0; f._bt = false; f.stance = null; f._throwPair = null; f.lockVictim = null; f.lockPartner = null; }
    a.root.position.set(-0.75, a.root.position.y, 0); b.root.position.set(0.75, b.root.position.y, 0);
    if (a.tekken) { a.tekken.lastMove = null; a.tekken.lastMoveT = 0; a.tekken._strPath = null; } });
  for (let i = 0; i < 120; i++) { const r = await frame(page, S); if (i >= 8 && r.p1.state === 'idle' && r.p2.state === 'idle' && !r.p1.atk) break; }
  await page.evaluate(() => { const g = window.__game, a = g.p1, b = g.p2; a.root.position.x = -0.75; b.root.position.x = 0.75; a.root.position.z = b.root.position.z = 0; b.hp = b.maxHp; a.hp = a.maxHp; });
  for (let i = 0; i < 3; i++) await frame(page, S); };
async function pressOne(tok) {
  const m = tok.match(/^(d\/f|d\/b|u\/f|u\/b|f|b|d|u|n)?\+?([1-4](?:\+[1-4])*)?$/i);
  const d = m[1] ? m[1].toLowerCase() : null;
  const dirs = d ? DIR[d] : [], btns = m[2] ? m[2].split('+').map((x) => BTN[x]) : [];
  for (const k of dirs) await key(page, k, true);
  if (dirs.length && btns.length && !/^u/.test(d || '')) await frame(page, S);
  for (const k of btns) await key(page, k, true);
  await frame(page, S);
  for (const k of btns) await key(page, k, false);
  for (const k of dirs) await key(page, k, false);
}
async function run(c) {
  await reset();
  const rows = [], hits = [], path = [], stills = []; let attempt = null, hp = null, f = 0, linkIdx = 0, broke = null, escaped = false, connectF = -1, lastMotion = null, motionF0 = 0;
  // opponent posture for crouch / air throws (2026-12-09): oppCrouch holds the opponent's crouch (tryCrouch(true)) from
  // before the starter until the pair connects; oppAir makes it jump (tryJump) oppAir harness frames before the starter
  // selfBT (2026-12-09, turnaround): Pantera back-turned before the starter (stance BT, _bt), as the parity harness's BT setup
  if (c.selfBT) await page.evaluate(() => { const f = window.__game.p1; f.stance = 'BT'; f.stanceT = 0; f._bt = true; });
  if (c.oppCrouch) { await page.evaluate(() => window.__game.p2.tryCrouch(true)); for (let k = 0; k < 4; k++) await frame(page, S); }
  if (c.oppAir) { await page.evaluate(() => window.__game.p2.tryJump()); for (let k = 0; k < c.oppAir; k++) await frame(page, S); }
  // startGap (2026-12-09): harness frames between start tokens for a two-press string starter ('3+4,1+4' JGS throws);
  // without it the second chord lands inside input.js's chord window and merges with the first press
  { let first = true; for (const tok of c.start.split(',')) { if (!first) for (let k = 0; k < (c.startGap || 0); k++) await frame(page, S); first = false; await pressOne(tok); } }
  for (f = 0; f < 900; f++) {
    const s = await snap();
    if (hp == null) hp = s.p2.hp;
    if (s.p2.hp < hp - 1e-6) hits.push(+(hp - s.p2.hp).toFixed(3)); hp = s.p2.hp;
    if (s.esc) escaped = true;
    if (s.attempt && !attempt) attempt = s.attempt; // T7 throw attempt the pair was resolved from (expect.attempt)
    if (c.oppCrouch && connectF < 0) await page.evaluate(() => window.__game.p2.tryCrouch(true));
    if (s.motion && !s.esc && s.motion !== lastMotion) { path.push(s.motion); lastMotion = s.motion; motionF0 = f; if (connectF < 0) connectF = f; }
    rows.push({ f, motion: s.motion, esc: s.esc, p1: s.p1.state, p2: s.p2.state, p1c: s.p1.clips, p2c: s.p2.clips, hp: s.p2.hp, pairT: +s.p1.pairT.toFixed(3), presses: s.presses, link: s.link });
    // still in the middle of each link (pair frame ~40 = 20 harness frames in)
    if (s.motion && !s.esc && f === motionF0 + 20) { const png = `${OUT}/${c.name}-${path.length}-${s.motion}.png`; await page.screenshot({ path: png }); stills.push(png); }
    // link presses at the requested parent frame (pairT is seconds of the current motion)
    const L = c.links[linkIdx];
    if (L && s.motion === path[linkIdx] && path.length === linkIdx + 1 && s.p1.pairT * 60 >= L.at) {
      // presses 4 harness frames (8 T7 frames, ~133 ms) apart: closer presses join one chord in input.js
      // (CHORD_WINDOW_MS 50) and in the link matcher's chord merge (4 frames), as they would for a player
      for (const p of L.presses) { await pressOne(p); for (let k = 0; k < 3; k++) await frame(page, S); }
      linkIdx++;
    }
    if (c.breakLink != null && broke == null && path.length === c.breakLink + 1 && s.motion === path[c.breakLink] && f === motionF0 + 1) {
      broke = await page.evaluate((b) => window.__game.p2.tryThrowBreak(b), c.breakBtn);
      if (broke) { const png = `${OUT}/${c.name}-escape.png`; for (let i = 0; i < 8; i++) await frame(page, S); await page.screenshot({ path: png }); stills.push(png); }
    }
    if (f > 20 && connectF >= 0 && !s.p1.pair && !s.p2.pair && s.p1.state === 'idle') break;
    if (f > 90 && connectF < 0 && s.p1.state === 'idle') break;
    await frame(page, S);
  }
  const total = +hits.reduce((a, b) => a + b, 0).toFixed(3);
  const verdict = { path: JSON.stringify(path) === JSON.stringify(c.expect.path), total: Math.abs(total - c.expect.total) < 0.02,
    escaped: c.expect.escaped == null ? null : escaped === c.expect.escaped,
    attempt: c.expect.attempt == null ? null : attempt === c.expect.attempt };
  verdict.pass = verdict.path && verdict.total && verdict.escaped !== false && verdict.attempt !== false;
  const traceFile = `${OUT}/${c.name}.trace.json`; fs.writeFileSync(traceFile, JSON.stringify(rows));
  return { name: c.name, start: c.start, links: c.links, expect: c.expect, attempt, path, hits, total, broke, escaped, stills, traceFile, verdict };
}
const results = [];
for (const c of CASES) {
  if (ONLY.length && !ONLY.includes(c.name)) continue;
  const r = await run(c); results.push(r);
  console.log(c.name, JSON.stringify(r.verdict), 'path', r.path.join('>'), 'total', r.total, 'hits', r.hits.join(','));
  fs.writeFileSync(`${OUT}/chains.json`, JSON.stringify({ results, logs: logs.slice(0, 200), errors }, null, 1));
}
await browser.close();
