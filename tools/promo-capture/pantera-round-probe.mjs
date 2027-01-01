// Round-1 flow probe (2026-12-09, Pantera STEP6): the game's own _startRound with intros enabled
// (window.__whSkipIntroPoses = false): which T7 intro each fighter plays, that FIGHT! waits for the longest intro
// (real-time setTimeout), and that the show clip is cleared at FIGHT. Round 2 must play no intro.
import { launch, startFight } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2];
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, 'pantera', process.env.OPP || 'demonio');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f.t3show); }, null, { timeout: 90000 });
const log = [];
const snap = (tag) => page.evaluate((tag) => { const g = window.__game, f = g.p1;
  return { tag, t_real_ms: Math.round(performance.now()), round: g.round, roundState: g.roundState, p1_show: f._show ? { kind: f._show.kind, anim: f._show.anim, sec: +f._show.action.getClip().duration.toFixed(3) } : null,
    p2_show: g.p2._show ? g.p2._show.anim : null, lean: [f.lean.position.x, f.lean.position.z].map((v) => +v.toFixed(3)) }; }, tag);
for (const variant of [0, 3]) {
  await page.evaluate((v) => { const g = window.__game; window.__whSkipIntroPoses = false; window.__whShowVariant = { intro: v }; g.round = 1; g._startRound(); }, variant);
  const t0 = Date.now(); log.push({ ...(await snap('start variant ' + variant)), wall_ms: 0 });
  const sec = log[log.length - 1].p1_show ? log[log.length - 1].p1_show.sec : 0;
  for (const at of [1300, Math.round(sec * 1000) - 300, Math.round(sec * 1000) + 400]) {
    const w = at - (Date.now() - t0); if (w > 0) await page.waitForTimeout(w);
    log.push({ ...(await snap('t+' + at + 'ms')), wall_ms: Date.now() - t0 });
  }
}
await page.evaluate(() => { const g = window.__game; window.__whShowVariant = null; g.round = 2; g._startRound(); });
log.push({ ...(await snap('round 2 start')), wall_ms: 0 });
await page.waitForTimeout(1500); log.push({ ...(await snap('round 2 t+1500ms')), wall_ms: 1500 });
fs.writeFileSync(OUT, JSON.stringify(log, null, 1));
for (const l of log) console.log(JSON.stringify(l));
await browser.close();
