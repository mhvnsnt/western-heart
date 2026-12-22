/* Western Heart — Lane J menu gate (2026-12-21).
   Board item 6 denominator, named exactly (Lane A assignment, PR #1939):
   1 character select · 2 choose fighter/style · 3 versus ·
   4 ladder · 5 continue/game over · 6 announcer trigger slots.
   Board state was 6/6 wired, 5/6 proven: the 6th (announcer slots)
   was "proven only when its slot/owner check lands" — 7/7 menu slots
   silent to-record. This module is that check, in game code: it
   enumerates the six surfaces, proves each route exists, proves the
   7 silent slots stay silent with no pool and pick up a recorded clip
   through the same trigger with no code change (owner voice only,
   never TTS, nothing fake shipped), and renders the gate as visual
   cards with joystick + A/B/X/Y pad (no text dumps). Tekken base:
   default match stays Tekken KO/rounds/health; nothing removed. */

export const MENU_GATE_SURFACES = [
  { id: 'character-select', name: 'CHARACTER SELECT', glyph: '◆', route: 'screen-select' },
  { id: 'choose-fighter-style', name: 'FIGHTER / STYLE', glyph: '▲', route: 'screen-vssetup' },
  { id: 'versus', name: 'VERSUS', glyph: '✕', route: 'screen-vssetup' },
  { id: 'ladder', name: 'ARCADE LADDER', glyph: '☰', route: 'mode-arcade' },
  { id: 'continue-game-over', name: 'CONTINUE / GAME OVER', glyph: '◷', route: 'screen-modewin' },
  { id: 'announcer-slots', name: 'ANNOUNCER SLOTS', glyph: '♪', route: 'announcer.trigger' },
];

/* The 7 silent to-record menu slots (PR #1939). Silent until the owner
   records them; lane G owns the recordings, this gate owns the proof
   that silence + pickup both work. */
export const SILENT_MENU_SLOTS = [
  'final-round', 'game-over', 'champion', 'character-select',
  'stage-select', 'versus', 'match-point',
];

/* Slot check against an AnnouncerDirector-shaped object.
   - silent: every slot with no pool returns null (no fake voice).
   - pickup: a clip landing in the pool plays through the same
     trigger, in memory only; the pool is restored after. */
export function checkSilentSlots(director, slots = SILENT_MENU_SLOTS) {
  const rows = slots.map((slot) => {
    const hadPool = !!(director.pools && director.pools[slot] && director.pools[slot].length);
    const silentResult = hadPool ? 'has-clip' : director.trigger(slot, { priority: 100, cooldownMs: 0 });
    let pickup = null;
    if (!hadPool) {
      director.pools[slot] = [{ id: `gate-pickup-${slot}`, file: 'gate-pickup', durationSec: 0.1, priority: 100 }];
      try { pickup = director.trigger(slot, { priority: 100, cooldownMs: 0 }); }
      finally { delete director.pools[slot]; }
    }
    return {
      slot,
      silent: hadPool ? null : silentResult === null,
      pickup: hadPool ? 'already-recorded' : !!(pickup && pickup.id === `gate-pickup-${slot}`),
    };
  });
  return {
    rows,
    silentOk: rows.every((r) => r.silent !== false),
    pickupOk: rows.every((r) => r.pickup === true || r.pickup === 'already-recorded'),
  };
}

/* Continue countdown: visible ticking 10..0 to GAME OVER, the owner
   check the board waited on. Pure stepper so the proof page and the
   test drive the exact same logic the screen shows. */
export function continueCountdown(from = 10) {
  const ticks = [];
  for (let n = from; n >= 0; n--) ticks.push(n);
  return { ticks, endTitle: 'GAME OVER', retryTitle: 'CONTINUE?' };
}

export function evaluateMenuGate({ routeExists, director } = {}) {
  const surfaces = MENU_GATE_SURFACES.map((s) => ({
    ...s,
    proven: s.id === 'announcer-slots'
      ? (() => { const c = checkSilentSlots(director); return c.silentOk && c.pickupOk; })()
      : !!(routeExists && routeExists(s.route)),
  }));
  const proven = surfaces.filter((s) => s.proven).length;
  return { surfaces, proven, total: surfaces.length, label: `${proven}/${surfaces.length}` };
}

/* Visual cards + joystick/A/B/X/Y pad. Cards, not word lists. */
export function renderMenuGateCards(el, gate) {
  el.innerHTML = `
    <div class="mgj-grid">${gate.surfaces.map((s) => `
      <button class="mgj-card ${s.proven ? 'ok' : 'bad'}" data-surface="${s.id}">
        <span class="mgj-glyph">${s.glyph}</span>
        <span class="mgj-name">${s.name}</span>
        <span class="mgj-state">${s.proven ? 'PROVEN' : 'UNPROVEN'}</span>
      </button>`).join('')}
    </div>
    <div class="mgj-pad" aria-label="joystick and A B X Y buttons">
      <div class="mgj-stick"><div class="mgj-knob"></div></div>
      <div class="mgj-btns">
        <button class="mgj-btn y">Y</button><button class="mgj-btn x">X</button>
        <button class="mgj-btn b">B</button><button class="mgj-btn a">A</button>
      </div>
    </div>`;
  return el;
}
