// Smooth match proof capture (owner item 2, 2026-12-21).
// Deterministic stepped capture: virtual clock (tools/proof-harness/
// vtime.js) advances the game exactly 33.333ms per captured frame, so
// the assembled 30fps CFR video plays at real game speed with constant
// frame rate regardless of headless render cost. This is the fix for
// the rejected proof (real-time headless screencast baked in lag,
// slow motion and audio cuts). Capture-only patches, named in the
// proof doc: direct renderer (no bloom composer), shadows off,
// pixelRatio 0.5 (HUD DOM stays full-res), seeded Math.random.
// Game code untouched. Announcer plays are logged with virtual
// timestamps (window.__voiceLog) for exact offline audio mix of the
// chain-default clips; music bed + loudnorm happen at assembly.
// Pairing: Pantera (king bank, owner-approved throws, 48k tris) vs
// Tobi (hwoarang bank, 22 real T3 actions). Yukihyo/Phantom defaults
// are ~1.96M tris and cannot render stepped frames in reasonable
// time on software GL — measured 2026-12-21, see proof doc.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// Verbatim copy of tools/proof-harness/vtime.js for CI sparse checkouts.
const VTIME_FALLBACK = "// Virtual time for deterministic stepped capture (proof harness).\n// performance.now/Date.now/setTimeout/setInterval/rAF all run on a\n// virtual clock advanced only by window.__step(ms). Network/fetch and\n// module loading stay real; promises resolve between steps.\n(() => {\n  let now = 0; const timers = new Map(); let tid = 0; const rafs = new Map(); let rid = 0;\n  const realSetTimeout = window.setTimeout.bind(window);\n  window.__vnow = () => now;\n  performance.now = () => now;\n  Date.now = () => 1797880000000 + now;\n  window.setTimeout = (fn, ms = 0, ...a) => { const id = ++tid; timers.set(id, { fn, at: now + Math.max(0, ms), a, iv: 0 }); return id; };\n  window.setInterval = (fn, ms = 0, ...a) => { const id = ++tid; timers.set(id, { fn, at: now + Math.max(1, ms), a, iv: Math.max(1, ms) }); return id; };\n  window.clearTimeout = window.clearInterval = (id) => timers.delete(id);\n  window.requestAnimationFrame = (fn) => { const id = ++rid; rafs.set(id, fn); return id; };\n  window.cancelAnimationFrame = (id) => rafs.delete(id);\n  window.__voiceLog = [];\n  const _info = console.info.bind(console);\n  console.info = (...a) => { const t = a.join(` `); if (t.includes(`[WH voice]`)) window.__voiceLog.push({ t: now, msg: t }); _info(...a); };\n  window.__step = (ms) => {\n    const target = now + ms;\n    let guard = 0;\n    while (guard++ < 10000) {\n      let nextAt = Infinity, nextId = null;\n      for (const [id, t] of timers) if (t.at < nextAt) { nextAt = t.at; nextId = id; }\n      if (nextId === null || nextAt > target) break;\n      now = Math.max(now, nextAt);\n      const t = timers.get(nextId);\n      if (t.iv) t.at = now + t.iv; else timers.delete(nextId);\n      try { t.fn(...t.a); } catch (e) { console.error(`vtimer`, e); }\n    }\n    now = target;\n    const cbs = [...rafs.values()]; rafs.clear();\n    for (const fn of cbs) { try { fn(now); } catch (e) { console.error(`vraf`, e); } }\n    return now;\n  };\n  window.__realSleep = (ms) => new Promise(r => realSetTimeout(r, ms));\n})();\n";

