// heartmind: Heart and Mind Within brawler e2e (branch godwithin/wiring-20261126).
// iPhone-13 profile + Playwright VIDEO recording (the film) + stills.
// Serve the repo root on $WH_URL (default http://127.0.0.1:8811).
// Run: node test/e2e/heartmind.e2e.mjs [shotsDir] [videoDir]
// 1) menu -> STORY rail -> HEART AND MIND WITHIN card -> select PANTERA
//    -> confirm -> entry story beats (visible, tap-to-continue)
// 2) stage 1 THE THRESHOLD (tong-nou arena): walk the arena ON FOOT
//    (keyboard W, camera-relative) — player position is read back to
//    prove the fighter actually moves through the world
// 3) zone combat vs WH echo enemies (roster fighters as inner demons,
//    their real movesets) — attack with J/K, kills counted
// 4) stage-1 boss WARDEN if reached inside the combat budget
//    (stretch goal, logged, never a hard fail — the waves decide)
// 5) reload, same descent as TOU (second WH fighter, same stage)
// Notes: the brawler was UNREACHABLE from the menu until the 2026-11-29
// wiring (main.js getHeartmind + mode-heartmind router branch +
// confirmSelection routing) — the card tapped into nothing and the
// HeartmindController was never instantiated. This test proves the tap
// path end to end. Models load from the asset worker at runtime (same
// as the godwithin-e2e foe GLB), so no extra roster paths are needed.
// Story beats are #wh-story TAP TO CONTINUE overlays — the test taps
// through them (entry, stage-intro, boss-intro) and screenshots the
// first one so the storyline is visible in the proof.
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.WH_URL || 'http://127.0.0.1:8811';
const SHOTS = process.argv[2] || 'heartmind-shots';
const VIDEO = process.argv[3] || 'heartmind-video';
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(VIDEO, { recursive: true });
const fails = [];
const notes = [];
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, recordVideo: { dir: VIDEO, size: { width: 390, height: 844 } } });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 300)));
p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log('CONSOLE ' + m.type() + ':', m.text().slice(0, 300)); });
const visible = (id) => p.evaluate((i) => { const e = document.getElementById(i); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); }, id);
const scr = () => p.evaluate(() => ['screen-menu', 'screen-select', 'screen-stage', 'screen-stage-intro', 'screen-reincarnate', 'hud', 'wh-story'].filter((id) => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); }));
// Story-beat overlay (#wh-story): TAP TO CONTINUE, one click per beat.
const storyShowing = () => p.evaluate(() => { const o = document.getElementById('wh-story'); return !!o && o.classList.contains('show'); });
const storyText = () => p.evaluate(() => ({ kicker: document.querySelector('#wh-story .wh-story-kicker')?.textContent || '', name: document.querySelector('#wh-story .wh-story-name')?.textContent || '', text: document.querySelector('#wh-story .wh-story-text')?.textContent || '' }));
async function tapThroughBeats(maxBeats = 12, shotPath = null) {
  let tapped = 0;
  for (let i = 0; i < maxBeats; i++) {
    if (!(await storyShowing())) break;
    if (i === 0 && shotPath) await p.screenshot({ path: shotPath });
    const t = await storyText();
    console.log(`beat ${i + 1}: [${t.kicker}] ${t.name} — ${(t.text || '').slice(0, 90)}`);
    await p.evaluate(() => document.getElementById('wh-story').click());
    tapped++;
    await p.waitForTimeout(400);
  }
  return tapped;
}
const brawlerState = () => p.evaluate(() => {
  const g = window.__game;
  const br = g && g.brawler;
  if (!br) return null;
  const pos = br.player ? { x: +br.player.root.position.x.toFixed(2), z: +br.player.root.position.z.toFixed(2) } : null;
  return {
    state: br.state, stage: br.stageIdx, zone: br.zoneState,
    pos, kills: br.stats.kills, enemies: br.enemies.length,
    enemyKinds: br.enemies.map((e) => (e.ai && e.ai.kind) || '?'),
    enemyNames: br.enemies.map((e) => (e.fighter && e.fighter.char && e.fighter.char.name) || '?'),
    bossPhase: br._bossPhase || null,
  };
});

