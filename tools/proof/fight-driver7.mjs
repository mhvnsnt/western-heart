// fight-driver2.mjs — v2 of the phone-size video playtest (see fight-driver.mjs
// for the plan; v1 wedged). Changes from v1, all learned from the v1 run:
//  - NO page.screenshot() during the run. The v1 screenshot timed out at 30 s
//    and the browser kept working on the capture, blocking the CDP session's
//    command queue — every later evaluate hung. The VIDEO is the visual
//    record; stills are extracted from it afterwards with ffmpeg.
//  - All clicks are DOM .click() via evaluate (locator.click actionability
//    waits timed out on the busy page, even though the clicks landed).
//  - Graphics quality LOW via localStorage before load (wh_settings_v1:
//    {quality:'low'} -> pixel ratio 0.75x + shadows off, menus.js
//    applyQuality) to cut the SwiftShader load. Re-applied via evaluate
//    once window.__game exists.
//  - Full chromium build (channel 'chromium') instead of the headless shell.
//  - Every CDP call has an explicit timeout + try/catch; state is polled
//    every 5 s, not 1-2 s.
// Usage: node fight-driver2.mjs --fight 1|2
import { chromium } from 'playwright';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/western-heart-audit/proof-piece1-fixes';
const SITE = 'https://mhvnsnt.github.io/western-heart/game/';
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
// fight-driver5.mjs — v5 of the phone-size video playtest: same driver as
// fight-driver4.mjs (F3, immediate P2 confirm), rival selectable via
// --rival. Roster ids: Cain Elias is 'cainelias' (model key 'cain-elias'),
// Menajerii is 'menajerii'. Usage: node fight-driver5.mjs --rival cainelias|menajerii
const RIVALS = {
  'cainelias':  { id: 'cainelias', name: 'Cain Elias', slug: 'pantera-vs-cain-elias' },
  'cain-elias': { id: 'cainelias', name: 'Cain Elias', slug: 'pantera-vs-cain-elias' },
  'menajerii':  { id: 'menajerii', name: 'Menajerii',  slug: 'pantera-vs-menajerii' },
  // v6 (2026-11-16): the remaining packed -cdn models. `card` is the
  // select-grid match (roster id or visible name); `attire` is the
  // MODEL_URLS key to pick via the P2 pane's .attire-chip before P2 confirm.
  'yukihyo-a2': { id: 'yukihyo', card: 'yukihyo', attire: 'yukihyo-attire2', attireLabel: 'ATTIRE 2', name: 'Yukihyo A2', slug: 'pantera-vs-yukihyo-a2' },
  'yukihyo-a3': { id: 'yukihyo', card: 'yukihyo', attire: 'yukihyo-attire3', attireLabel: 'ATTIRE 3', name: 'Yukihyo A3', slug: 'pantera-vs-yukihyo-a3' },
  'dxmmii':    { id: 'dxmmii-patchwork', card: 'dxmmii', name: 'DXMMII', slug: 'pantera-vs-dxmmii' },
  'megami':    { id: 'megami', card: 'megami', name: 'Megami', slug: 'pantera-vs-megami' },
  'cyborg-x':  { id: 'cyborgx', card: 'cyborgx', name: 'Cyborg-X', slug: 'pantera-vs-cyborg-x' },
  'gashadokuro': { id: 'gashadokuro', card: 'gashadokuro', name: 'Gashadokuro', slug: 'pantera-vs-gashadokuro' },
  'king-tyrant-a1': { id: 'kingtyrant', card: 'kingtyrant', attire: 'king-tyrant-attire1', attireLabel: 'ATTIRE 1', name: 'King Tyrant A1', slug: 'pantera-vs-king-tyrant-a1' },
};
const RIVALKEY = opt('rival', 'cainelias');
const RIVAL = RIVALS[RIVALKEY];
if (!RIVAL) { console.error('unknown --rival ' + RIVALKEY + ' (want cainelias|menajerii|yukihyo-a2|yukihyo-a3|dxmmii|megami|cyborg-x|gashadokuro|king-tyrant-a1)'); process.exit(2); }
const FIGHT = 1; // always the full-check run (attack/pause/round-end/result)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const stamp = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
const events = [];
function log(msg) { const line = `[${stamp()}] ${msg}`; events.push(line); console.log(line); }

