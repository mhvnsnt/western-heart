// menu-art: main-menu art drafts proof (branch godwithin/wiring-20261126).
// iPhone-13 profile (hasTouch, 390x844). Serve the repo root on $WH_URL
// (default http://127.0.0.1:8811). Run: node test/e2e/menu-art.e2e.mjs [shotsDir]
// 1) fresh page: catch the boot loading overlay early (00-loading.png —
//    push 1 is the BASELINE: no loading art yet, the hero key art lands
//    in push 2 and this shot proves the before/after)
// 2) bare menu: hero + brand + rail (01-menu-hero.png)
// 3) each rail submenu in turn: every card that carries an img must
//    have actually loaded it (naturalWidth > 0 — a 404 hides via
//    onerror and the card would silently fall back to the text-only
//    look, so the load check is the gate, not the shot alone). Cards
//    with no img yet are the ones awaiting generated art in push 2 —
//    logged as PENDING, not failures. One shot per submenu at the top
//    and one scrolled to the bottom so every card is visible in at
//    least one shot.
// Push 2 extends this with the window checks (OPTIONS / RECORDS
// dialogs, HOW TO PLAY panel) once their art headers exist.
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.WH_URL || 'http://127.0.0.1:8811';
const SHOTS = process.argv[2] || 'menu-art-shots';
fs.mkdirSync(SHOTS, { recursive: true });
const fails = [];
const b = await chromium.launch();

// Expected art counts per submenu in push 1 (repo art only).
// TREASURE / TRAINING / GUNGAKU / GALLERY / JUKEBOX / OPTIONS carry
// no img until their generated pieces land in push 2.
const EXPECTED_ART = {
  story: 4, versus: 2, online: 3, arcade: 4,
  sidegames: 2, training: 0, collection: 1, options: 3,
};
const RAILS = ['story', 'versus', 'online', 'arcade', 'sidegames', 'training', 'collection', 'options'];

const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 300)));

// 1) Loading overlay, caught early on a fresh page.
try {
  await p.goto(BASE + '/game/index.html?roster=all');
  await p.waitForTimeout(900);
  const loadingUp = await p.evaluate(() => {
    const l = document.getElementById('loading');
    return !!l && !l.classList.contains('hidden') && getComputedStyle(l).display !== 'none';
  });
  console.log('loading: overlay up at 900ms:', loadingUp);
  await p.screenshot({ path: `${SHOTS}/00-loading.png` });
} catch (e) { fails.push('loading shot: ' + e.message.split('\n')[0]); }

// 2) Bare menu: hero + brand + rail.
try {
  // Tekken title flow (menu-flow-t7, landed on main Dec 2026): PRESS START
  // covers the menu until a tap/key — tap it like a player first
  // (mirrors menu-touch.e2e.mjs boot; 2027-01-01 forward-merge fix).
  try {
    await p.waitForSelector('#screen-title.active', { state: 'visible', timeout: 15000 });
    await p.tap('#screen-title');
    await p.waitForTimeout(500);
  } catch { /* no title screen in this build */ }
  await p.waitForSelector('#screen-menu [data-mm]', { state: 'visible', timeout: 120000 });
  await p.waitForTimeout(5000); // past the tap-hint and failsafe timers
  await p.waitForFunction(() => !!window.__modes, null, { timeout: 120000 });
  const hero = await p.evaluate(() => {
    const bg = document.querySelector('.mm-hero-bg');
    return bg ? getComputedStyle(bg).backgroundImage : '';
  });
  console.log('hero: background-image:', hero.slice(0, 120));
  await p.screenshot({ path: `${SHOTS}/01-menu-hero.png` });
} catch (e) { fails.push('menu hero: ' + e.message.split('\n')[0]); }

// 3) One submenu at a time: assert art loaded, shoot top + bottom.
const settled = () => p.waitForFunction(() => {
  const el = document.querySelector('#mm-cards .mm-card');
  if (!el) return false;
  const r1 = el.getBoundingClientRect();
  return new Promise((res) => setTimeout(() => {
    const r2 = el.getBoundingClientRect();
    res(r1.x === r2.x && r1.y === r2.y && r1.width === r2.width && r1.height === r2.height);
  }, 300));
}, null, { timeout: 30000 });
const submenuOpen = (key) => p.waitForFunction((k) => {
  const s = document.getElementById('mm-submenu');
  const t = document.getElementById('mm-sub-title');
  return s && !s.hidden && t && t.textContent.trim() !== '' && document.querySelectorAll('#mm-cards .mm-card').length > 0;
}, key, { timeout: 60000 });
const cardArt = () => p.evaluate(() => [...document.querySelectorAll('#mm-cards .mm-card')].map((c) => {
  const img = c.querySelector('img.mm-thumb');
  return {
    t: (c.querySelector('h3')?.textContent || '').trim(),
    src: img ? img.getAttribute('src') : null,
    ok: img ? (img.complete && img.naturalWidth > 0) : null,
    portrait: img ? img.classList.contains('portrait') : false,
  };
}));

for (const [i, key] of RAILS.entries()) {
  const n = String(i + 2).padStart(2, '0');
  try {
    await p.tap(`[data-mm="${key}"]`, { timeout: 90000 });
    await submenuOpen(key);
    await settled();
    const arts = await cardArt();
    const loaded = arts.filter((a) => a.ok === true).length;
    const broken = arts.filter((a) => a.ok === false);
    const pending = arts.filter((a) => a.ok === null).map((a) => a.t);
    console.log(`${key}: ${loaded}/${arts.length} thumbs loaded; pending (no art yet): ${pending.join(', ') || 'none'}`);
    if (broken.length) fails.push(`${key}: thumb 404 / failed to load: ${broken.map((a) => `${a.t} (${a.src})`).join(', ')}`);
    if (loaded !== EXPECTED_ART[key]) fails.push(`${key}: ${loaded} thumbs loaded, expected ${EXPECTED_ART[key]} in push 1`);
    // Top shot, then scroll the last card into view and shoot the bottom.
    await p.evaluate(() => { document.querySelector('#mm-cards .mm-card')?.scrollIntoView({ block: 'start', behavior: 'instant' }); });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${SHOTS}/${n}-${key}-top.png` });
    if (arts.length > 2) {
      await p.evaluate(() => { const cs = document.querySelectorAll('#mm-cards .mm-card'); cs[cs.length - 1]?.scrollIntoView({ block: 'end', behavior: 'instant' }); });
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${SHOTS}/${n}-${key}-bottom.png` });
    }
    await p.tap('#mm-sub-back', { timeout: 90000 });
    await p.waitForFunction(() => { const s = document.getElementById('mm-submenu'); return s && s.hidden; }, null, { timeout: 30000 });
  } catch (e) { fails.push(`${key} submenu: ` + e.message.split('\n')[0]); }
}

await p.close();
await b.close();
if (fails.length) { console.error('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('PASS');
