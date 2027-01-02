// t122u: mobile touch regression test for the main menu.
// iPhone-13 profile (hasTouch, 390x844). Serve the repo root on $WH_URL
// (default http://127.0.0.1:8811). Run: node test/e2e/menu-touch.e2e.mjs [shotsDir]
// 1) every visible main-menu item is the topmost element at its centre (nothing eats taps)
// 2) same check with a boot module forced to fail (the owner's untappable case)
// 3) real taps: VERSUS -> char select -> P1 + P2 -> stage -> fight HUD
// 4) classic result-screen REMATCH (PR #1255 follow-up): a ?quick= fight runs
//    Pairing is pantera vs phantom deliberately: both models are inside CI's
//    sparse checkout (roster/pantera, and phantom BASE = roster/phantom/
//    attires/attire1/model-rerig.glb). Bruno was the first pairing and failed
//    in CI: bruno's default attire is attire2, whose GLB is outside checkout.
//    outside modes, so its result screen takes the classic fallback. KO the foe
//    twice via the __game hook (best of 3, 3s round lock), tap REMATCH, and check
//    the replayed fight is the SAME pairing — the old bug replayed selectedChar
//    vs a random enemy.
//    Announcer checks ride on the same fight: the fight-01 engine log after the
//    round opens with NO subtitle on screen (owner 2026-11-11: announcer calls
//    and combat cries are not subtitled), and the ko-01 engine log after each KO (the first head's
//    K.O.-subtitle assertion failed in CI on both KOs while Fight! passed —
//    the engine log fires in the same _speak call that sets the subtitle,
//    so it witnesses the call even if the text is later overwritten).
// Taps allow 90s: headless CI renders the live-3D select panes on software GL (~600ms frames).
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.WH_URL || 'http://127.0.0.1:8811';
const SHOTS = process.argv[2] || 'menu-touch-shots';
fs.mkdirSync(SHOTS, { recursive: true });
const fails = [];
const b = await chromium.launch();
async function page(breakModule) {
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  if (breakModule) await p.route('**/packages/creation-suite/src/parts.js', r => r.fulfill({ status: 404, body: '' }));
  // M1 core roster hides CI's checked-out light fighters; ?roster=all keeps
  // the same cards this test has always tapped (core-set.js).
  await p.goto(BASE + '/game/index.html?roster=all');
  // Tekken title flow (menu-flow-t7): PRESS START covers the menu until
  // a tap/key. Tap it like a player, then the menu items are visible.
  try {
    await p.waitForSelector('#screen-title.active', { state: 'visible', timeout: 15000 });
    await p.tap('#screen-title');
    await p.waitForTimeout(500);
  } catch { /* no title screen in this build */ }
  try {
    await p.waitForSelector('#screen-menu [data-mm]', { state: 'visible', timeout: 120000 });
  } catch (e) {
    const diag = await p.evaluate(() => ({
      ready: document.readyState,
      menu: (() => { const e = document.getElementById('screen-menu'); return e ? getComputedStyle(e).display + '/' + e.className : 'missing'; })(),
      overlays: [...document.querySelectorAll('body > div')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.id || e.className).slice(0, 12),
    })).catch(() => null);
    console.log('BOOT FAIL diag:', JSON.stringify(diag));
    await p.screenshot({ path: `${SHOTS}/00-boot-fail.png` }).catch(() => {});
    throw e;
  }
  await p.waitForTimeout(5000); // past the tap-hint and failsafe timers
  // Diagnostic: record every delegated data-action click so a dead tap can be
  // distinguished from a tap whose handler never ran.
  await p.evaluate(() => {
    window.__clicks = [];
    document.addEventListener('click', (e) => {
      const el = e.target.closest && e.target.closest('[data-action]');
      if (el) window.__clicks.push(el.dataset.action + (e.isTrusted ? ':trusted' : ':synth'));
    }, true);
  });
  p.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 300)));
  return p;
}
async function hitCheck(p, tag) {
  const items = await p.evaluate(() => [...document.querySelectorAll('#screen-menu [data-mm]')]
    .filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight; })
    .map(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { id: e.dataset.mm, h: Math.round(r.height), hit: !!t && (t === e || e.contains(t)), top: t ? (t.id || t.className || t.tagName) : null }; }));
  if (!items.length) fails.push(`${tag}: no menu items visible`);
  for (const i of items) {
    if (!i.hit) fails.push(`${tag}: ${i.id} covered by ${i.top}`);
    if (i.h < 44) fails.push(`${tag}: ${i.id} hit area ${i.h}px < 44px`);
  }
  console.log(`${tag}: ${items.length} items, ${items.filter(i => i.hit).length} tappable`);
  await p.screenshot({ path: `${SHOTS}/${tag}.png` });
}
// Smooth match proof capture (owner item 2): stepped 30fps frames +
// meta.json into SHOTS/smooth, uploaded with the shots artifact.
// Env-gated: WH_SMOOTH_CAPTURE=1 runs the full capture.
if (process.env.WH_SMOOTH_CAPTURE === '1') {
  try {
    const { runSmoothCapture } = await import('./smooth-match-capture.mjs');
    await runSmoothCapture(b, BASE, SHOTS);
  } catch (e) { fails.push('smooth capture: ' + e.message.split('\n')[0]); }
}
// Universal visual proof capture (Dec 31, Muse Fringe): marker-gated,
// actual-game frames + meta into SHOTS/universal-visual. Marker comes out
// before merge once frames are eye-checked.
if (process.env.WH_UNIVERSAL_VISUAL === '1' || fs.existsSync(new URL('./.universal-visual-on', import.meta.url))) {
  try {
    const { runUniversalVisualProof } = await import('./universal-visual-proof.e2e.mjs');
    const r = await runUniversalVisualProof(b, BASE, `${SHOTS}/universal-visual`);
    for (const f of r.fails) fails.push('universal-visual: ' + f);
  } catch (e) { fails.push('universal-visual capture: ' + e.message.split('\n')[0]); }
}
// Legacy Tekken proof capture (Jan 2 2027, Muse Fringe): marker-gated,
// actual-game frames + meta into SHOTS/legacy-tekken. Marker comes out
// before merge once frames are eye-checked.
if (process.env.WH_LEGACY_TEKKEN === '1' || fs.existsSync(new URL('./.legacy-tekken-proof-on', import.meta.url))) {
  try {
    const { runLegacyTekkenProof } = await import('./legacy-tekken-proof.e2e.mjs');
    const r = await runLegacyTekkenProof(b, BASE, `${SHOTS}/legacy-tekken`);
    for (const f of r.fails) fails.push('legacy-tekken: ' + f);
  } catch (e) { fails.push('legacy-tekken capture: ' + e.message.split('\n')[0]); }
}
let p = await page(false);
await hitCheck(p, '01-menu');
const scr = () => p.evaluate(() => ['screen-menu', 'screen-select', 'screen-stage', 'hud'].filter(id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); }));
// Tap diagnostics (2026-12-22): a bare "page.tap: Timeout" hid WHICH
// step died and why (intercepted vs unstable vs hidden) for many CI
// runs. On failure log the full Playwright call log + what is
// actually at the element's centre point, and name the selector.
const tapDiag = async (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return { sel: s, missing: true };
  const r = el.getBoundingClientRect();
  const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  const top = document.elementFromPoint(cx, cy);
  const cs = getComputedStyle(el);
  return {
    sel: s, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    centre: [Math.round(cx), Math.round(cy)], viewport: [innerWidth, innerHeight],
    top: top ? (top.id || top.className || top.tagName) : null,
    hit: !!top && (top === el || el.contains(top)),
    display: cs.display, visibility: cs.visibility, pointerEvents: cs.pointerEvents,
    opacity: cs.opacity, animation: cs.animationName, disabled: !!el.disabled,
    activeScreens: [...document.querySelectorAll('.screen.active,.t7f-screen.active')].map((e) => e.id),
  };
}, sel).catch((e) => ({ sel, diagErr: String(e).slice(0, 200) }));
const step = async (sel, want, shot, waitMs = 60000) => {
  try { await p.tap(sel, { timeout: 90000 }); }
  catch (e) {
    console.log(`TAP FAIL ${sel}:`, JSON.stringify(await tapDiag(p, sel)));
    console.log('TAP CALL LOG:\n' + String(e.message).split('\n').slice(0, 25).join('\n'));
    await p.screenshot({ path: `${SHOTS}/tap-fail.png` }).catch(() => {});
    throw new Error(`tap ${sel}: ${e.message.split('\n')[0]}`);
  }
  await p.waitForTimeout(800);
  if (want) {
    try { await p.waitForFunction((id) => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); }, want, { timeout: waitMs }); }
    catch { fails.push(`tap ${sel}: expected ${want}, on ${await scr()}`); }
  }
  if (shot) await p.screenshot({ path: `${SHOTS}/${shot}.png` });
};
try {
  // The versus flow needs modes.js (lazy). Wait for the boot warm to finish
  // it before tapping: under software GL the import and input queue are slow,
  // and a tap before __modes lands looks like a dead tap.
  await p.waitForFunction(() => !!window.__modes, null, { timeout: 120000 });
  // Versus opens the T8-style submenu (main, PR #932); its 1V1 VERSUS card
  // opens the PR #841 versus-setup screen -> choose fighters -> select.
  await step('[data-mm="versus"]', null, '02-versus-submenu');
  await step('.mm-card >> nth=0', 'screen-vssetup', '02b-vssetup');
  await step('#screen-vssetup [data-action="mode-versus"]', 'screen-select', '02-select', 180000);
  // TTT2 team battle (worker 24, PR #668): versus now asks for a battle format
  // INSIDE the select screen (1V1 FIGHT | TEAM BATTLE) before the grid is
  // tappable — the submenu overlay covers the cards until a format is chosen.
  await step('#vs-submenu [data-format="solo"]');
  // By id, not by position (2026-11-10): new selectable fighters (gyou, kai, tou) shifted the grid, and nth=2 landed on
  // a fighter whose model is outside CI's sparse checkout. pantera vs phantom are the pairing this test is built around.
  await step('.char-card[data-id="pantera"]'); await step('#confirm-fighter');
  await step('.char-card[data-id="phantom"]'); await step('#confirm-fighter', 'screen-stage', '03-stage');
  await p.tap('#confirm-stage');
  await p.waitForFunction(() => { const h = document.getElementById('hud'); return h && getComputedStyle(h).display !== 'none' && !h.classList.contains('hidden'); }, null, { timeout: 60000 });
  await p.waitForTimeout(2000); await p.screenshot({ path: `${SHOTS}/04-fight.png` });
  console.log('flow: menu -> select -> stage -> fight OK');
} catch (e) { fails.push('flow: ' + e.message.split('\n')[0]); }
try { console.log('FLOW CLICKS:', await p.evaluate(() => JSON.stringify(window.__clicks))); } catch {}
if (fails.length) console.log('FLOW FAILS:\n' + fails.join('\n'));
await p.close(); // free the flow page's 3D renderer before the second page
try {
  p = await page(true);
  await hitCheck(p, '05-menu-module-failed');
} catch (e) { fails.push('broken-module page: ' + e.message.split('\n')[0]); }
// 4) Classic result-screen REMATCH (PR #1255 follow-up, see header).
try {
  const rp = await b.newPage({ viewport: { width: 960, height: 540 } });
  rp.on('pageerror', (e) => console.log('REMATCH PAGEERROR:', String(e).slice(0, 300)));
  // ANNOUNCER: record page console text so the ko witness below can see the
  // engine's placeholder log even if the subtitle text is overwritten fast.
  const announcerLogs = [];
  rp.on('console', (m) => { try { announcerLogs.push(m.text()); } catch {} });
  const koLogCount = () => announcerLogs.filter((t) => t.includes('announcer/ko-01')).length;
  await rp.goto(BASE + '/game/index.html?quick=pantera,phantom,shrine');
  await rp.waitForFunction(() => { const g = window.__game; return g && g.roundState === 'fight' && g.p1 && g.p2; }, null, { timeout: 300000, polling: 500 });
  // ANNOUNCER: the FIGHT call fires on the intro -> fight transition. Owner 2026-11-11: no text over a fight that
  // the fight itself does not show, so announcer calls are NOT subtitled (the FIGHT! banner already shows it):
  // witness the call through the engine's placeholder log (same _speak call), and check no subtitle is up.
  try {
    for (let i = 0; i < 60 && !announcerLogs.some((t) => t.includes('announcer/fight-01')); i++) await rp.waitForTimeout(500);
    if (announcerLogs.some((t) => t.includes('announcer/fight-01'))) console.log('announcer: fight-01 call OK');
    else fails.push('announcer: fight-01 call never logged after round start');
    const sub = await rp.evaluate(() => { const e = document.getElementById('wh-voice-sub'); return e && e.classList.contains('show') ? e.textContent : null; });
    if (sub) fails.push('announcer: a subtitle is on screen during the fight: ' + sub);
  } catch (e) { fails.push('announcer: fight-01 check failed: ' + e.message.split('\n')[0]); }
  const pair = () => rp.evaluate(() => ({ p1: window.__game.p1.char.id, p2: window.__game.p2.char.id }));
  const resultVisible = () => rp.evaluate(() => { const e = document.getElementById('screen-result'); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); });
  const first = await pair();
  console.log('rematch: first fight', JSON.stringify(first));
  if (first.p1 !== 'pantera' || first.p2 !== 'phantom') fails.push(`rematch: first fight resolved to ${first.p1} vs ${first.p2}, not pantera vs phantom (model fallback — no rematch verdict possible)`);
  else {
    // KO loop: best of 3, so two KOs end the match. Zero the foe only while a
    // round is live; _endRound guards roundState === 'fight', and _startRound
    // restores hp, so a zero landing during intro/over would be lost, not harmful.
    // Waits are 300s, not 120s: the sim step is capped at 0.05s per RAF frame,
    // so on software GL the 3.0s round lock takes dozens of slow frames in
    // wall time (the first version's 120s 'fight' wait timed out between
    // rounds for exactly this reason). After each KO the loop waits for the
    // NEXT round OR the result screen — never for 'fight' unconditionally,
    // because the match-ending KO never starts another round.
    for (let round = 0; round < 3; round++) {
      if (await resultVisible()) break;
      await rp.waitForFunction(() => window.__game && window.__game.roundState === 'fight', null, { timeout: 300000, polling: 500 });
      const baseKo = koLogCount();
      await rp.evaluate(() => { window.__game.p2.hp = 0; });
      try {
        await rp.waitForFunction(() => { const g = window.__game; const e = document.getElementById('screen-result');
          return g.roundState === 'over' || (e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden')); }, null, { timeout: 300000, polling: 500 });
        // ANNOUNCER: the KO call fires in _endRound. Witness it via the engine's
        // placeholder log (fires in the same _speak call that sets the subtitle)
        // counted from before this round's KO, so a later overwrite cannot hide
        // it. On timeout, log the actual current subtitle text for diagnosis.
        if (await rp.evaluate(() => window.__game && window.__game.roundState === 'over')) {
          let koSeen = false;
          for (let i = 0; i < 60 && !koSeen; i++) {
            if (koLogCount() > baseKo) koSeen = true;
            else await rp.waitForTimeout(500);
          }
          if (koSeen) console.log(`announcer: ko-01 call OK (round ${round + 1})`);
          else {
            const cur = await rp.evaluate(() => { const l = document.querySelector('#wh-voice-sub .wh-voice-line'); return l ? l.textContent : '(no subtitle line)'; });
            console.log(`announcer: ko-01 log missing after round ${round + 1} KO; subtitle now: ${cur}`);
            fails.push(`announcer: ko-01 call never logged after round ${round + 1} KO`);
          }
        }
        await rp.waitForFunction(() => { const g = window.__game; const e = document.getElementById('screen-result');
          return g.roundState === 'fight' || (e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden')); }, null, { timeout: 300000, polling: 500 });
      } catch { fails.push(`rematch: round ${round + 1} did not settle after KO`); break; }
    }
    if (!(await resultVisible())) fails.push('rematch: result screen never appeared after 2 KOs');
    else {
      await rp.screenshot({ path: `${SHOTS}/06-result.png` });
      console.log('REMATCH DIAG:', JSON.stringify(await tapDiag(rp, '[data-action="rematch"]')));
      try { await rp.click('[data-action="rematch"]', { timeout: 60000 }); }
      catch (e) {
        console.log('REMATCH CLICK CALL LOG:\n' + String(e.message).split('\n').slice(0, 25).join('\n'));
        throw new Error(`click [data-action="rematch"]: ${e.message.split('\n')[0]}`);
      }
      await rp.waitForFunction(() => { const g = window.__game; const h = document.getElementById('hud');
        return g && g.roundState === 'fight' && h && getComputedStyle(h).display !== 'none' && !h.classList.contains('hidden'); }, null, { timeout: 300000, polling: 500 });
      const second = await pair();
      console.log('rematch: replayed fight', JSON.stringify(second));
      if (second.p1 !== 'pantera' || second.p2 !== 'phantom') fails.push(`rematch: replayed ${second.p1} vs ${second.p2}, not the pantera vs phantom just played`);
      await rp.screenshot({ path: `${SHOTS}/07-rematch-fight.png` });
      console.log('rematch: result -> REMATCH -> same pairing OK');
    }
  }
  await rp.close();
} catch (e) { fails.push('rematch: ' + e.message.split('\n')[0]); }
await b.close();
if (fails.length) { console.error('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('PASS');
