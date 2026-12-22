#!/usr/bin/env node
/* In-game arena capture (owner items 5+7, 2026-12-21): boots the real
   game in headless Chrome, starts a fight on each remaining-5 stage
   (pantera vs yukihyo, both real banks), screenshots the arena with
   fighters in stance, and records window.__whStageAssetErrors per stage.
   Usage: PORT=8765 PLAYWRIGHT_MODULE=<playwright-core> CHROMIUM_PATH=<chrome>
          node tools/proof-harness/arena5_capture.mjs <outdir> [stage,...]
   Serve the repo root first (python3 -m http.server $PORT). */
import fs from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const out = process.argv[2] || 'proof/arena5-roster-gate-20261221/capture';
const stages = (process.argv[3] || 'shrine,tong-nou,cape-jones-arena,cape-jones-halloween-beach,sunra').split(',');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
const report = [];
for (const stage of stages) {
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${process.env.PORT || 8765}/game/index.html?demo=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__startFight, null, { timeout: 90000 });
  await page.evaluate(async (s) => { await window.__startFight('pantera', 'yukihyo', { stage: s }); }, stage)
    .catch((e) => logs.push(`startFight ${stage} err ${e.message}`));
  // Wait for the fight state (intro/fight) or give up after 120s.
  let state = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(2000);
    state = await page.evaluate(() => {
      const g = window.__game;
      return {
        round: g && (g.roundState || g.round), hasP1: !!(g && g.p1), hasP2: !!(g && g.p2),
        stageErrors: window.__whStageAssetErrors || [],
        preload: window.__whStagePreload || null,
      };
    }).catch(() => null);
    if (state && state.hasP1 && state.hasP2 && /intro|fight/.test(String(state.round))) break;
  }
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${out}/${stage}.png` });
  report.push({ stage, secs: Math.round((Date.now() - t0) / 1000), state });
  console.log(stage, JSON.stringify(state));
}
fs.writeFileSync(`${out}/capture-report.json`, JSON.stringify(report, null, 1));
fs.writeFileSync(`${out}/console.log`, logs.join('\n'));
await browser.close();
const bad = report.filter((r) => !r.state || !r.state.hasP1 || (r.state.stageErrors || []).length);
console.log(`arena capture: ${report.length - bad.length}/${report.length} stages clean`);
process.exit(bad.length ? 1 : 0);
