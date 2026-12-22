/* Western Heart — full Tekken 7 screen/menu flow (Lane B, 2026-12-21).
   Adds the screens WH was missing on Tekken structure, WH reskin:
   Title/Press-Start, Customization hub, Practice settings,
   Online Ranked/Player/Tournament submenus, My Replays & Tips.
   Result gains CHANGE STAGE; Pause gains RESTART / CHARACTER /
   STAGE exits. Menu pad: joystick + A/B/X/Y on every menu screen.
   Additive only — every WH extra stays. Default match stays Tekken
   KO/rounds/health; pin/submission/count-out are match types. */
import { MATCH_TYPES } from './menu-flow-data.js';

const $ = (s, r = document) => r.querySelector(s);
function showOnly(id) {
  document.querySelectorAll('.screen,.t7f-screen').forEach((s) => s.classList.remove('active'));
  const el = document.getElementById(id); if (el) el.classList.add('active');
  padSync();
}
function fire(action) {
  const b = document.createElement('button');
  b.dataset.action = action; b.style.display = 'none'; document.body.appendChild(b);
  b.click(); b.remove();
}
function card(t, d, fn) {
  const b = document.createElement('button'); b.className = 't7f-card';
  b.innerHTML = `<b>${t}</b><small>${d}</small>`;
  b.addEventListener('click', fn); return b;
}
function screen(id, kicker, title, cards) {
  const s = document.createElement('section');
  s.id = id; s.className = 't7f-screen';
  s.innerHTML = `<button class="t7f-back">‹ B · BACK</button>
    <div class="t7f-kicker">${kicker}</div><h2 class="t7f-title">${title}</h2>
    <div class="t7f-cards"></div>`;
  s.querySelector('.t7f-back').addEventListener('click', () => showOnly('screen-menu'));
  const wrap = s.querySelector('.t7f-cards');
  cards.forEach((c) => wrap.appendChild(c));
  document.body.appendChild(s); return s;
}

/* ---- menu pad: joystick + A/B/X/Y (boss law, every menu) ---- */
let pad = null;
function buildPad() {
  pad = document.createElement('div'); pad.className = 't7f-pad'; pad.id = 't7f-pad';
  pad.innerHTML = `<div class="t7f-stick" aria-label="Joystick"><div class="t7f-knob"></div></div>
    <div class="t7f-abxy">
      <button class="t7f-y" aria-label="Y">Y</button><button class="t7f-x" aria-label="X">X</button>
      <button class="t7f-b" aria-label="B back">B</button><button class="t7f-a" aria-label="A confirm">A</button>
    </div>`;
  document.body.appendChild(pad);
  const focusables = () => [...document.querySelectorAll('.screen.active button,.t7f-screen.active button,#wh-pause.show button')]
    .filter((b) => b.offsetParent !== null && !b.disabled);
  const move = (dir) => {
    const f = focusables(); if (!f.length) return;
    let i = f.indexOf(document.activeElement);
    i = i < 0 ? 0 : (i + dir + f.length) % f.length; f[i].focus();
  };
  pad.querySelector('.t7f-a').addEventListener('click', () => {
    const a = document.activeElement;
    if (a && a.tagName === 'BUTTON') a.click(); else move(0);
  });
  pad.querySelector('.t7f-b').addEventListener('click', () => {
    const back = $('.t7f-screen.active .t7f-back,.screen.active [data-action="back-menu"]');
    if (back) back.click(); else showOnly('screen-menu');
  });
  pad.querySelector('.t7f-x').addEventListener('click', () => move(-1));
  pad.querySelector('.t7f-y').addEventListener('click', () => move(1));
  const stick = pad.querySelector('.t7f-stick'), knob = pad.querySelector('.t7f-knob');
  let sy = null;
  stick.addEventListener('pointerdown', (e) => { sy = e.clientY; stick.setPointerCapture(e.pointerId); });
  stick.addEventListener('pointermove', (e) => {
    if (sy === null) return;
    const dy = Math.max(-30, Math.min(30, e.clientY - sy));
    knob.style.top = `${30 + dy}px`;
    if (Math.abs(dy) > 24) { move(dy > 0 ? 1 : -1); sy = e.clientY; }
  });
  const end = () => { sy = null; knob.style.top = '30px'; };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  document.addEventListener('keydown', (e) => {
    if (!pad.classList.contains('on')) return;
    if (e.key === 'ArrowDown') move(1);
    else if (e.key === 'ArrowUp') move(-1);
  });
}
function padSync() {
  if (!pad) return;
  const inFight = document.body.classList.contains('in-fight')
    && !$('#wh-pause.show');
  pad.classList.toggle('on', !inFight);
}

