/* kumite-live.js — OpenKumite shadow sim wired to the live fight
   (owner 2026-12-22 pull-everything + 2026-12-23 in-game proof order).

   kumite-core.js (deterministic 60 Hz, snapshot/rollback, hitboxes,
   Heat) was wired standalone Dec 22 with game.js integration 0/1 as the
   named next gate. This adapter closes that gate side-by-side, exactly
   as the Dec 22 doc prescribed: it samples the REAL fighters every
   frame (position, state, hp), derives pads from their live state,
   steps the deterministic core at 60 Hz, and records events/checksums
   at window.__kumite. It never writes combat state — the live loop
   stays authority, throws/announcer untouched — so a shadow divergence
   can never break a match. Knockdown/getup are read from the live
   fighter states (fighter.js 'knockdown'), not invented by the sim. */
import { createState, step, checksum, PAD } from './kumite-core.js';

export const KUMITE_MOVE_TABLE = {
  jab:    { startup: 10, active: 3, recovery: 12, damage: 40, level: 'high', pad: PAD.LP, hitbox: { x: 200, y: 1300, w: 650, h: 300 } },
  heavy:  { startup: 16, active: 4, recovery: 22, damage: 90, level: 'mid',  pad: PAD.RP, hitbox: { x: 200, y: 900,  w: 750, h: 500 } },
  low:    { startup: 14, active: 3, recovery: 18, damage: 55, level: 'low',  pad: PAD.LK, hitbox: { x: 200, y: 100,  w: 700, h: 350 } },
  launch: { startup: 18, active: 4, recovery: 26, damage: 110, level: 'mid', pad: PAD.RK, hitbox: { x: 200, y: 700,  w: 700, h: 700 } },
};

function padFor(f, foe) {
  if (!f || !f.root) return 0;
  let pad = 0;
  const st = String(f.state || '');
  const dx = (foe && foe.root) ? foe.root.position.x - f.root.position.x : 0;
  if (/attack|strike|punch/i.test(st)) pad |= PAD.LP;
  else if (/kick/i.test(st)) pad |= PAD.LK;
  else if (/block|guard/i.test(st)) pad |= PAD.BLOCK;
  else if (/crouch/i.test(st)) pad |= PAD.DOWN;
  else if (/walk|dash|run/i.test(st)) pad |= dx >= 0 ? PAD.RIGHT : PAD.LEFT;
  if (f.heatReady || (f.meter >= 100)) pad |= PAD.HEAT;
  return pad;
}

export class KumiteLive {
  constructor(game) {
    this.game = game;
    this.state = createState({});
    this.events = [];
    this.knockdowns = [];
    this._acc = 0; this._last = 0;
    this._prevState = [null, null];
    this.stats = { ticks: 0, hits: 0, blocks: 0, heat: 0, ko: 0, knockdowns: 0, getups: 0, checksum: 0 };
    // Self-drive: integration.js lazy-loads many systems before its frame
    // loop starts; the shadow sim must tick from fight start regardless.
    if (typeof requestAnimationFrame === 'function') {
      const loop = (now) => { try { this.update(now); } catch (e) { /* shadow only */ } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
  update(nowMs) {
    const g = this.game;
    if (!g || !g.p1 || !g.p2 || !g.running) return;
    if (!this._last) this._last = nowMs;
    this._acc += Math.min(0.25, (nowMs - this._last) / 1000);
    this._last = nowMs;
    // live knockdown/getup transitions (real fighter states)
    [g.p1, g.p2].forEach((f, i) => {
      const st = String(f.state || '');
      if (st === 'knockdown' && this._prevState[i] !== 'knockdown') {
        this.stats.knockdowns++;
        this.knockdowns.push({ tick: this.state.tick, fighter: i, id: f.char && f.char.id, hp: f.hp });
      }
      if (this._prevState[i] === 'knockdown' && st !== 'knockdown' && f.hp > 0) this.stats.getups++;
      this._prevState[i] = st;
    });
    const pads = [padFor(g.p1, g.p2), padFor(g.p2, g.p1)];
    while (this._acc >= 1 / 60) {
      this._acc -= 1 / 60;
      // keep shadow positions honest to the live fight (mm)
      this.state.fighters[0].x = Math.round((g.p1.root?.position.x || 0) * 1000);
      this.state.fighters[1].x = Math.round((g.p2.root?.position.x || 0) * 1000);
      const evs = step(this.state, pads, KUMITE_MOVE_TABLE);
      for (const e of evs) {
        if (e.type === 'hit') this.stats.hits++;
        if (e.type === 'block') this.stats.blocks++;
        if (e.type === 'heat') this.stats.heat++;
        if (e.type === 'ko') this.stats.ko++;
        if (this.events.length < 500) this.events.push(e);
      }
      this.stats.ticks++;
    }
    this.stats.checksum = checksum(this.state);
  }
  snapshot() {
    return { ...this.stats, events: this.events.slice(-50), knockdowns: this.knockdowns,
      fighters: this.state.fighters.map(f => ({ x: f.x, hp: f.hp, heat: f.heat, heatOn: f.heatOn, rage: f.rage, ko: f.ko })) };
  }
}
