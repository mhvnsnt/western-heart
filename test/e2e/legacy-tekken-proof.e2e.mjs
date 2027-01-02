// Western Heart legacy Tekken throw-pair + legacy-join in-engine proof.
// Jan 2 2027, lane A, Muse Fringe. Actual game on hosted CI (menu-touch
// route): real keyboard throw inputs, stepped 60 Hz, clean frames (no
// burned labels; scenario names in meta.json only).
// Scenarios: Ryusan 1+3 LEFT (Dec 31 crash repro: firstElem.toArray),
// Rin 1+3 front + left (new jin bank wiring), Tou 1+3 front (new pau bank),
// Rin jab 1 (legacy-joined exact row plays a clip, universal counts exposed).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

async function ensureModel(rel) {
  const dest = path.join(ROOT, rel);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100000) return 'present';
  const ref = process.env.GITHUB_SHA || 'main';
  const r = await fetch(`https://raw.githubusercontent.com/mhvnsnt/western-heart/${ref}/${rel}`);
  if (!r.ok) return `fetch ${r.status}`;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return `fetched ${fs.statSync(dest).size} @ ${ref.slice(0, 8)}`;
}

export async function runLegacyTekkenProof(browser, BASE, SHOTS) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const fails = []; const meta = { scenarios: [], models: {} };
  const ok = (c, m) => { if (!c) { fails.push(m); console.log('FAIL', m); } else console.log('ok:', m); };
  meta.models.ryusan = await ensureModel('roster/mina-ashido/attires/attire1/model-rerig.glb');

  async function fight(p1id, name, press, setup, expectHp) {
    const dir = path.join(SHOTS, name); fs.mkdirSync(dir, { recursive: true });
    const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errs = []; const throwLog = [];
    p.on('pageerror', (e) => errs.push(String(e && e.stack || e).slice(0, 1200)));
    p.on('console', (m) => { const t = m.text(); if (t.startsWith('[WH-THROW]')) throwLog.push(t.slice(0, 240)); });
    await p.goto(BASE + '/game/index.html');
    await p.waitForFunction(() => window.__startFight, null, { timeout: 90000 });
    await p.evaluate((id) => window.__startFight(id, 'pantera', {}), p1id);
    await p.waitForFunction(() => { const g = window.__game; return g && g.roundState === 'fight' && g.p1 && g.p2; },
      null, { timeout: 300000, polling: 500 });
    const info = await p.evaluate(() => {
      const g = window.__game;
      g.running = false; g.ai.update = () => {}; g.timer = 9999; g._hitStop = 0;
      window.__vt = 1e6; g.input._pressT = () => window.__vt;
      const KEY = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4', f: 'KeyD', b: 'KeyA', u: 'KeyW', d: 'KeyS' };
      window.__key = (codes, type = 'keydown') => {
        for (const c of [].concat(codes)) window.dispatchEvent(new KeyboardEvent(type, { code: KEY[c] || c, key: c, bubbles: true }));
      };
      const snap = (f) => ({
        st: f.state, an: f.attackName || null,
        clip: f._t3current ? f._t3current.getClip().name : null,
        x: +f.root.position.x.toFixed(2), z: +f.root.position.z.toFixed(2), hp: Math.round(f.hp),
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
      window.__reset = (place) => {
        for (const f of [g.p1, g.p2]) {
          f.hp = f.maxHp || f.hp; f._enter('idle'); f.attack = null; f.attackName = null;
          f._throwPair = null; f.lockT = 0; f.lockMove = null; f.lockPartner = null; f.lockVictim = null;
          if (f.tekken) { f.tekken.lastMove = null; f.tekken._strPath = null; }
          f.vx = 0; f.vy = 0; f.vz = 0; f.stun = 0; f.invuln = 0; f.onGround = true; f._bt = false;
          f._pressBuf && f._pressBuf.clear();
          if (f.setStick) f.setStick('n'); else f._stickDir = 'n';
        }
        const gy = (g.stageBreaks && typeof g.stageBreaks.groundY === 'number') ? g.stageBreaks.groundY : 0;
        window.__gy = gy;
        const P = place || {};
        g.p1.root.position.set(P.p1x ?? -0.5, gy, P.p1z ?? 0);
        g.p2.root.position.set(P.p2x ?? 0.5, gy, P.p2z ?? 0);
        g.p1.facing = 1; g.p2.facing = -1;
        if (typeof g.p1._faceYaw === 'number') g.p1._faceYaw = Math.PI / 2;
        if (typeof g.p2._faceYaw === 'number') g.p2._faceYaw = -Math.PI / 2;
        g.roundState = 'fight'; g.timer = 9999; g.input._queue.length = 0;
        window.__step(20); window.__vt += 1000;
        return window.__snap();
      };
      window.__renderProof = () => {
        const a = g.arena; if (!a || !a.camera || !a.renderer) return false;
        const gy = window.__gy || 0;
        const mx = (g.p1.root.position.x + g.p2.root.position.x) / 2;
        const mz = (g.p1.root.position.z + g.p2.root.position.z) / 2;
        a.camera.position.set(mx, gy + 2.2, mz + 4.6);
        a.camera.lookAt(mx, gy + 0.9, mz);
        a.render(); return true;
      };
      return { p1: g.p1.char.id, p2: g.p2.char.id, universal: (window.__WH_UNIVERSAL || {})[g.p1.char.id] || null };
    });
    ok(info.p1 === p1id && info.p2 === 'pantera', `${name}: actual pairing ${info.p1} vs ${info.p2}`);
    console.log(name, 'universal:', JSON.stringify(info.universal));
    await p.evaluate(() => window.__reset());
    if (setup) await p.evaluate(setup);
    const keys = press.split('+');
    await p.evaluate((ks) => window.__key(ks), keys);
    let frames = [...await p.evaluate(() => window.__step(1))];
    await p.evaluate((ks) => window.__key(ks, 'keyup'), keys);
    let shot = 0;
    for (let done = 0; done < 240; done += 12) {
      frames.push(...await p.evaluate(() => window.__step(12)));
      await p.evaluate(() => window.__renderProof());
      await p.screenshot({ path: path.join(dir, `f${String(shot++).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 70 });
    }
    const entry = {
      name, p1: p1id, press, universal: info.universal, throwLog, pageErrors: errs,
      p1States: [...new Set(frames.map((f) => f.p1.st))],
      p2States: [...new Set(frames.map((f) => f.p2.st))],
      p1Clips: [...new Set(frames.map((f) => f.p1.clip).filter(Boolean))],
      p2Clips: [...new Set(frames.map((f) => f.p2.clip).filter(Boolean))],
      p2HpMin: Math.min(...frames.map((f) => f.p2.hp)),
      framesCaptured: shot,
    };
    meta.scenarios.push(entry);
    console.log(`scenario ${name}:`, JSON.stringify(entry));
    ok(errs.length === 0, `${name}: no page errors (${errs[0] || ''})`);
    if (press.includes('+')) {
      ok(entry.p1States.includes('throwExec') && entry.p2States.includes('thrownExec'),
        `${name}: throwExec/thrownExec pair (p1 ${entry.p1States}, p2 ${entry.p2States})`);
      ok(entry.p2Clips.length > 0, `${name}: receiver clip playing (${entry.p2Clips.slice(0, 3)})`);
      if (expectHp != null) ok(entry.p2HpMin === expectHp, `${name}: exact situation damage hpMin ${entry.p2HpMin} want ${expectHp}`);
    } else {
      ok(entry.p1Clips.length > 0, `${name}: attack clip playing (${entry.p1Clips.slice(0, 3)})`);
    }
    await p.close();
    return entry;
  }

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

  await fight('ryusan', 'ryusan-throw-1plus3-left', '1+3', sideSetup(0.75), 140);
  await fight('rin', 'rin-throw-1plus3-front', '1+3', null, null);
  await fight('rin', 'rin-throw-1plus3-left', '1+3', sideSetup(0.75), null);
  await fight('tou', 'tou-throw-1plus3-front', '1+3', null, null);
  await fight('rin', 'rin-jab-legacy-join', '1', null, null);

  meta.fails = fails;
  fs.writeFileSync(path.join(SHOTS, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log(`legacy-tekken proof: ${fails.length} hard fails`);
  return { fails, meta };
}
