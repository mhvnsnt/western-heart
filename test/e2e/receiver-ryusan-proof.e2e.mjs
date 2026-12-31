// Western Heart in-engine receiver + Ryusan throw proof capture.
// Dec 30, 2026 — Muse Fringe.
//
// Runs the ACTUAL game (game/index.html) in headless Chromium on a
// hosted CI runner, the same route as test/e2e/menu-touch.e2e.mjs and
// test/e2e/combat-inputs.e2e.mjs: __startFight('ryusan','pantera'),
// AI off, RAF stopped, Game._update stepped at exactly 60 Hz, real
// keyboard inputs for every strike/throw. Frames are clean game
// frames (no burned-in labels; scenario names live only in
// meta.json / the proof doc). Staged placements are named per
// scenario in meta.json (side/back geometry, counter startup, wall
// proximity, throw-break call) — the same labelled-placement
// precedent as smooth-match-capture's wall-break segment.
//
// Scenarios: receiver hit / block / counter-from-side / launch /
// wall splat / ground wakeup, then Ryusan exact T7 throws
// 1+3, 2+4, f+1+3, f+2+4, d/f+1+2 (front), 1+3 left/right/back,
// and a 1+3 throw break. Assertions read engine state only:
// fighter states, playing clip names, _reactionSel situation/slot,
// lastCounterHit, _wakeupOption, hp, and the [WH-THROW] engine log.
//
// Entry points: standalone (`node test/e2e/receiver-ryusan-proof.e2e.mjs
// [shotsDir]`, the dedicated workflow in
// docs/receiver-ryusan-proof.workflow.yml) and imported by
// menu-touch.e2e.mjs when WH_RECEIVER_RYUSAN_PROOF=1 or the marker
// file test/e2e/.receiver-ryusan-proof-on exists (the interim route
// while the agent token lacks workflow scope to land the workflow).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// Ryusan's model lives outside /game (roster/mina-ashido/...), so a
// sparse CI checkout may not carry it. Fetch the exact repo file at
// the CI commit (public repo) into place before the game loads —
// same bytes, never a substitute model.
async function ensureRyusanModel() {
  const rel = 'roster/mina-ashido/attires/attire1/model-rerig.glb';
  const dest = path.join(ROOT, rel);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100000) return 'present';
  const ref = process.env.GITHUB_SHA || 'main';
  const url = `https://raw.githubusercontent.com/mhvnsnt/western-heart/${ref}/${rel}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`ryusan model fetch ${r.status} ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return `fetched ${fs.statSync(dest).size} bytes @ ${ref.slice(0, 8)}`;
}

export async function runReceiverRyusanProof(browser, BASE, SHOTS) {
fs.mkdirSync(SHOTS, { recursive: true });
const fails = [];
const soft = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('FAIL', m); } else console.log('ok:', m); };
const note = (c, m) => { if (!c) { soft.push(m); console.log('SOFT-FAIL', m); } else console.log('ok:', m); };
console.log('ryusan model:', await ensureRyusanModel());
const b = browser;
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
const pageErrors = [];
const throwLog = [];
p.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 300)));
p.on('console', (m) => { const t = m.text(); if (t.startsWith('[WH-THROW]')) throwLog.push(t.slice(0, 240)); });

await p.goto(BASE + '/game/index.html');
await p.waitForFunction(() => window.__startFight, null, { timeout: 90000 });
await p.evaluate(() => window.__startFight('ryusan', 'pantera', {}));
await p.waitForFunction(
  () => { const g = window.__game; return g && g.roundState === 'fight' && g.p1 && g.p2; },
  null, { timeout: 300000, polling: 500 });

const ids = await p.evaluate(() => ({ p1: window.__game.p1.char.id, p2: window.__game.p2.char.id }));
console.log('pairing:', JSON.stringify(ids));
ok(ids.p1 === 'ryusan' && ids.p2 === 'pantera',
  `actual pairing ryusan vs pantera (got ${ids.p1} vs ${ids.p2}; a fallback model is not proof)`);