export async function runSmoothCapture(browser, base, shotsDir, { fightSecs = 52 } = {}) {
  const outDir = path.join(shotsDir, 'smooth');
  fs.mkdirSync(outDir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const consoleLog = [];
  page.on('console', (m) => { const t = m.text(); if (/Fighter|voice|stage loaded|bank/i.test(t)) consoleLog.push(t.slice(0, 220)); });
  page.on('pageerror', (e) => consoleLog.push('PAGEERROR ' + String(e).slice(0, 220)));
  let vtime;
  try { vtime = fs.readFileSync(path.join(ROOT, 'tools/proof-harness/vtime.js'), 'utf8'); }
  catch { vtime = VTIME_FALLBACK; } // CI sparse checkout has no tools/
  const seed = `(()=>{let s=20261221;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};})();`;
  await page.addInitScript(seed + vtime);
  const state = () => page.evaluate(() => {
    const g = window.__game;
    return { vnow: window.__vnow(), rs: g && g.roundState, round: g && g.round, wins: g && g.wins,
      timer: g && Math.round(g.timer), p1hp: g && g.p1 && Math.round(g.p1.hp), p2hp: g && g.p2 && Math.round(g.p2.hp),
      p1x: g && g.p1 && g.p1.root && +g.p1.root.position.x.toFixed(2), p2x: g && g.p2 && g.p2.root && +g.p2.root.position.x.toFixed(2),
      p1st: g && g.p1 && g.p1.state, p2st: g && g.p2 && g.p2.state,
      p1atk: g && g.p1 && g.p1.attackName, p2atk: g && g.p2 && g.p2.attackName,
      p1id: g && g.p1 && g.p1.char && g.p1.char.id, p2id: g && g.p2 && g.p2.char && g.p2.char.id,
      voice: (window.__voiceLog || []).length,
      p1y: g && g.p1 && g.p1.root && +g.p1.root.position.y.toFixed(2),
      p2y: g && g.p2 && g.p2.root && +g.p2.root.position.y.toFixed(2),
      cam: g && g.arena && g.arena.camera && [g.arena.camera.position.x, g.arena.camera.position.y, g.arena.camera.position.z].map((v) => +v.toFixed(2)),
      groundY: g && g.stageBreaks ? g.stageBreaks.groundY : null,
      broken: g && g.stageBreaks ? [...g.stageBreaks.broken] : null };
  }).catch((e) => ({ err: String(e).slice(0, 160) }));
  const patch = () => page.evaluate(() => {
    const a = window.__game.arena;
    a.renderer.shadowMap.enabled = false;
    a.scene.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    a.renderer.setPixelRatio(0.5); a.renderer.setSize(1280, 720, false);
    a.render = () => a.renderer.render(a.scene, a.camera);
    return 'patched';
  }).catch((e) => 'patch err ' + String(e).slice(0, 160));

  await page.goto(base + '/game/index.html?demo=1&skipTitle=1');
  for (let i = 0; i < 180; i++) {
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.__step(50)).catch(() => {});
    if (await page.evaluate(() => !!window.__game).catch(() => false)) break;
  }
  console.log('smooth: menu ready', JSON.stringify(await state()));
  console.log('smooth:', await patch());
  const meta = { fps: 30, pairing: 'pantera vs tobi', stage: 'octagonal-shrine', segments: [], events: [] };
  let frame = 0;
  const shot = async () => {
    const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
    fs.writeFileSync(path.join(outDir, `f${String(frame).padStart(5, '0')}.jpg`), buf);
    frame++;
  };
  await page.evaluate(() => window.__startFight('pantera', 'tobi', { stage: 'octagonal-shrine' }));
  meta.vsVnowStart = await page.evaluate(() => window.__vnow());
  const vsStart = frame;
  for (let i = 0; i < 45; i++) { await page.evaluate(() => window.__step(33.333)); await shot(); }
  meta.segments.push({ label: 'VS screen - Pantera vs Tobi, Octagonal Shrine Par-Fang (loading trimmed after this segment)', startFrame: vsStart, endFrame: frame - 1 });
  console.log('smooth: VS segment done', JSON.stringify(await state()));
  const loadT0 = Date.now();
  let s;
  for (let i = 0; i < 360; i++) {
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.__step(16)).catch(() => {});
    s = await state();
    if (i % 15 === 0) console.log('smooth: load wait', i, JSON.stringify(s));
    if (s.rs === 'intro' || s.rs === 'fight') break;
  }
  console.log('smooth: fight scene in', Math.round((Date.now() - loadT0) / 1000), 's real', JSON.stringify(s));
  console.log('smooth:', await patch());
  meta.tris = await page.evaluate(() => {
    const g = window.__game;
    const tris = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh && m.geometry) { const gg = m.geometry; t += (gg.index ? gg.index.count : gg.attributes.position.count) / 3; } }); return Math.round(t); };
    return { p1: tris(g.p1.root), p2: tris(g.p2.root), scene: tris(g.arena.scene) };
  }).catch(() => null);
  console.log('smooth: tris', JSON.stringify(meta.tris));
  meta.fightVnowStart = await page.evaluate(() => window.__vnow());
  const fightStart = frame;
  let lastHp = null, contactSeconds = 0, koFrame = null;
  const maxFrames = Math.round(fightSecs * 30);
  const t0 = Date.now();
  for (let i = 0; i < maxFrames; i++) {
    // Wall-break segment (2026-12-22 lane 2): the AI demo may KO
    // before ever reaching a wall (measured: KO frame 615, no break),
    // so at ~30 s of fight, if no wall has broken, place both
    // fighters at the +x wall and trigger the REAL break system
    // (stageBreaks.checkHit heavy hit -> shards/debris/bounds extend).
    // Labeled as placed in meta + proof doc; the fight then continues
    // past the breach under AI control for the rest of the cut, which
    // is what proves debris no longer covers the fighters.
    if (i >= 900 && i % 30 === 0 && !meta.wallBreakTrigger) {
      const trig = await page.evaluate(() => {
        const g = window.__game;
        if (!g || g.roundState !== 'fight' || !g.stageBreaks) return null;
        if (g.stageBreaks.broken.size) return { already: [...g.stageBreaks.broken] };
        g.p1.root.position.set(6.9, g.p1.root.position.y, 0);
        g.p2.root.position.set(8.3, g.p2.root.position.y, 0);
        g.p2.hp = Math.max(g.p2.hp, 60);
        g.stageBreaks.checkHit(g.p1, g.p2, { knock: 8, launch: false }, 'hit');
        return { broken: [...g.stageBreaks.broken], arenaLimit: g._arenaLimit };
      }).catch((e) => ({ err: String(e).slice(0, 160) }));
      if (trig && (trig.broken?.length || trig.already?.length)) {
        meta.wallBreakTrigger = { frame, placed: !trig.already, ...trig };
        meta.segments.push({ label: 'Wall-break segment: fighters placed at wall, real break system triggered, fight continues past breach', startFrame: frame, endFrame: null });
        console.log('smooth: wall break trigger', JSON.stringify(meta.wallBreakTrigger));
      }
    }
    await page.evaluate(() => window.__step(33.333));
    await shot();
    if (i % 30 === 29) {
      const st = await state();
      const hp = (st.p1hp ?? 0) + (st.p2hp ?? 0);
      if (lastHp !== null && hp < lastHp) { contactSeconds++; meta.events.push({ frame, ...st }); }
      lastHp = hp;
      console.log('smooth: fight frame', frame, JSON.stringify(st), 'ms/frame', Math.round((Date.now() - t0) / (i + 1)));
      if (st.rs === 'over' && koFrame === null) { koFrame = frame; meta.events.push({ frame, ko: true, ...st }); }
      // No KO early-stop: a round-1 KO used to end the capture at
      // 885 frames before any wall break; the match (and proof)
      // continues into the next round for the full cut.
    }
  }
  for (const s of meta.segments) if (s.endFrame === null) s.endFrame = frame - 1;
  meta.segments.push({ label: 'Round intro + fight (AI vs AI demo, real-time 30fps stepped)', startFrame: fightStart, endFrame: frame - 1 });
  meta.totalFrames = frame;
  meta.contactSeconds = contactSeconds;
  meta.koFrame = koFrame;
  meta.voiceLog = await page.evaluate(() => window.__voiceLog);
  meta.finalState = await state();
  meta.consoleTail = consoleLog.slice(-40);
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('smooth: DONE', JSON.stringify({ frames: frame, contactSeconds, koFrame, final: meta.finalState, voice: meta.voiceLog }));
  await ctx.close();
  return meta;
}