// Safe evaluate: explicit timeout, never hangs the driver forever.
// v6 note (2026-11-16): page.evaluate's { timeout } option is NOT enforced
// by this Playwright build — attempt 11's modes-warm evaluate hung 289 s
// despite a 35 s cap, then failed when the browser died. So enforce the
// timeout OURSELVES with Promise.race; on timeout return null like any
// other eval failure (every call site already handles null).
async function ev(page, fn, arg, timeoutMs = 20000) {
  try {
    let timer;
    const timeoutP = new Promise((resolve) => { timer = setTimeout(() => resolve('__EV_TIMEOUT__'), timeoutMs); });
    const r = await Promise.race([page.evaluate(fn, arg, { timeout: timeoutMs }), timeoutP]);
    clearTimeout(timer);
    if (r === '__EV_TIMEOUT__') { log('EVAL TIMEOUT after ' + timeoutMs + 'ms (evaluate option unenforced; raced)'); return null; }
    return r;
  }
  catch (e) { log('EVAL FAIL: ' + String(e.message || e).split('\n')[0].slice(0, 160)); return null; }
}

async function state(page) {
  const r = await ev(page, () => {
    const g = window.__game || {};
    const vis = (el) => !!el && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
    const tp = document.getElementById('throw-prompt');
    const rt = document.getElementById('result-title');
    return {
      screens: [...document.querySelectorAll('[id^="screen-"]')].filter((s) => s.classList.contains('active')).map((s) => s.id),
      ver: document.getElementById('mm-ver')?.textContent || '',
      selectTimer: document.getElementById('select-timer')?.textContent || '',
      p1name: document.getElementById('p1-name')?.textContent || '',
      p2name: document.getElementById('p2-name')?.textContent || '',
      timer: document.getElementById('timer')?.textContent || '',
      attackData: document.getElementById('attack-data')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 200) || '',
      throwPrompt: tp ? { visible: vis(tp), text: tp.textContent.trim().slice(0, 120) } : null,
      resultTitle: rt ? { visible: vis(rt), text: rt.textContent.trim(), scrollW: rt.scrollWidth, clientW: rt.clientWidth } : null,
      resultSub: document.getElementById('result-sub')?.textContent || '',
      roundBanner: document.getElementById('round-banner')?.textContent?.trim() || '',
      loading: document.getElementById('loading-text')?.textContent || '',
      loadingFill: document.getElementById('loading-fill')?.style.width || '',
      stageFoe: document.getElementById('stage-foe')?.textContent || '',
      stagePreview: document.getElementById('stage-preview-name')?.textContent || '',
      sel: (() => { try { const st = window.__selectScreen && window.__selectScreen._state; if (!st) return null; return { vsMode: st.vsMode || null, phase: st.phase || '', activeSide: st.activeSide || '', hlP1: st.highlight && st.highlight.p1 ? st.highlight.p1.id : null, hlP2: st.highlight && st.highlight.p2 ? st.highlight.p2.id : null, lkP1: st.locked && st.locked.p1 ? st.locked.p1.id : null, lkP2: st.locked && st.locked.p2 ? st.locked.p2.id : null }; } catch (_) { return null; } })(),
      game: { running: !!g.running, paused: !!g.paused, roundState: g.roundState || '', timer: typeof g.timer === 'number' ? +g.timer.toFixed(2) : g.timer, p1hp: g.p1 && typeof g.p1.hp === 'number' ? +g.p1.hp.toFixed(1) : null, p2hp: g.p2 && typeof g.p2.hp === 'number' ? +g.p2.hp.toFixed(1) : null, wallElapsed: typeof g._roundWallElapsed === 'number' ? +g._roundWallElapsed.toFixed(1) : null },
    };
  });
  return r || { game: {} };
}

async function clickDom(page, fn, label) {
  const r = await ev(page, fn, undefined, 20000);
  log(`DOM click [${label}] -> ${JSON.stringify(r)}`);
  return r;
}

async function waitScreen(page, id, timeoutMs, label) {
  const t = Date.now();
  while (Date.now() - t < timeoutMs) {
    const s = await state(page);
    if (s.screens && s.screens.includes(id)) { log(`screen ${id} active (${label})`); return true; }
    await sleep(5000);
  }
  log(`TIMEOUT waiting for screen ${id} (${label})`);
  return false;
}