export function initMenuFlowT7() {
  if (document.getElementById('screen-title')) return;
  buildPad();

  /* Title / Press Start — Tekken boot flow. Any tap/key/A starts. */
  const title = document.createElement('section');
  title.id = 'screen-title'; title.className = 't7f-screen';
  title.innerHTML = `<div class="t7f-press">
    <div class="t7f-kicker">A LOST MULTIVERSE BASTARD CHILD</div>
    <div class="big">WESTERN <span style="color:#ffb347">HEART</span></div>
    <p class="t7f-blink">PRESS START</p>
    <p>A · tap · any key</p></div>`;
  document.body.appendChild(title);
  const start = () => {
    document.removeEventListener('keydown', start);
    title.classList.remove('active'); showOnly('screen-menu');
    try { window.__whAnnouncer?.trigger?.('character-select'); } catch { /* silent slot */ }
  };
  title.addEventListener('click', start);
  document.addEventListener('keydown', start);
  // Autostart entries (?quick= / ?demo=) go straight into a fight:
  // the title must not cover it (menu-touch-e2e rematch timeout —
  // result screen under PRESS START, CI 2026-12-22).
  const _params = new URLSearchParams(location.search);
  if (!_params.has('skipTitle') && !_params.has('quick') && !_params.has('demo')) showOnly('screen-title');
  else padSync();

  /* Customization hub (Tekken: character + player customization). */
  screen('screen-customization', 'TEKKEN FLOW · CUSTOMIZATION', 'CUSTOM<span>IZATION</span>', [
    card('CHARACTER', 'Outfits, attire slots and gear for every soul.', () => fire('mode-create')),
    card('PLAYER CARD', 'Name, title and plate — shown on VS screen and boards.', () => { showOnly('screen-menu'); document.getElementById('mm-pcard')?.click(); }),
    card('CREATION SUITE', 'Build a fighter from the ground up.', () => fire('mode-create')),
    card('MOVESET EDITOR', 'Edit a soul\u2019s moveset.', () => fire('mode-moveset')),
  ]);

  /* Practice settings (Tekken practice menu). */
  screen('screen-practice-settings', 'TEKKEN FLOW · PRACTICE', 'PRACTICE <span>SETTINGS</span>', [
    card('TRAINING', 'Dummy stands still. Drill strings and punishment.', () => fire('mode-training')),
    card('GUNGAKU FIGHT LAB', 'Programmable dummy: record, react, frame data.', () => fire('mode-fightlab')),
    card('MOVE LIST', 'Every move, startup / active / recovery frames.', () => fire('mode-training')),
    card('PUNISHMENT TRAINING', 'Learn the punish for every string thrown at you.', () => fire('mode-fightlab')),
  ]);

  /* Online submenus, Tekken structure. */
  screen('screen-online-ranked', 'ONLINE · RANKED MATCH', 'RANKED <span>MATCH</span>', [
    card('WARM-UP', 'Fight the CPU while a ranked rival is found.', () => fire('mode-rankbattle')),
    card('MATCH LIST', 'Pick your ranked opponent from the list.', () => { showOnly('screen-online'); fire('online-find'); }),
    card('RANK HALL', 'The full ladder and leaderboards.', () => fire('show-ranks')),
  ]);
  screen('screen-online-player', 'ONLINE · PLAYER MATCH', 'PLAYER <span>MATCH</span>', [
    card('QUICK MATCH', 'Instant rival, casual rules.', () => fire('online-quick')),
    card('SEARCH SESSION', 'Browse open lounges in the World Arena.', () => fire('online-find')),
    card('CREATE SESSION', 'Your lounge, your rules, invite who you want.', () => fire('online-create')),
  ]);
  screen('screen-online-tournament', 'ONLINE · TOURNAMENT', 'TOURNA<span>MENT</span>', [
    card('QUICK TOURNAMENT', 'Eight souls, single elimination, go.', () => fire('online-tournament')),
    card('SEARCH TOURNAMENT', 'Find a bracket at your rank.', () => fire('online-find')),
    card('CREATE TOURNAMENT', 'Host the bracket: size, ranks, rules.', () => fire('online-create')),
  ]);

  /* My Replays & Tips (Tekken). */
  screen('screen-replays-tips', 'TEKKEN FLOW · REPLAYS', 'MY REPLAYS <span>&amp; TIPS</span>', [
    card('REPLAY THEATER', 'Watch the tape frame by frame, steal your habits back.', () => fire('mode-replays')),
    card('TIPS', 'Punishment and matchup tips from your own fights.', () => fire('mode-fightlab')),
    card('RECORDS', 'Local legends, carved in the shrine stones.', () => fire('mode-records')),
  ]);

  /* Result: CHANGE STAGE beside rematch / change fighter / menu. */
  const resultBtns = $('#screen-result .menu-buttons');
  if (resultBtns && !resultBtns.querySelector('[data-t7f="change-stage"]')) {
    const b = document.createElement('button');
    b.className = 'btn-ghost'; b.dataset.t7f = 'change-stage'; b.textContent = 'CHANGE STAGE';
    b.addEventListener('click', () => showOnly('screen-stage'));
    resultBtns.insertBefore(b, resultBtns.lastElementChild);
  }

  /* Pause exits: restart / character select / stage select. */
  const pauseBox = $('#wh-pause .panel, #wh-pause > div');
  if (pauseBox && !pauseBox.querySelector('[data-t7f="pause-restart"]')) {
    const mk = (label, fn) => {
      const b = document.createElement('button');
      b.className = 'btn-ghost'; b.dataset.t7f = 'pause-' + label.toLowerCase().replace(/\W+/g, '-');
      b.textContent = label; b.addEventListener('click', fn); pauseBox.appendChild(b);
    };
    mk('RESTART MATCH', () => { $('#wh-pause')?.classList.remove('show'); fire('rematch'); });
    mk('CHARACTER SELECT', () => { $('#wh-pause')?.classList.remove('show'); fire('back-select'); });
    mk('STAGE SELECT', () => { $('#wh-pause')?.classList.remove('show'); showOnly('screen-stage'); });
  }

  /* Route the new data-actions (mainmenu cards). */
  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const routes = {
      'mode-customization': 'screen-customization',
      'mode-practice-settings': 'screen-practice-settings',
      'mode-online-ranked': 'screen-online-ranked',
      'mode-online-player': 'screen-online-player',
      'mode-online-tournament': 'screen-online-tournament',
      'mode-replays-tips': 'screen-replays-tips',
    };
    if (routes[el.dataset.action]) showOnly(routes[el.dataset.action]);
  });
  new MutationObserver(padSync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  padSync();
}
export { MATCH_TYPES };
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMenuFlowT7);
  else initMenuFlowT7();
}
