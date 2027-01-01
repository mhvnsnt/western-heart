// Pantera T7 throw state-gate probe (2026-12-04): King's b,n,f+1+2 (Thrmv_B0_01) is gated in the motbin on req 99
// 'Opponent facing Backwards'. Against a FACING opponent the press must not fire the throw (and never a T3 King pair):
// T7 reads the last press alone, so the input plays Pantera's f+1+2 row. Records attackName / attack row / states.
// usage: node pantera-throw-gate-probe.mjs <outDir> [input=b,n,f+1+2]
import { launch, startFight, frame, key, ensureDir } from './lib.mjs';
import fs from 'node:fs';
const OUT = ensureDir(process.argv[2]); const INPUT = process.argv[3] || 'b,n,f+1+2';
const DIR = { f: ['KeyD'], b: ['KeyA'], n: [] }; const BTN = { 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };
const { browser, page, errors } = await launch({ width: 960, height: 540 });
const logs = []; page.on('console', (m) => { const t = m.text(); if (/WH-THROW/i.test(t)) logs.push(t.slice(0, 300)); });
await startFight(page, 'pantera', process.env.THROW_OPP || 'demonio');
const S = { dist: 3.6, yaw: 0.25, height: 1.3 };
for (let i = 0; i < 20; i++) await frame(page, S);
await page.evaluate(() => { const g = window.__game; g.p1.root.position.x = -0.75; g.p2.root.position.x = 0.75; g.p2._bt = false; });
for (let i = 0; i < 5; i++) await frame(page, S);
for (const tok of INPUT.split(',')) {
  const m = tok.match(/^(f|b|n)?\+?([1-4](?:\+[1-4])*)?$/); const dirs = m[1] ? DIR[m[1]] : [], btns = m[2] ? m[2].split('+').map((x) => BTN[x]) : [];
  for (const k of dirs) await key(page, k, true); if (dirs.length && btns.length) await frame(page, S);
  for (const k of btns) await key(page, k, true); await frame(page, S);
  for (const k of btns) await key(page, k, false); for (const k of dirs) await key(page, k, false);
}
const seen = [];
for (let f = 0; f < 60; f++) { await frame(page, S);
  const s = await page.evaluate(() => { const a = window.__game.p1, b = window.__game.p2;
    return { name: a.attackName, row: a.attack && (a.attack.moveKey || a.attack.name), t7: !!(a.attack && a.attack.t7_throw), p1: a.state, p2: b.state, pair: !!a._throwPair }; });
  const k = JSON.stringify(s); if (!seen.length || seen[seen.length - 1].k !== k) seen.push({ f, k, ...s });
}
const res = { input: INPUT, oppBackturned: false, timeline: seen.map(({ k, ...x }) => x), logs, errors };
fs.writeFileSync(`${OUT}/gate-probe.json`, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res.timeline));
await browser.close();
