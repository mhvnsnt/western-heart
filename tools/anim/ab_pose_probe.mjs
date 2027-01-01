// tools/anim/ab_pose_probe.mjs — the same fight poses, rendered from today's tree and from the game AS IT WAS at an
// earlier commit, so a "it used to look right" report can be judged by eye, frame for frame.
//
// Why (owner 2026-11-22): "the last time you were playing you had the correct skeleton and orientation and everything
// on pantera's glb and model and on [Cape] Jones ... I think since then they broke it". AS_OF=<rev> serves every file
// under game/ and roster/ that differs between <rev> and the working tree from git at <rev> (Playwright request
// interception), everything else from the working tree, so the only difference between the two runs is the history.
// Poses are reached deterministically (game loop paused, simulated clock, 2 fixed 1/120 s steps per 60 Hz frame, as
// tools/anim/string_sim_probe.mjs), the fighters are re-placed at fixed spots before each pose, and each pose is
// screenshotted after the loop has drawn it. Stage breaks are switched off for the run. Also records which clip each
// fighter is playing and its Hips / Head / hands / feet world positions (a quick numeric check of orientation and
// skeleton). Point <game-url> at the live site to see what players get (models then come from the asset bucket).
//
// usage: NO_REMOTE=1 [AS_OF=<git rev>] [POSES=a,b] [SWAP=<repo path>=<file>] node tools/anim/ab_pose_probe.mjs <game-url> <out-dir> [p1] [p2] [stage] [w] [h]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [,, base, outDir, p1 = 'pantera', p2 = 'cyborgx', stage = 'shrine', wArg = '960', hArg = '540'] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +wArg, height: +hArg }, deviceScaleFactor: 1 });
if (process.env.NO_REMOTE) await page.route(/workers\.dev/, (r) => r.abort());
const asOf = process.env.AS_OF || '';
let served = 0;
if (asOf) {
  // files that differ between AS_OF and the working tree (committed or not), under the dirs the game loads from
  const changed = new Set(execFileSync('git', ['diff', '--name-only', asOf, '--', 'game', 'roster'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 })
    .split('\n').filter(Boolean));
  const typeOf = (p) => (/\.m?js$/.test(p) ? 'text/javascript' : /\.json$/.test(p) ? 'application/json' : /\.css$/.test(p) ? 'text/css'
    : /\.html$/.test(p) ? 'text/html' : /\.glb$/.test(p) ? 'model/gltf-binary' : 'application/octet-stream');
  await page.route((u) => { try { return changed.has(decodeURIComponent(new URL(u).pathname).replace(/^\//, '')); } catch (e) { return false; } }, (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\//, '');
    let body = null;
    try { body = execFileSync('git', ['show', `${asOf}:${rel}`], { cwd: ROOT, maxBuffer: 512 << 20 }); } catch (e) { body = null; }
    served++;
    if (!body) return route.fulfill({ status: 404, body: 'not in ' + asOf });
    return route.fulfill({ status: 200, contentType: typeOf(rel), body });
  });
  console.log(`AS_OF ${asOf}: ${changed.size} changed files under game/ and roster/ served from git`);
}
// SWAP=<repo path>=<local file>[,...]: serve a different file for one repo path (e.g. another repo's build of the same
// fighter), so two builds of a model can be compared in the same fight without rewiring anything.
for (const pair of (process.env.SWAP || '').split(',').filter(Boolean)) {
  const [rel, file] = pair.split('=');
  const body = fs.readFileSync(file);
  await page.route((u) => { try { return decodeURIComponent(new URL(u).pathname).replace(/^\//, '') === rel; } catch (e) { return false; } },
    (route) => route.fulfill({ status: 200, contentType: 'model/gltf-binary', body }));
  console.log(`SWAP ${rel} <- ${file} (${body.length} B)`);
}
await page.goto(`${base}?quick=${p1},${p2},${stage}`, { waitUntil: 'load', timeout: 180000 });
const t0 = Date.now();
while (Date.now() - t0 < 300000) {
  if (await page.evaluate(() => { const g = window.__game; return !!(g && g.p1 && g.p2 && g.p1.t3actions && Object.keys(g.p1.t3actions).length && g.roundState === 'fight'); }).catch(() => false)) break;
  await page.waitForTimeout(1000);
}
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const g = window.__game;
  g.ai = { update() {}, reset() {} }; g.roundTime = 0; g.timer = Infinity;
  // no stage breaks: a heavy hit near a breakable floor would drop both fighters a level and the poses after it
  // would no longer be comparable between runs
  if (g.stageBreaks) g.stageBreaks.checkHit = () => {};
  window.__abStart = { p1: g.p1.root.position.clone(), p2: g.p2.root.position.clone() };
  const real = performance.now.bind(performance);
  window.__abReal = real;
  let simT = real();
  window.__abSim = { get t() { return simT; } };
  performance.now = () => simT;
  g.paused = true;                         // the rAF loop keeps drawing; the sim only moves when the probe steps it
  window.__abFrame = (n = 1) => {
    for (let i = 0; i < n; i++) {
      simT += 1000 / 60;
      if (g._hitStop > 0) g._hitStop -= 1 / 60; else { g._update(1 / 120); g._update(1 / 120); }
      g.p1.hp = g.p1.maxHp; g.p2.hp = g.p2.maxHp;
    }
  };
  window.__abReset = () => {
    const inp = g.input;
    for (const f of [g.p1, g.p2]) { f.hp = f.maxHp; }
    for (let i = 0; i < 400 && (g.p1.state !== 'idle' || g.p2.state !== 'idle'); i++) window.__abFrame(1);
    g.p1.root.position.copy(window.__abStart.p1); g.p2.root.position.copy(window.__abStart.p2);
    // close enough for the strikes to connect, as at round start but nearer
    const mid = (g.p1.root.position.x + g.p2.root.position.x) / 2;
    g.p1.root.position.x = mid - 0.85; g.p2.root.position.x = mid + 0.85;
    if (inp && inp.stickNeutral) inp.stickNeutral();
    window.__abFrame(60);                  // a second of neutral at the fixed spots
  };
  window.__abInfo = () => {
    const v = (b) => { if (!b) return null; const p = b.getWorldPosition(new b.position.constructor()); return [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]; };
    const f = (x) => {
      const cur = x._t3current && x._t3current.getClip ? x._t3current.getClip().name : null;
      const b = x.bones || {};
      return { id: x.char && x.char.id, model: x.char && (x.char.model || x.char.id), state: x.state, attack: x.attackName, clip: cur,
        facing: x.facing, yaw: typeof x._faceYaw === 'number' ? +x._faceYaw.toFixed(2) : null,
        hips: v(b.Hips), head: v(b.Head), lhand: v(b.LeftHand), rhand: v(b.RightHand), lfoot: v(b.LeftFoot), rfoot: v(b.RightFoot) };
    };
    return { p1: f(g.p1), p2: f(g.p2) };
  };
});
const nextDrawn = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
const poses = [
  { name: 'idle', run: async () => {} , ms: 0 },
  { name: 'walk-fwd', run: async () => page.evaluate(() => { const i = window.__game.input; if (i && i._stick8) i._stick8(1, 0); }), ms: 500 },
  { name: 'p1-jab', run: async () => page.evaluate(() => window.__game.p1.tryAttack('1')), ms: 180 },
  { name: 'p1-rp', run: async () => page.evaluate(() => window.__game.p1.tryAttack('2')), ms: 220 },
  { name: 'p1-lk', run: async () => page.evaluate(() => window.__game.p1.tryAttack('3')), ms: 260 },
  { name: 'p1-rk', run: async () => page.evaluate(() => window.__game.p1.tryAttack('4')), ms: 300 },
  { name: 'p2-jab', run: async () => page.evaluate(() => window.__game.p2.tryAttack('1')), ms: 180 },
  { name: 'p2-rk', run: async () => page.evaluate(() => window.__game.p2.tryAttack('4')), ms: 300 },
  { name: 'p2-hit', run: async () => page.evaluate(() => window.__game.p1.tryAttack('2')), ms: 420 },
  // P1 on the receiving end (its own reaction pack) and the throws (thrower / victim facing)
  { name: 'p1-hit', run: async () => page.evaluate(() => window.__game.p2.tryAttack('2')), ms: 420 },
  { name: 'p1-throw13-early', run: async () => page.evaluate(() => window.__game.p1.tryAttack('1+3')), ms: 450 },
  { name: 'p1-throw13-late', run: async () => page.evaluate(() => window.__game.p1.tryAttack('1+3')), ms: 1300 },
  { name: 'p1-throw24-early', run: async () => page.evaluate(() => window.__game.p1.tryAttack('2+4')), ms: 450 },
  { name: 'p1-throw24-late', run: async () => page.evaluate(() => window.__game.p1.tryAttack('2+4')), ms: 1300 },
  { name: 'p2-throw-late', run: async () => page.evaluate(() => window.__game.p2.tryAttack('1+3')), ms: 1300 },
];
// POSES=name1,name2 runs only those
const only = (process.env.POSES || '').split(',').filter(Boolean);
if (only.length) poses.splice(0, poses.length, ...poses.filter((p) => only.includes(p.name)));
const report = { asOf: asOf || 'working-tree', p1, p2, stage, poses: [] };
for (const p of poses) {
  await page.evaluate(() => window.__abReset());
  await p.run();
  await page.evaluate((ms) => window.__abFrame(Math.round(ms / (1000 / 60))), p.ms);
  await nextDrawn(); await nextDrawn();
  const info = await page.evaluate(() => window.__abInfo());
  await page.screenshot({ path: path.join(outDir, `${p.name}.png`), timeout: 180000 });
  report.poses.push({ name: p.name, ...info });
  await page.evaluate(() => { const i = window.__game.input; if (i && i.stickNeutral) i.stickNeutral(); });
  console.log(p.name, JSON.stringify(info));
}
report.servedFromGit = served;
fs.writeFileSync(path.join(outDir, 'poses.json'), JSON.stringify(report, null, 1));
await browser.close();