// v5 note 2 (2026-11-16): the CHOOSE FIGHTERS click is a COIN FLIP per page
// load — 5 of 10 loads navigated (Cain x3, probe-select 1, probe-modes2),
// 5 never did (Menajerii x3, probe-select 2, probe-modes), re-clicks sharing
// the same page state never helped. Mechanism (measured from live main.js):
// the button is data-action="mode-versus" -> delegated router ->
// getModes() -> lazy.modes() dynamic import -> new ModeController() ->
// startMode('versus'). A rejection shows a 3 s menuFail toast ("Could not
// load VERSUS — tap again"); a hung import never resolves and shows
// nothing. window.__modes flips true only when the controller constructs.
// This poll watches all three signals (screen, __modes, toast) so a
// failing run says WHICH it was: toast = import/constructor threw,
// no-toast + __modes false = promise still pending.
async function waitSelectDiagnosed(page, timeoutMs) {
  const t = Date.now();
  let modesSeen = false, toastSeen = null;
  while (Date.now() - t < timeoutMs) {
    const d = await ev(page, () => {
      const toasts = [...document.querySelectorAll('body > div')].filter((x) => /Could not load/.test(x.textContent || '')).map((x) => x.textContent.trim().slice(0, 80));
      const screens = [...document.querySelectorAll('[id^="screen-"]')].filter((x) => x.classList.contains('active')).map((x) => x.id);
      return { modes: !!window.__modes, toasts, select: screens.includes('screen-select') };
    }, undefined, 10000);
    if (d) {
      if (d.modes && !modesSeen) { modesSeen = true; log('DIAGNOSIS: window.__modes became true (ModeController constructed)'); }
      if (d.toasts.length && !toastSeen) { toastSeen = d.toasts[0]; log(`DIAGNOSIS: menuFail toast seen: "${toastSeen}" (getModes rejected — import or constructor threw)`); }
      if (d.select) { log(`DIAGNOSIS: screen-select active; __modes=${d.modes}; toast=${toastSeen ? 'seen' : 'none'}`); return true; }
    }
    await sleep(2000);
  }
  log(`DIAGNOSIS: timeout — __modes ever true=${modesSeen}; toast=${toastSeen ? '"' + toastSeen + '"' : 'NONE SEEN (promise still pending, no rejection)'}`);
  return false;
}