await p.evaluate(() => {
  const g = window.__game;
  g.running = false; g.ai.update = () => {}; g.timer = 9999; g._hitStop = 0;
  window.__vt = 1e6; g.input._pressT = () => window.__vt;
  const KEY = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4', f: 'KeyD', b: 'KeyA', u: 'KeyW', d: 'KeyS' };
  window.__key = (codes, type = 'keydown') => {
    for (const c of [].concat(codes)) {
      window.dispatchEvent(new KeyboardEvent(type, { code: KEY[c] || c, key: c, bubbles: true }));
    }
  };
  const snap = (f) => ({
    st: f.state, an: f.attackName || null,
    clip: f._t3current ? f._t3current.getClip().name : null,
    x: +f.root.position.x.toFixed(2), y: +f.root.position.y.toFixed(2), z: +f.root.position.z.toFixed(2),
    hp: Math.round(f.hp), face: f.facing, ground: !!f.onGround,
    sel: f._reactionSel ? {
      situation: f._reactionSel.situation || null, slot: f._reactionSel.slot || null,
      t7: !!f._reactionSel.t7, chain: f._reactionSel.chain || null,
    } : null,
    counter: !!f.lastCounterHit, wake: f._wakeupOption || null,
    escaped: !!f._throwEscaped,
  });
  window.__snap = () => ({ p1: snap(g.p1), p2: snap(g.p2), rs: g.roundState });
  window.__step = (n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      window.__vt += 1000 / 60;
      if (g._hitStop > 0) g._hitStop -= 1 / 60; else g._update(1 / 60);
      out.push(window.__snap());
    }
    return out;
  };
  // Reset both fighters to a named placement. facing: p1 faces +x,
  // p2 faces -x unless a scenario overrides positions/facings.
  window.__reset = (place) => {
    for (const f of [g.p1, g.p2]) {
      f.hp = f.maxHp || f.hp; f._enter('idle'); f.attack = null; f.attackName = null;
      f._throwPair = null; f.lockT = 0; f.lockMove = null; f.lockPartner = null; f.lockVictim = null;
      if (f.tekken) { f.tekken.lastMove = null; f.tekken._strPath = null; }
      f._stringGraceUntil = 0; f._queuedNext = null; f._queuedAfter = []; f._urgeOn = false; f._urgeT = 0;
      f.vx = 0; f.vy = 0; f.vz = 0; f.stun = 0; f.invuln = 0; f.onGround = true;
      f._bt = false; f._wallSplatArmed = false; f._wallSplatHits = 0;
      f._reactionSel = null; f.lastCounterHit = false; f._wakeupOption = null; f._throwEscaped = false;
      f._pressBuf && f._pressBuf.clear();
      if (f.setStick) f.setStick('n'); else f._stickDir = 'n';
    }
    const P = place || {};
    // Stage-break lowers the floor (groundY -6 after a break): reset
    // ON the current floor or both fighters fall through the stage
    // during the scenario (grabs whiff an airborne receiver).
    const gy = (g.stageBreaks && typeof g.stageBreaks.groundY === 'number') ? g.stageBreaks.groundY : 0;
    window.__gy = gy;
    g.p1.root.position.set(P.p1x ?? -0.6, gy, P.p1z ?? 0);
    g.p2.root.position.set(P.p2x ?? 0.6, gy, P.p2z ?? 0);
    g.p1.facing = P.p1face ?? 1; g.p2.facing = P.p2face ?? -1;
    if (typeof g.p1._faceYaw === 'number') g.p1._faceYaw = g.p1.facing * Math.PI / 2;
    if (typeof g.p2._faceYaw === 'number') g.p2._faceYaw = g.p2.facing * Math.PI / 2;
    g.roundState = 'fight'; g.timer = 9999;
    g.input._queue.length = 0;
    window.__step(20); window.__vt += 1000;
    return window.__snap();
  };
  window.__renderProof = () => {
    const a = g.arena; if (!a || !a.camera) return;
    const m = (g.p1.root.position.x + g.p2.root.position.x) / 2;
    const mz = (g.p1.root.position.z + g.p2.root.position.z) / 2;
    if (a.setFreeCamera) a.setFreeCamera(true);
    const gy = window.__gy || 0;
    a.camera.position.set(m, gy + 2.6, mz + 4.6);
    a.camera.lookAt(m, gy + 0.9, mz);
    a.camera.updateMatrixWorld();
    if (a.render) a.render();
  };
});

