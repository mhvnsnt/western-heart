// T7 SHOW CLIP probe (2026-12-09, Pantera STEP6): round intro (kg_s00..kg_s04) or win pose (kg_w00 / kg_w01).
// SHOW=intro:<i> puts the game back in its round-1 'intro' state and calls the game's own playIntroPose on both
// fighters (window.__whSkipIntroPoses = false, __whShowVariant picks the variant); SHOW=win:<i> enters Pantera's
// victory state. On every virtual frame it dumps every bone's world position, the root, the lean (visual travel)
// offset, the running show clip (name, time) and a HUD-off side-camera shot (POSE_SHOTS=1, every SHOT_EVERY frames).
// usage: SHOW=intro:0 node pantera-show-probe.mjs <out.json>
import { launch, startFight, frame } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; const [KIND, IDX] = (process.env.SHOW || 'intro:0').split(':');
const EVERY = +(process.env.SHOT_EVERY || 1);
const S = { dist: +(process.env.CAM_DIST || 5.2), yaw: +(process.env.CAM_YAW || 0), height: 1.3 };
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, 'pantera', process.env.OPP || 'demonio');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f.tryAttack && f.t3show); }, null, { timeout: 90000 });
await page.waitForTimeout(8000);
for (let i = 0; i < 30; i++) await frame(page, S);
const info = await page.evaluate(([kind, idx]) => {
  const g = window.__game, f = g.p1, o = g.p2;
  window.__whSkipIntroPoses = false; window.__whShowVariant = { [kind]: +idx };
  const sp = { p1: f.root.position.x, p2: o.root.position.x };
  g.roundState = 'intro'; // the round-1 intro state: the game updates both fighters, no input, no AI
  f.vx = o.vx = 0; f.state = 'idle'; o.state = 'idle';
  let sec = 0;
  if (kind === 'intro') sec = f.playIntroPose();
  else { f._enter('victory'); const l = f.t3show.win || []; sec = l[+idx] ? l[+idx].getClip().duration : 0; }
  return { sec, spawn: sp, variants: { intro: (f.t3show.intro || []).length, win: (f.t3show.win || []).length }, anim: f.showAnim,
    clip: f._show && f._show.action.getClip().name, state: f.state };
}, [KIND, IDX]);
console.log(JSON.stringify(info));
const body = () => page.evaluate(() => { const g = window.__game, f = g.p1;
  const s = f._show; const a = s && s.action;
  const clips = []; if (f._t3current) { const c = f._t3current; clips.push([c.getClip().name, +c.time.toFixed(4), +c.getEffectiveWeight().toFixed(3)]); }
  const bones = {}; f.root.updateWorldMatrix(true, true);
  f.root.traverse((o) => { if (o.isBone) { const e = o.matrixWorld.elements; bones[o.name] = [+e[12].toFixed(4), +e[13].toFixed(4), +e[14].toFixed(4)]; } });
  return { p1: { x: +f.root.position.x.toFixed(4), z: +f.root.position.z.toFixed(4), lean: [f.lean.position.x, f.lean.position.z].map((v) => +v.toFixed(4)),
    yaw: +f.lean.rotation.y.toFixed(4), state: f.state, show: s ? { kind: s.kind, i: s.i, anim: s.anim, t: +a.time.toFixed(4), running: a.isRunning() } : null,
    current_is_show: !!(s && f._t3current === a), clips, bones }, roundState: g.roundState }; });
const rows = []; let n = 0; const total = Math.ceil((info.sec + 0.6) * 30);
for (let f = 0; f < total; f++) {
  await frame(page, S); const b = await body(); b.f = f;
  if (process.env.POSE_SHOTS && f % EVERY === 0) { await page.screenshot({ path: OUT.replace(/\.json$/, '-' + n + '.png') }); b.shot = n++; }
  rows.push(b);
}
fs.writeFileSync(OUT, JSON.stringify({ show: process.env.SHOW, info, rows }));
const shown = rows.filter((r) => r.p1.current_is_show).length;
console.log(process.env.SHOW, 'rows', rows.length, 'shots', n, 'show frames', shown, 'anim', info.anim, 'lean0', JSON.stringify(rows[0].p1.lean), 'leanEnd', JSON.stringify(rows[rows.length - 1].p1.lean));
await browser.close();