// One full navigation attempt on a FRESH page load: goto -> menu -> VERSUS
// -> 1V1 -> vssetup -> CHOOSE FIGHTERS -> screen-select. Returns true iff
// screen-select activates. A fresh load re-rolls the coin flip; re-clicks
// on the same load never helped, so this function does ONE click per load.
async function reachSelect(page) {
  await page.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 120000 });
  let menuOk = false;
  for (let i = 0; i < 36; i++) {
    const s = await state(page);
    if (s.screens && s.screens.includes('screen-menu')) { log(`menu active. footer: "${s.ver}"`); menuOk = true; break; }
    await sleep(5000);
  }
  if (!menuOk) { log('WARNING: menu never became active'); return false; }
  await ev(page, () => {
    try {
      const g = window.__game;
      if (g && g.arena && g.arena.renderer) {
        g.arena.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 0.75));
        g.arena.renderer.shadowMap.enabled = false;
        return 'low applied, dpr=' + g.arena.renderer.getPixelRatio();
      }
      return 'game/arena not ready yet';
    } catch (e) { return 'apply FAIL ' + String(e).slice(0, 100); }
  });
  await clickDom(page, () => {
    const b = [...document.querySelectorAll('button.mm-item')].find((x) => /VERSUS/i.test(x.textContent || ''));
    if (!b) return 'no versus item';
    b.click(); return 'clicked ' + b.textContent.trim().slice(0, 40);
  }, 'menu -> versus submenu');
  await sleep(3000);
  await clickDom(page, () => {
    const b = [...document.querySelectorAll('button')].find((x) => /1V1 VERSUS/i.test(x.textContent || ''));
    if (!b) return 'no 1v1 button';
    b.click(); return 'clicked 1V1 VERSUS';
  }, 'versus -> 1v1');
  if (!await waitScreen(page, 'screen-vssetup', 30000, 'versus setup')) return false;
  await sleep(2000);
  const stageBtn = await ev(page, () => {
    const b = [...document.querySelectorAll('button')].find((x) => /stage/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
    return b ? { id: b.id || '', text: b.textContent.trim().slice(0, 60) } : null;
  });
  if (stageBtn) {
    log(`Stage SELECT button found: ${JSON.stringify(stageBtn)} — clicking`);
    await clickDom(page, () => {
      const b = [...document.querySelectorAll('button')].find((x) => /stage/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
      if (!b) return 'gone';
      b.click(); return 'clicked stage select';
    }, 'stage select');
    await sleep(3000);
    const after = await state(page);
    log(`after Stage SELECT click: screens=${JSON.stringify(after.screens)}`);
  } else log('Stage SELECT button: NOT FOUND on vssetup (no button matching /stage/i)');
  // v5 note 3 (2026-11-16): WARM THE MODES IMPORT BEFORE CLICKING. The
  // click hangs when lazy.modes()'s dynamic import never settles (attempt
  // 4/5 diagnosis: __modes false, no toast = promise pending, no
  // rejection). The import is warmed by the game's own requestIdleCallback,
  // which starves under SwiftShader + video-encoding CPU load — and this
  // VM is currently at load 15-17 from other lanes' Blender/gh work.
  // Warm it explicitly here: the same module-map entry the click uses,
  // so a resolved warm means the click's import is a cache hit. If the
  // warm hangs past its 30 s cap, fail this load fast and let the caller
  // reload instead of clicking into a hung promise.
  const warm = await ev(page, async () => {
    const t = performance.now();
    try {
      const m = await import('./js/modes.js');
      return { ok: true, keys: Object.keys(m).length, ms: Math.round(performance.now() - t) };
    } catch (e) { return { ok: false, error: String(e).slice(0, 120), ms: Math.round(performance.now() - t) }; }
  }, undefined, 35000);
  log(`modes import warm: ${JSON.stringify(warm)}`);
  if (!warm || !warm.ok) { log('modes import warm FAILED/HUNG — failing this load, caller reloads'); return false; }
  await clickDom(page, () => {
    const b = [...document.querySelectorAll('button')].find((x) => /fighter/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
    if (!b) return 'no fighter button';
    b.click(); return 'clicked ' + b.textContent.trim().slice(0, 50);
  }, 'vssetup -> select (one click, this load)');
  return await waitSelectDiagnosed(page, 25000);
}

// v7 (2026-11-16): relaunch-on-dead-browser. Attempt 11 died in the NAV
// phase because the driver reuses ONE browser across its 3 fresh loads —
// once the browser itself dies, all 3 attempts fail on the dead page.
// launchSession() builds a fresh browser+context+page; the NAV loop
// relaunches whenever the browser is disconnected or the page is closed,
// so each NAV attempt gets a LIVE browser. A mid-fight browser death
// still ends THIS invocation (the fight state is lost with the page) —
// the caller re-invokes the driver for a fresh attempt.
const consoleErrs = [];
const cdnFetches = [];
async function launchSession() {
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chromium', args: ['--disable-http2'], proxy: { server: 'http://127.0.0.1:18081' } });
  } catch (e) {
    log('full chromium launch failed, falling back to headless shell: ' + e.message.split('\n')[0]);
    browser = await chromium.launch({ headless: true, args: ['--disable-http2'], proxy: { server: 'http://127.0.0.1:18081' } });
  }
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1, ignoreHTTPSErrors: true,
    recordVideo: { dir: OUT, size: { width: 390, height: 844 } },
  });
  // Graphics LOW before anything loads (wh_settings_v1, menus.js).
  await context.addInitScript(() => {
    try { localStorage.setItem('wh_settings_v1', JSON.stringify({ quality: 'low', muted: true, hints: false })); } catch (_) {}
  });
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') consoleErrs.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => consoleErrs.push('PAGEERROR: ' + String(e).slice(0, 200)));
  page.on('requestfailed', (r) => consoleErrs.push('REQFAIL: ' + r.url().slice(0, 120) + ' ' + (r.failure()?.errorText || '')));
  // Proof point: record every -cdn.glb fetch (status + URL) so the report can
  // say exactly which packed model file the game actually requested.
  page.on('response', (r) => { if (/-cdn\.glb/.test(r.url())) { cdnFetches.push(r.url()); log(`CDN FETCH ${r.status()} ${r.url().slice(-100)}`); } });
  return { browser, context, page };
}