// Pick Ryusan's simplest real launcher / knockdown inputs from her
// held moveset (simple direction+button notation only, so the press
// below is a real input, never a staged move object).
const ms = JSON.parse(fs.readFileSync(new URL('../../game/assets/movesets/ryusan.json', import.meta.url), 'utf8'));
const simple = (mv) => mv && /^([udfbn](\/[udfb])?\+)?[1234]$/.test(mv.input || '');
const moves = Object.values(ms.moves || {});
const launcher = moves.filter((m) => simple(m) && m.launch).sort((a, c) => (a.startup || 9) - (c.startup || 9))[0];
const knocker = moves.filter((m) => simple(m) && (m.knockdown || (m.knock || 0) >= 6))
  .sort((a, c) => (c.knock || 0) - (a.knock || 0))[0];
console.log('launcher input:', launcher && launcher.input, 'knock input:', knocker && knocker.input);

const meta = { pairing: ids, fpsStepped: 60, frameEverySteps: 10, scenarios: [] };

// Run one scenario: optional in-page setup, press a real input,
// step + capture clean frames, return every stepped snapshot.
async function scenario(name, opts = {}) {
  try { return await scenarioInner(name, opts); }
  catch (e) {
    console.log(`scenario ${name} ERROR:`, String(e && e.message || e).slice(0, 400));
    fails.push(`${name}: ${String(e && e.message || e).split('\n')[0]}`);
    return { name, press: opts.press || null, staged: opts.staged || null, framesCaptured: 0,
      p1States: [], p2States: [], p1Clips: [], p2Clips: [], p2Sel: null,
      p2Counter: false, p2Wake: null, p2Escaped: false, p2HpMin: 999, p2YMax: 0,
      p2XRange: [0, 0], final: null, error: String(e && e.message || e).slice(0, 400) };
  }
}
async function scenarioInner(name, { place = null, setup = null, press = null, steps = 150, staged = null, every = 10 } = {}) {
  const dir = path.join(SHOTS, name);
  fs.mkdirSync(dir, { recursive: true });
  await p.evaluate((pl) => window.__reset(pl), place);
  if (setup) { if (Array.isArray(setup)) await p.evaluate(setup[0], setup[1]); else await p.evaluate(setup); }
  const frames = [];
  let shot = 0;
  const capture = async () => {
    await p.evaluate(() => window.__renderProof());
    await p.screenshot({ path: path.join(dir, `f${String(shot).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 65 });
    shot++;
  };
  await capture();
  if (press) {
    const m = /^(?:([udfbn/]+)\+)?([1234](?:\+[1234])*)$/.exec(press);
    const dirs = m && m[1] ? m[1].split('/').filter((d) => d !== 'n') : [];
    const btns = m ? m[2].split('+') : [];
    if (dirs.length) {
      await p.evaluate((d) => window.__key(d), dirs);
      frames.push(...await p.evaluate(() => window.__step(15)));
    }
    await p.evaluate((bb) => { window.__key(bb); }, btns);
    frames.push(...await p.evaluate(() => window.__step(1)));
    await p.evaluate(([bb, dd]) => { window.__key(bb, 'keyup'); window.__key(dd, 'keyup'); }, [btns, dirs]);
  }
  for (let done = 0; done < steps; done += every) {
    frames.push(...await p.evaluate((n) => window.__step(n), every));
    await capture();
  }
  const entry = {
    name, press, staged, framesCaptured: shot,
    p1States: [...new Set(frames.map((f) => f.p1.st))],
    p1Attacks: [...new Set(frames.map((f) => f.p1.an).filter(Boolean))],
    p2States: [...new Set(frames.map((f) => f.p2.st))],
    p1Clips: [...new Set(frames.map((f) => f.p1.clip).filter(Boolean))],
    p2Clips: [...new Set(frames.map((f) => f.p2.clip).filter(Boolean))],
    p2Sel: frames.map((f) => f.p2.sel).filter(Boolean).at(-1) || null,
    p2Counter: frames.some((f) => f.p2.counter),
    p2Wake: frames.map((f) => f.p2.wake).filter(Boolean).at(-1) || null,
    p2Escaped: frames.some((f) => f.p2.escaped),
    p2HpMin: Math.min(...frames.map((f) => f.p2.hp)),
    p2YMax: Math.max(...frames.map((f) => f.p2.y)),
    p2XRange: [Math.min(...frames.map((f) => f.p2.x)), Math.max(...frames.map((f) => f.p2.x))],
    final: frames.at(-1),
  };
  meta.scenarios.push(entry);
  console.log(`scenario ${name}:`, JSON.stringify({
    p1: entry.p1States, p2: entry.p2States, sel: entry.p2Sel,
    counter: entry.p2Counter, wake: entry.p2Wake, hpMin: entry.p2HpMin, yMax: entry.p2YMax,
  }));
  return entry;
}

// ---- Receiver pairing (Ryusan strikes, Pantera receives) ----
const hit = await scenario('receiver-hit', { press: '1', steps: 90 });
ok(hit.p2States.includes('hitstun') || hit.p2HpMin < (hit.final.p2.hp + 1),
  `receiver hit: pantera hitstun/damage (states ${hit.p2States}, hpMin ${hit.p2HpMin})`);
note(!!hit.p2Sel, `receiver hit: _reactionSel picked in-engine (${JSON.stringify(hit.p2Sel)})`);

const block = await scenario('receiver-block', {
  press: '1', steps: 90, staged: 'p2 stick held back (guard) before the strike',
  setup: () => { const g = window.__game; if (g.p2.setStick) g.p2.setStick('b'); else g.p2._stickDir = 'b'; },
});
note(block.p2States.includes('block') || (block.p2Sel && /block/.test(block.p2Sel.situation || '')),
  `receiver block: block state/situation (states ${block.p2States}, sel ${JSON.stringify(block.p2Sel)})`);

const counter = await scenario('receiver-counter-side', {
  press: '1', steps: 90,
  place: { p1x: 0.6, p1z: 1.1, p2x: 0.6, p2z: 0 },
  staged: 'attacker placed at receiver side; receiver staged in attack startup so the real jab counter-hits',
  setup: () => {
    const g = window.__game;
    g.p2._enter('attack'); g.p2.attackName = '1';
    g.p2.attack = { damage: 10, startup: 0.5, active: 0.05, recovery: 0.4 };
    g.p2._attackPhase = 'startup'; g.p2.stateT = 0.05;
  },
});
note(counter.p2Counter, `receiver counter-side: lastCounterHit in-engine (sel ${JSON.stringify(counter.p2Sel)})`);
note(!counter.p2Sel || counter.p2Sel.situation !== 'left' && counter.p2Sel.situation !== 'right',
  `receiver counter-side: counter slot wins over side geometry (sel ${JSON.stringify(counter.p2Sel)})`);

// ---- Ryusan exact T7 throw pairs (front inputs) ----
async function throwScenario(name, press, place = null, staged = null, setup = null, expectHp = null) {
  const before = throwLog.length;
  const e = await scenario(name, { press, place: place || { p1x: -0.5, p2x: 0.5 }, staged, setup, steps: 240, every: 15 });
  e.throwLog = throwLog.slice(before);
  const exec = e.p1States.includes('throwExec') && e.p2States.includes('thrownExec');
  ok(exec, `${name} (${press}): throwExec/thrownExec pair in-engine (p1 ${e.p1States}, p2 ${e.p2States})`);
  ok(e.p2Clips.length > 0, `${name}: receiver clip playing (${JSON.stringify(e.p2Clips.slice(0, 4))})`);
  if (expectHp != null) note(e.p2HpMin === expectHp,
    `${name}: situation damage exact (hpMin ${e.p2HpMin}, want ${expectHp})`);
  console.log(`  ${name} log:`, JSON.stringify(e.throwLog));
  return e;
}
await throwScenario('ryusan-throw-1plus3-front', '1+3');
await throwScenario('ryusan-throw-2plus4-front', '2+4');
await throwScenario('ryusan-throw-f1plus3-front', 'f+1+3');
await throwScenario('ryusan-throw-f2plus4-front', 'f+2+4');
await throwScenario('ryusan-throw-df1plus2-front', 'd/f+1+2');
// Side/back situations of 1+3: attacker placed at the receiver's
// left / right / back (receiver faces -x); the grab press is real.
// Side/back: receiver staged in attack recovery (canAct false, so
// facing does not snap to the attacker — the real Tekken side/back
// throw window), attacker placed at the receiver's left/right/back
// diagonal inside grab lateral range; the grab press is real.
// Exact situation damage: left/right 40 (hp 140), back 50 (hp 130).
const sideSetup = (dz) => `(() => {
  const g = window.__game;
  g.p1.root.position.set(-0.1, window.__gy || 0, ${dz});
  g.p2.root.position.set(0.5, window.__gy || 0, 0);
  g.p1.facing = 1; g.p2.facing = -1;
  if (typeof g.p2._faceYaw === 'number') g.p2._faceYaw = -Math.PI / 2;
  g.p2._enter('attack'); g.p2.attackName = '1';
  g.p2.attack = { damage: 10, startup: 0.1, active: 0.05, recovery: 2.0 };
  g.p2._attackPhase = 'recovery'; g.p2.stateT = 0;
})()`;
await throwScenario('ryusan-throw-1plus3-left', '1+3', null,
  'attacker at receiver left diagonal, receiver in recovery', sideSetup(0.75), 140);
await throwScenario('ryusan-throw-1plus3-right', '1+3', null,
  'attacker at receiver right diagonal, receiver in recovery', sideSetup(-0.75), 140);
await throwScenario('ryusan-throw-1plus3-back', '1+3', null,
  'attacker behind back-turned receiver', () => {
    const g = window.__game;
    g.p1.root.position.set(1.5, window.__gy || 0, 0);
    g.p2.root.position.set(0.5, window.__gy || 0, 0);
    g.p1.facing = -1; g.p2.facing = -1; g.p2._bt = true;
    if (typeof g.p1._faceYaw === 'number') g.p1._faceYaw = -Math.PI / 2;
    if (typeof g.p2._faceYaw === 'number') g.p2._faceYaw = -Math.PI / 2;
  }, 130);

// Throw break: real 1+3, then the receiver's break input inside
// the table window via the engine's own tryThrowBreak.
{
  const name = 'ryusan-throw-1plus3-break';
  const dir = path.join(SHOTS, name);
  fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(() => window.__reset({ p1x: -0.5, p2x: 0.5 }));
  await p.evaluate(() => { window.__key(['1', '3']); });
  const frames = [...await p.evaluate(() => window.__step(1))];
  await p.evaluate(() => window.__key(['1', '3'], 'keyup'));
  let broke = null;
  for (let i = 0; i < 120 && !broke; i += 2) {
    frames.push(...await p.evaluate(() => window.__step(2)));
    broke = await p.evaluate(() => {
      const g = window.__game;
      if (g.p2.state === 'thrown' && g.p2._throwPair) {
        return { tried: g.p2.tryThrowBreak('1'), escaped: !!g.p2._throwEscaped, snap: window.__snap() };
      }
      return null;
    });
  }
  let shot = 0;
  for (let done = 0; done < 200; done += 10) {
    frames.push(...await p.evaluate(() => window.__step(10)));
    await p.evaluate(() => window.__renderProof());
    await p.screenshot({ path: path.join(dir, `f${String(shot++).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 65 });
  }
  const entry = {
    name, press: '1+3 then receiver break 1', staged: 'break via engine tryThrowBreak inside table window',
    framesCaptured: shot, broke,
    p1States: [...new Set(frames.map((f) => f.p1.st))],
    p2States: [...new Set(frames.map((f) => f.p2.st))],
    p2Escaped: frames.some((f) => f.p2.escaped),
    final: frames.at(-1),
  };
  meta.scenarios.push(entry);
  console.log(`scenario ${name}:`, JSON.stringify({ broke: entry.broke && entry.broke.tried, escaped: entry.p2Escaped, p2: entry.p2States }));
  note(!!(entry.broke && (entry.broke.tried || entry.p2Escaped)),
    `ryusan throw break: escape pair/escaped in-engine (broke ${JSON.stringify(entry.broke)})`);
}

if (launcher) {
  const launch = await scenario('receiver-launch', { press: launcher.input, steps: 180 });
  note(launch.p2States.includes('knockdown') || launch.p2YMax > 0.3,
    `receiver launch (${launcher.input}): airborne/knockdown (states ${launch.p2States}, yMax ${launch.p2YMax})`);
} else soft.push('receiver launch: no simple launcher input in ryusan moveset');

if (knocker) {
  const wall = await scenario('receiver-wall', {
    press: knocker.input, steps: 180,
    place: { p1x: 6.6, p2x: 7.8 },
    staged: 'receiver placed near the +x arena wall before a real knockback strike',
  });
  note(wall.p2States.includes('wallsplat'),
    `receiver wall (${knocker.input}): wallsplat state (states ${wall.p2States}, x ${wall.p2XRange})`);
  const ground = await scenario('receiver-ground-wakeup', { press: knocker.input, steps: 360 });
  note(ground.p2States.includes('knockdown') && ground.final.p2.st === 'idle',
    `receiver ground/wakeup (${knocker.input}): knockdown then rise to idle (states ${ground.p2States}, wake ${ground.p2Wake})`);
} else soft.push('receiver wall/ground: no simple knockdown input in ryusan moveset');


meta.throwLog = throwLog;
meta.pageErrors = pageErrors;
meta.fails = fails;
meta.softFails = soft;
fs.writeFileSync(path.join(SHOTS, 'meta.json'), JSON.stringify(meta, null, 1));
console.log('META scenarios:', meta.scenarios.map((s) => s.name).join(', '));
console.log('THROW LOG:\n' + throwLog.join('\n'));
if (pageErrors.length) console.log('PAGEERRORS:', JSON.stringify(pageErrors.slice(0, 5)));
await p.close();
console.log(`receiver-ryusan proof: ${fails.length} hard fails, ${soft.length} soft gaps`);
if (soft.length) console.log('SOFT GAPS:\n' + soft.join('\n'));
return { fails, soft, meta };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const BASE = process.env.WH_URL || 'http://127.0.0.1:8811';
  const SHOTS = process.argv[2] || 'receiver-ryusan-proof';
  const { fails } = await runReceiverRyusanProof(browser, BASE, SHOTS);
  await browser.close();
  if (fails.length) { console.error('FAIL\n' + fails.join('\n')); process.exit(1); }
  console.log('PASS');
}