async function descend(fighterId, tag) {
  // Menu -> STORY rail -> HEART AND MIND WITHIN card -> select -> confirm.
  await p.goto(BASE + '/game/index.html?roster=all');
  await p.waitForSelector('#screen-menu [data-mm]', { state: 'visible', timeout: 30000 });
  await p.waitForTimeout(5000); // past the tap-hint and failsafe timers
  await p.waitForFunction(() => !!window.__modes, null, { timeout: 120000 });
  await p.tap('[data-mm="story"]', { timeout: 90000 });
  await p.waitForFunction(() => { const s = document.getElementById('mm-submenu'); const c = document.querySelector('[data-action="mode-heartmind"]'); return s && !s.hidden && c && getComputedStyle(c).display !== 'none'; }, null, { timeout: 60000 });
  const card = await p.evaluate(() => {
    const el = document.querySelector('[data-action="mode-heartmind"]');
    if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    const px = Math.min(Math.max(r.x + r.width / 2, 0), window.innerWidth - 1);
    const py = Math.min(Math.max(r.y + r.height / 2, 0), window.innerHeight - 1);
    const t = document.elementFromPoint(px, py);
    return { h: Math.round(r.height), hit: !!t && (t === el || el.contains(t)), text: el.textContent.slice(0, 40) };
  });
  if (!card) { fails.push(`${tag}: no [data-action="mode-heartmind"] card`); return null; }
  console.log(`${tag}: HEART AND MIND WITHIN card`, JSON.stringify(card));
  if (!card.hit) fails.push(`${tag}: card covered at tap point`);
  if (card.h < 44) fails.push(`${tag}: card hit area ${card.h}px < 44px`);
  await p.screenshot({ path: `${SHOTS}/${tag}-01-menu-heartmind.png` });
  await p.tap('[data-action="mode-heartmind"]', { timeout: 90000 });
  await p.waitForFunction(() => { const e = document.getElementById('screen-select'); return e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); }, null, { timeout: 120000 });
  const hint = await p.evaluate(() => document.getElementById('select-hint')?.textContent || '');
  console.log(`${tag}: select hint:`, JSON.stringify(hint));
  if (!hint.includes('HEART AND MIND')) fails.push(`${tag}: select hint is not the brawler's: ${hint}`);
  await p.screenshot({ path: `${SHOTS}/${tag}-02-select.png` });
  await p.tap(`.char-card[data-id="${fighterId}"]`, { timeout: 90000 });
  await p.tap('#confirm-fighter', { timeout: 90000 });
  // Entry story beats (tap-to-continue) — screenshot the first one.
  await p.waitForFunction(() => { const o = document.getElementById('wh-story'); return o && o.classList.contains('show'); }, null, { timeout: 120000 });
  const entryBeats = await tapThroughBeats(12, `${SHOTS}/${tag}-03-story-beat.png`);
  console.log(`${tag}: entry beats tapped through: ${entryBeats}`);
  if (entryBeats < 1) fails.push(`${tag}: no entry story beats shown`);
  // Brawler live: state play + HUD + status pill.
  await p.waitForFunction(() => { const g = window.__game; return g && g.brawler && g.brawler.state === 'play'; }, null, { timeout: 300000, polling: 500 });
  await p.waitForFunction(() => { const o = document.getElementById('brawler-status'); return o && getComputedStyle(o).display !== 'none'; }, null, { timeout: 60000 });
  // Stage-intro beats (one per stage start) — tap through if showing.
  await p.waitForTimeout(1500);
  await tapThroughBeats(8);
  const s0 = await brawlerState();
  console.log(`${tag}: brawler live`, JSON.stringify(s0));
  if (!s0 || s0.state !== 'play') { fails.push(`${tag}: brawler did not reach play state`); return null; }
  return s0;
}

async function walkAndFight(tag, walkSeconds = 8) {
  // Walk the arena on foot: hold W (camera-relative forward), turn
  // with A/D, screenshot along the way. Positions prove traversal.
  const start = await brawlerState();
  const startPos = start && start.pos;
  console.log(`${tag}: walk start`, JSON.stringify(startPos));
  await p.keyboard.down('KeyW');
  for (let i = 0; i < walkSeconds; i++) {
    await p.waitForTimeout(1000);
    if (i === 2) await p.screenshot({ path: `${SHOTS}/${tag}-04-walk-mid.png` });
    if (i === Math.floor(walkSeconds / 2)) {
      // Turn left, keep walking — proves steering, not a straight rail.
      await p.keyboard.down('KeyA');
      await p.waitForTimeout(1200);
      await p.keyboard.up('KeyA');
    }
  }
  await p.keyboard.up('KeyW');
  const end = await brawlerState();
  const endPos = end && end.pos;
  console.log(`${tag}: walk end`, JSON.stringify(endPos), 'enemies:', JSON.stringify(end && end.enemyNames));
  await p.screenshot({ path: `${SHOTS}/${tag}-05-walk-end.png` });
  let dist = 0;
  if (startPos && endPos) dist = Math.hypot(endPos.x - startPos.x, endPos.z - startPos.z);
  console.log(`${tag}: walked ${dist.toFixed(2)}m`);
  if (dist < 2) fails.push(`${tag}: fighter barely moved (${dist.toFixed(2)}m in ${walkSeconds}s of held W)`);
  return { dist, state: end };
}