async function main() {
  let { browser, context, page } = await launchSession();

  const rival = RIVAL.id;
  const rivalName = RIVAL.name;
  const SLUG = RIVAL.slug;
  log(`=== FIGHT v5: Pantera (P1) vs ${rivalName} (P2) — live site, 390x844, LOW quality, video ON, no in-run screenshots ===`);
  // Navigation with reload-retry: the CHOOSE FIGHTERS click is a coin flip
  // per page load (5/10 loads navigated; re-clicks on the same load never
  // helped). Up to 3 fresh loads; each re-rolls it. Video keeps recording
  // across reloads in the same context.
  let selectActive = false;
  for (let load = 1; load <= 3 && !selectActive; load++) {
    // v7: each NAV attempt needs a LIVE browser. If the previous attempt
    // killed the browser (attempt 11: modes-warm hang, then dead page),
    // relaunch fresh instead of retrying on the corpse.
    if (!browser.isConnected() || page.isClosed()) {
      log(`NAV attempt ${load}: browser dead (connected=${browser.isConnected()} pageClosed=${page.isClosed()}) — relaunching fresh browser`);
      try { await browser.close(); } catch (_) {}
      ({ browser, context, page } = await launchSession());
      log(`NAV attempt ${load}: relaunched fresh browser`);
    }
    log(`NAV attempt ${load}/3 (fresh page load)`);
    try {
      selectActive = await reachSelect(page);
    } catch (e) {
      // A goto/evaluate timeout on one load must not kill the driver —
      // the next fresh load re-rolls the navigation coin flip.
      log(`NAV attempt ${load} threw (will retry): ${String(e.message || e).split('\n')[0].slice(0, 160)}`);
      selectActive = false;
    }
    if (!selectActive) log(`NAV attempt ${load}: screen-select never activated`);
  }
  if (!selectActive) {
    log('NAV FAILED: screen-select never activated in 3 fresh loads — screens=' + JSON.stringify((await state(page)).screens));
    const vp = await page.video().path().catch(() => null);
    await context.close(); await browser.close();
    fs.writeFileSync(`${OUT}/f3-${SLUG}-events.log`, events.join('\n') + '\n');
    console.log('DRIVER DONE (nav failed) video was: ' + vp);
    return;
  }
  log('CAPTURE STATE: select screen reached, video recording (gameplay follows)');
  await sleep(2000);
  const grid = await ev(page, () => {
    const cards = [...document.querySelectorAll('#char-grid [data-id], #char-grid [data-fighter], #char-grid .char-card, #char-grid button')];
    return cards.map((c) => ({ id: c.dataset.id || c.dataset.fighter || '', text: (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) })).slice(0, 80);
  });
  log(`char grid cards (${(grid || []).length}): ` + JSON.stringify((grid || []).filter((c) => /pantera|cainelias|menajerii/i.test(c.id + ' ' + c.text))));
  const cardFor = async (name) => ev(page, (nm) => {
    const cards = [...document.querySelectorAll('#char-grid [data-id], #char-grid [data-fighter], #char-grid .char-card, #char-grid button')];
    const c = cards.find((x) => new RegExp(nm, 'i').test((x.dataset.id || '') + ' ' + (x.textContent || '')));
    if (!c) return false;
    c.click(); return true;
  }, name);

  // FORMAT FIRST (measured live code, select-screen.js: versus always starts
  // at the format submenu; card clicks are IGNORED until 1V1 FIGHT is chosen,
  // and cursorFighter() returns null until then, so the timer just restarts).
  const fmt = await ev(page, () => {
    const b = document.querySelector('.vs-format-btn[data-format="solo"]') || [...document.querySelectorAll('button')].find((x) => /1V1 FIGHT/i.test(x.textContent || ''));
    if (!b) return 'no 1v1 button';
    b.click(); return 'clicked 1V1 FIGHT';
  });
  log('format -> ' + JSON.stringify(fmt));
  await sleep(1500);
  let s = await state(page);
  log(`after format: sel=${JSON.stringify(s.sel)} selectTimer="${s.selectTimer}"`);

  // P1: click Pantera (highlight), then CONFIRM to lock P1.
  log('P1: clicking Pantera card');
  log('pantera click -> ' + (await cardFor('pantera')));
  await sleep(1500);
  s = await state(page);
  log(`after P1 Pantera click: sel=${JSON.stringify(s.sel)}`);
  await clickDom(page, () => {
    const b = [...document.querySelectorAll('button')].find((x) => /confirm/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
    if (!b) return 'no confirm';
    b.click(); return 'clicked confirm (lock P1)';
  }, 'select confirm P1');
  await sleep(1500);
  s = await state(page);
  log(`after P1 confirm: sel=${JSON.stringify(s.sel)}`);

  // P2: click rival card (highlight only — do NOT confirm).
  const rivalCard = RIVAL.card || rival;
  log(`P2: clicking ${rivalName} card (cursor move; do NOT confirm)`);
  log(`${rivalCard} click -> ` + (await cardFor(rivalCard)));
  await sleep(1500);
  s = await state(page);
  log(`after P2 ${rivalName} click: sel=${JSON.stringify(s.sel)} selectTimer="${s.selectTimer}"`);
  if (RIVAL.attire) {
    // Attire fight: pick the attire via the P2 pane's .attire-chip BEFORE
    // confirming P2. Pane is #pane-p2 (plateEls('p2')); P1's chips are
    // disabled once P1 is locked, so scope to pane-p2 only.
    const chip = await ev(page, (lab) => {
      const pane = document.getElementById('pane-p2');
      if (!pane) return { found: false, why: 'no pane-p2' };
      const chips = [...pane.querySelectorAll('.attire-chip')];
      const c = chips.find((x) => new RegExp(lab, 'i').test(x.textContent || ''));
      if (!c) return { found: false, chips: chips.map((x) => x.textContent.trim().slice(0, 50)) };
      const wasOn = c.classList.contains('on');
      c.click();
      return { found: true, label: c.textContent.trim().slice(0, 60), disabled: c.disabled, wasOn };
    }, RIVAL.attireLabel);
    log(`attire chip [${RIVAL.attireLabel}] -> ${JSON.stringify(chip)}`);
    await sleep(2500);
    const att = await ev(page, () => {
      const pane = document.getElementById('pane-p2');
      if (!pane) return null;
      return {
        on: [...pane.querySelectorAll('.attire-chip.on')].map((x) => x.textContent.trim().slice(0, 60)),
        style: pane.querySelector('.pane-style')?.textContent?.trim().slice(0, 120) || '',
        state: pane.dataset.attireState || '',
      };
    });
    log(`attire after click: ${JSON.stringify(att)} (want model ${RIVAL.attire})`);
    s = await state(page);
    log(`after attire: sel=${JSON.stringify(s.sel)}`);
  }

  if (FIGHT === 1) {
    // CHECK 1 SKIPPED BY DESIGN (F2 finding): waiting out the P2 timer BREAKS
    // the fight load (T3 preload batch hangs at ~106 s page age). Headless timer
    // also throttles, so expiry is untestable here; the headed Nov 8 re-test
    // PASSED expiry. Confirm P2 immediately instead.
    log('CHECK 1: SKIPPED (timer wait breaks load; headed Nov 8 PASSED) - confirming P2 now');
    await clickDom(page, () => {
      const b = [...document.querySelectorAll('button')].find((x) => /confirm/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
      if (!b) return 'no confirm';
      b.click(); return 'clicked confirm (lock P2, fight 1)';
    }, 'select confirm P2 (fight 1)');
    await waitScreen(page, 'screen-stage', 30000, 'stage (fight 1)');
    s = await state(page);
    log(`after P2 confirm: sel=${JSON.stringify(s.sel)}`);
  } else {
    // Fight 2: P1 locked, P2 highlighted — confirm P2 quickly, observe pose.
    await clickDom(page, () => {
      const b = [...document.querySelectorAll('button')].find((x) => /confirm/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
      if (!b) return 'no confirm';
      b.click(); return 'clicked confirm (lock P2, fight 2)';
    }, 'select confirm (fight 2)');
    await waitScreen(page, 'screen-stage', 30000, 'stage (fight 2)');
    s = await state(page);
    log(`after P2 confirm: sel=${JSON.stringify(s.sel)}`);
  }
  await sleep(2000);
  s = await state(page);
  log(`stage screen: stageFoe="${s.stageFoe}" preview="${s.stagePreview}"`);
  const stagePicked = await ev(page, () => {
    const cards = [...document.querySelectorAll('.stage-card, #stage-grid [data-id], #stage-grid button')];
    const c = cards.find((x) => /shrine/i.test((x.dataset.id || '') + ' ' + (x.textContent || '')));
    if (c) { c.click(); return (c.dataset.id || '') + ' | ' + (c.textContent || '').trim().slice(0, 40); }
    return null;
  });
  log('shrine card click -> ' + JSON.stringify(stagePicked));
  await sleep(1000);
  await clickDom(page, () => {
    const b = [...document.querySelectorAll('button')].find((x) => /confirm/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
    if (!b) return 'no confirm';
    b.click(); return 'clicked stage confirm';
  }, 'stage confirm');

  log('waiting for fight load (game.running), up to 300 s...');
  const loadStart = Date.now();
  let fightStarted = false;
  let lastLoad = '';
  while (Date.now() - loadStart < 300000) {
    s = await state(page);
    if (s.game.running && s.game.roundState) { fightStarted = true; break; }
    const lt = ((s.loading || '') + ' ' + (s.loadingFill || '')).trim();
    if (lt && lt !== lastLoad) { log(`loading: ${lt}`); lastLoad = lt; }
    await sleep(5000);
  }
  log(`LOAD: fightStarted=${fightStarted} after ${((Date.now() - loadStart) / 1000).toFixed(1)}s`);
  s = await state(page);
  log(`fight start state: p1="${s.p1name}" p2="${s.p2name}" roundState=${s.game.roundState} timer=${s.game.timer}`);
  if (!fightStarted) {
    log('LOAD FAILED: fight never started — screens=' + JSON.stringify(s.screens) + ' loading="' + s.loading + '"');
    const vp = await page.video().path().catch(() => null);
    await context.close(); await browser.close();
    fs.writeFileSync(`${OUT}/f3-${SLUG}-events.log`, events.join('\n') + '\n');
    console.log('DRIVER DONE (load failed) video was: ' + vp);
    return;
  }
  log(`CHECK 2: HUD p1="${s.p1name}" p2="${s.p2name}" (want PANTERA vs ${rivalName.toUpperCase()})`);
  let deadCount = 0;
  for (let i = 0; i < 24; i++) {
    s = await state(page);
    // v6 note (2026-11-16): attempt 9's browser died mid-fight (~390 s) with
    // no OOM — the page just closed. state() then returns {game:{}} forever
    // and the later keyboard.* calls throw. Bail out fast and clean instead.
    if (!s || !s.game || typeof s.game.roundState === 'undefined') {
      deadCount++;
      log(`roundState wait: page state unreadable (${deadCount}/3)`);
      if (deadCount >= 3) {
        log('BROWSER DIED mid-fight (page closed, cause unknown — no OOM seen) — aborting run');
        const vp2 = await page.video().path().catch(() => null);
        log('video was: ' + vp2);
        fs.writeFileSync(`${OUT}/f3-${SLUG}-events.log`, events.join('\n') + '\n');
        await browser.close().catch(() => {});
        console.log('DRIVER DONE (browser died)');
        return;
      }
      await sleep(5000);
      continue;
    }
    deadCount = 0;
    if (s.game.roundState === 'fight') break;
    await sleep(5000);
  }
  log(`roundState=${s.game.roundState} timer=${s.game.timer} — fighting`);
  let throwSeen = false;
  const watchThrow = async () => {
    const st = await state(page);
    if (st.throwPrompt && st.throwPrompt.visible) {
      throwSeen = true;
      log(`THROW PROMPT VISIBLE: "${st.throwPrompt.text}"`);
    }
    return st;
  };

  if (FIGHT === 1) {
    log('attack phase: approaching + striking J/K');
    await page.keyboard.down('KeyD');
    await sleep(2000);
    await page.keyboard.up('KeyD');
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press(i % 2 ? 'KeyK' : 'KeyJ');
      await sleep(500);
      if (i === 4) { await page.keyboard.down('KeyD'); await sleep(800); await page.keyboard.up('KeyD'); }
      await watchThrow();
    }
    s = await state(page);
    log(`CHECK 4: attack-data="${s.attackData}" p1hp=${s.game.p1hp} p2hp=${s.game.p2hp}`);
    log('pressing L (surge) to test the fail cue');
    await page.keyboard.press('KeyL');
    await sleep(1500);
    s = await state(page);
    log(`after L: attack-data="${s.attackData}"`);
    await page.keyboard.press('KeyU');
    await sleep(1000);
    await watchThrow();

    log('CHECK 6: opening pause (Escape)');
    await page.keyboard.press('Escape');
    await sleep(2000);
    s = await state(page);
    log(`paused=${s.game.paused} screens=${JSON.stringify(s.screens)}`);
    const pauseBtns = await ev(page, () => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      return [...document.querySelectorAll('button')].filter(vis).map((b) => ({ id: b.id || '', text: (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) }));
    });
    log('BUTTONS[pause-menu]: ' + JSON.stringify(pauseBtns));
    const clothBtn = await ev(page, () => {
      const b = document.getElementById('wh-clothing') || [...document.querySelectorAll('button')].find((x) => /cloth/i.test(x.textContent || ''));
      if (!b) return null;
      b.click(); return { id: b.id || '', text: (b.textContent || '').trim().slice(0, 40) };
    });
    log('CLOTHING click -> ' + JSON.stringify(clothBtn));
    await sleep(3000);
    const clothState = await ev(page, () => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const panels = [...document.querySelectorAll('[id*="cloth" i], [class*="cloth" i]')].filter(vis).map((e) => ({ id: e.id || '', cls: (e.className || '').toString().slice(0, 40), text: (e.textContent || '').trim().slice(0, 80) }));
      return { panels, paused: !!window.__game?.paused };
    });
    log('CHECK 6 RESULT after CLOTHING click: ' + JSON.stringify(clothState));
    let resumed = false;
    await clickDom(page, () => {
      const b = [...document.querySelectorAll('button')].find((x) => /^\s*back\s*$/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
      if (!b) return 'no BACK';
      b.click(); return 'clicked BACK';
    }, 'pause back');
    await sleep(1500);
    s = await state(page);
    if (!s.game.paused) resumed = true;
    if (!resumed) {
      await clickDom(page, () => {
        const b = [...document.querySelectorAll('button')].find((x) => /cancel|resume/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
        if (!b) return 'no CANCEL/RESUME';
        b.click(); return 'clicked ' + b.textContent.trim().slice(0, 30);
      }, 'pause resume');
      await sleep(1500);
      s = await state(page);
      resumed = !s.game.paused;
    }
    log(`CHECK 6 resume: resumed=${resumed} paused=${s.game.paused} roundState=${s.game.roundState}`);

    log('CHECK 8: going passive (hold block + retreat) to reach 00...');
    const t8 = Date.now();
    let roundOver = false;
    while (Date.now() - t8 < 240000) {
      s = await state(page);
      if (s.game.roundState === 'over') { roundOver = true; break; }
      if (s.game.roundState === 'fight') log(`round: t=${s.game.timer} wall=${s.game.wallElapsed} p1hp=${s.game.p1hp} p2hp=${s.game.p2hp}`);
      await watchThrow();
      await page.keyboard.down('Space');
      await sleep(5000);
      await page.keyboard.up('Space');
      await page.keyboard.down('ArrowLeft');
      await sleep(2000);
      await page.keyboard.up('ArrowLeft');
      await watchThrow();
    }
    s = await state(page);
    log(`CHECK 8 RESULT: roundOver=${roundOver} roundState=${s.game.roundState} timer=${s.game.timer} banner="${s.roundBanner}" p1hp=${s.game.p1hp} p2hp=${s.game.p2hp}`);
    await sleep(5000);
    log(`camera-after-00: roundState=${(await state(page)).game.roundState}`);

    log('rounds 2-3: staying passive to reach the result screen...');
    let matchOver = false;
    const tM = Date.now();
    while (Date.now() - tM < 420000) {
      s = await state(page);
      if (s.screens && s.screens.includes('screen-result')) { matchOver = true; break; }
      if (s.game.roundState === 'fight') {
        await page.keyboard.down('Space');
        await sleep(4000);
        await page.keyboard.up('Space');
        await page.keyboard.down('ArrowLeft');
        await sleep(2000);
        await page.keyboard.up('ArrowLeft');
      } else await sleep(5000);
      await watchThrow();
    }
    s = await state(page);
    log(`CHECK 7 RESULT: matchOver=${matchOver} title=${JSON.stringify(s.resultTitle)} sub="${s.resultSub}"`);
    log(`CHECK 5 (throw prompt) overall: seen=${throwSeen}`);
    await clickDom(page, () => {
      const b = [...document.querySelectorAll('button')].find((x) => /main menu/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0);
      if (!b) return 'no MAIN MENU';
      b.click(); return 'clicked MAIN MENU';
    }, 'result -> main menu');
    await sleep(2000);
    s = await state(page);
    log(`back at menu: screens=${JSON.stringify(s.screens)} footer="${s.ver}"`);
  } else {
    log('observing King Tyrant: striking + watching his pose/animation for ~60 s');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.down('KeyD'); await sleep(800); await page.keyboard.up('KeyD');
      await page.keyboard.press(i % 2 ? 'KeyK' : 'KeyJ');
      await sleep(1500);
      s = await state(page);
      log(`kt t+${i * 2}s: roundState=${s.game.roundState} timer=${s.game.timer} p1hp=${s.game.p1hp} p2hp=${s.game.p2hp}`);
      if (s.game.roundState === 'over') break;
      await watchThrow();
    }
    s = await state(page);
    log(`King Tyrant end: roundState=${s.game.roundState} p2hp=${s.game.p2hp} (hp dropping = taking damage, alive in the fight)`);
  }

  const videoPath = await page.video().path().catch(() => null);
  await context.close();
  await browser.close();
  if (videoPath && fs.existsSync(videoPath)) {
    const want = `${OUT}/f3-${SLUG}.webm`;
    try { fs.renameSync(videoPath, want); log('renamed video -> ' + want); } catch (e) { log('rename FAIL: ' + e.message); }
  } else log('video path missing: ' + videoPath);
  fs.writeFileSync(`${OUT}/f3-${SLUG}-events.log`, events.join('\n') + '\n');
  log('CONSOLE ERRORS (' + consoleErrs.length + '):');
  consoleErrs.slice(0, 25).forEach((e) => log('  ' + e));
  fs.writeFileSync(`${OUT}/f3-${SLUG}-console-errors.log`, consoleErrs.join('\n') + '\n');
  log('CDN FETCHES (' + cdnFetches.length + '):');
  [...new Set(cdnFetches)].forEach((u) => log('  ' + u));
  console.log('DRIVER DONE fight ' + SLUG);
}
main().catch((e) => { console.error('DRIVER FAILED: ' + (e.stack || e.message)); process.exit(1); });