async function combat(tag, budgetSeconds = 240) {
  // Fight the zone waves: enemies come to the player (BrawlerAI
  // closes distance), so stand, strike with J/K, and let the waves
  // come. Kills are the proof. Boss (WARDEN) is a stretch goal.
  const t0 = Date.now();
  let lastKills = 0;
  let bossSeen = false;
  let shot = 0;
  while (Date.now() - t0 < budgetSeconds * 1000) {
    const s = await brawlerState();
    if (!s) { fails.push(`${tag}: brawler state unreadable mid-combat`); return { kills: lastKills, bossSeen }; }
    if (s.enemyKinds.includes('warden') || s.enemyKinds.includes('mask') || s.bossPhase) {
      if (!bossSeen) {
        bossSeen = true;
        console.log(`${tag}: BOSS reached`, JSON.stringify(s));
        await p.screenshot({ path: `${SHOTS}/${tag}-06-boss.png` });
      }
    }
    if (s.enemies > 0) {
      // Walk toward the nearest foe, then strike.
      await p.keyboard.down('KeyW');
      await p.waitForTimeout(900);
      await p.keyboard.up('KeyW');
      for (let k = 0; k < 6; k++) {
        await p.keyboard.press('KeyJ');
        await p.waitForTimeout(350);
      }
      await p.keyboard.press('KeyK');
    } else {
      // Between waves: walk forward, tap through any stage-intro beats.
      await tapThroughBeats(6);
      await p.keyboard.down('KeyW');
      await p.waitForTimeout(1200);
      await p.keyboard.up('KeyW');
    }
    const s2 = await brawlerState();
    if (s2 && s2.kills !== lastKills) {
      console.log(`${tag}: kills ${lastKills} -> ${s2.kills} (enemies ${s2.enemies}: ${JSON.stringify(s2.enemyNames)})`);
      lastKills = s2.kills;
      if (shot < 2) { await p.screenshot({ path: `${SHOTS}/${tag}-07-combat-${shot + 1}.png` }); shot++; }
    }
    if (s2 && s2.stage > 0) { console.log(`${tag}: advanced to stage ${s2.stage}`); break; }
    if (bossSeen && s2 && s2.kills >= lastKills && Date.now() - t0 > 60000) break;
  }
  const fin = await brawlerState();
  console.log(`${tag}: combat end`, JSON.stringify(fin));
  if (lastKills < 1) fails.push(`${tag}: no kills in ${budgetSeconds}s of combat (enemies never died)`);
  if (!bossSeen) notes.push(`${tag}: boss WARDEN not reached inside the ${budgetSeconds}s combat budget — waves only`);
  return { kills: lastKills, bossSeen, state: fin };
}

// ---- RUN 1: PANTERA, stage 1 THE THRESHOLD ----
try {
  const s0 = await descend('pantera', 'pantera');
  if (s0) {
    await walkAndFight('pantera', 8);
    await combat('pantera', 240);
  }
} catch (e) { fails.push('pantera descent: ' + e.message.split('\n')[0] + ' on ' + JSON.stringify(await scr())); }

// ---- RUN 2: TOU, stage 1 (fresh page, same video dir) ----
try {
  const s0 = await descend('tou', 'tou');
  if (s0) {
    await walkAndFight('tou', 8);
    await combat('tou', 150);
  }
} catch (e) { fails.push('tou descent: ' + e.message.split('\n')[0] + ' on ' + JSON.stringify(await scr())); }

try { console.log('NOTES:', JSON.stringify(notes)); } catch {}
await p.close();
await ctx.close();
await b.close();
if (fails.length) { console.error('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('PASS');
