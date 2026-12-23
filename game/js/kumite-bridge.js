/* ============================================================
   WESTERN HEART — kumite-bridge.js (OpenKumite game.js gate,
   2026-12-22, owner 18:40 CST: get everything wired into WH)

   Drives game/js/kumite-core.js (PR #1985, deterministic 60 Hz
   tick / checksum / hitboxes / Heat / hitstop / KO slow-mo)
   SIDE-BY-SIDE with the live 120 Hz game.js loop: game.js calls
   tick() every second fixed step with a live snapshot of both
   fighters (position mm, hp, state, attack, block, Soul Urge =
   WH's Heat). The bridge mirrors position/hp into the sim, steps
   it with pads derived from the live fighters, records
   pad log + per-tick checksums + events, and dispatches events
   to the existing WH presentation consumers. Presentation never
   writes sim state; the sim never writes live fighter state.

   Modes (game.js reads ?kumite=):
   - 'shadow' (default): checksum/divergence side-by-side.
     Duplicative consumers (hit spark, camera shake, announcer
     KO) are RECORDED, not re-fired — the live loop already
     spawns those and the announcer chain DEFAULT / Pantera
     approved paths stay byte-untouched. New presentation the
     live loop does not have (Heat/Rage aura particles + surge
     flash) fires for real.
   - 'fx': every consumer live-fires (hitfx sparks, fight-camera
     shake/FOV punch, gpu-particles bursts, announcer cue,
     KO slow-mo scaling the live frame dt). Owner eye-check mode.
   - 'off': bridge not constructed by game.js.

   Camera note: camdirector.js is the opt-in cutscene/photo
   director and must never take over the fight camera (its own
   header, measured 2026-12-21). Fight-camera shake/FOV therefore
   route to scene.js Arena.shake / Arena.camera via the adapter
   game.js injects as consumers.camera — same fight camera the
   live hits already shake.

   Move table: generic frame-data schema rows (jab/heavy/low)
   until the per-fighter T7/T8 frame-data join lands; pads are
   derived from the live attack that actually started, so event
   timing tracks the real round. No clips/movesets claimed here.
   ============================================================ */
import { PAD, createState, step, checksum, save, validateMoveTable } from './kumite-core.js';

export const KUMITE_MOVES = {
  jab:   { pad: PAD.LP, startup: 10, active: 3, recovery: 12, damage: 60,  level: 'high', hitbox: { x: 300, y: 1400, w: 700, h: 300 } },
  heavy: { pad: PAD.RP, startup: 20, active: 4, recovery: 30, damage: 160, level: 'mid',  hitbox: { x: 300, y: 1000, w: 800, h: 500 } },
  low:   { pad: PAD.LK, startup: 14, active: 3, recovery: 18, damage: 80,  level: 'low',  hitbox: { x: 300, y: 200,  w: 750, h: 300 } },
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* Pad for one live fighter snapshot. Attack edge = state entered
   'attack' or attackName changed while attacking (prev snapshot).
   Soul Urge rising edge = Heat activation (WH Heat, soulurge.js). */
export function padFromLive(live, prev) {
  let pad = 0;
  if (!live) return pad;
  const vx = live.vx || 0;
  if (vx > 0.05) pad |= PAD.RIGHT; else if (vx < -0.05) pad |= PAD.LEFT;
  if (live.blocking) pad |= PAD.BLOCK;
  if (live.urgeOn && !(prev && prev.urgeOn)) pad |= PAD.HEAT;
  const attacking = live.state === 'attack' || live.state === 'throwing';
  const wasAttacking = prev && (prev.state === 'attack' || prev.state === 'throwing');
  if (attacking && (!wasAttacking || (prev && prev.attackName !== live.attackName))) {
    const n = String(live.attackName || '').toLowerCase();
    if (/kick|leg|low|sweep/.test(n)) pad |= PAD.LK;
    else if (/heavy|sig|surge|smash|launcher/.test(n)) pad |= PAD.RP;
    else pad |= PAD.LP;
  }
  return pad;
}

export class KumiteBridge {
  /* consumers: { hitfx, camera:{shake,fovPunch}, particles,
     announcer, onSlowMo, audio?, ui? } — all optional, guarded. */
  constructor({ mode = 'shadow', consumers = {}, moves = KUMITE_MOVES } = {}) {
    this.mode = mode === 'fx' ? 'fx' : 'shadow';
    this.consumers = consumers;
    this.moves = moves;
    this.moveErrors = validateMoveTable(moves);
    this.resetRound({});
  }

  resetRound({ p1Name = 'P1', p2Name = 'P2', arenaHalfWidthMm = 6000 } = {}) {
    this.names = [p1Name, p2Name];
    this.state = createState({ arenaHalfWidthMm });
    this.padLog = [];
    this.checksums = [];
    this.snapshotLog = [];
    this.events = [];
    this.dispatched = [];
    this.eventCounts = {};
    this.consumerCounts = {};
    this.prevLive = [null, null];
    this.pendingHeat = [false, false]; // HEAT pad latched until sim fighter is free
    this.slowmo = { framesLeft: 0, scale: 1 };
    this.koAnnounced = false;
    this.divergence = { ticks: 0, simHits: 0, liveHpDropTicks: 0, maxHpGapPct: 0 };
    return this;
  }

  _recordDispatch(type, consumer, fired) {
    this.dispatched.push({ tick: this.state.tick, type, consumer, fired });
    const k = `${consumer}:${fired ? 'fired' : 'recorded'}`;
    this.consumerCounts[k] = (this.consumerCounts[k] || 0) + 1;
  }

  /* Dispatch one tick of sim events to WH presentation.
     ctx.pos[i] = live world [x,y,z] of fighter i (for fx spawns). */
  dispatch(events, ctx = {}) {
    const fx = this.mode === 'fx';
    const pos = ctx.pos || [[0, 1.2, 0], [0, 1.2, 0]];
    const c = this.consumers;
    for (const e of events) {
      this.eventCounts[e.type] = (this.eventCounts[e.type] || 0) + 1;
      const at = e.attacker != null ? pos[1 - e.attacker]
        : e.fighter != null ? pos[e.fighter] : pos[0];
      try {
        switch (e.type) {
          case 'hit-spark':
            if (fx && c.hitfx) c.hitfx.spawn(e.power >= 120 ? 'heavy' : 'hit',
              e.x != null ? e.x / 1000 : at[0], e.y != null ? e.y / 1000 : at[1], at[2] || 0, {});
            this._recordDispatch(e.type, 'hitfx', !!(fx && c.hitfx));
            break;
          case 'block':
            if (fx && c.hitfx) c.hitfx.spawn('block', at[0], at[1], at[2] || 0, {});
            this._recordDispatch(e.type, 'hitfx', !!(fx && c.hitfx));
            break;
          case 'camera-shake':
            if (fx && c.camera) c.camera.shake(clamp((e.amount || 2) / 25, 0.05, 0.45), 0.22);
            this._recordDispatch(e.type, 'camera', !!(fx && c.camera));
            break;
          case 'camera-fov-punch':
            if (fx && c.camera && c.camera.fovPunch) c.camera.fovPunch(e.amount || -6, e.frames || 30);
            this._recordDispatch(e.type, 'camera', !!(fx && c.camera && c.camera.fovPunch));
            break;
          case 'particles': {
            /* Heat/Rage aura is new presentation: fires in shadow too.
               Hit-spark particles duplicate hitfx: fx mode only. */
            const aura = e.preset === 'heat-aura' || e.preset === 'rage-aura';
            const fire = (fx || aura) && c.particles;
            if (fire) c.particles.burst(aura ? 'soul-aura' : 'hit-spark',
              [at[0], at[1], at[2] || 0], { count: clamp(e.count || 24, 8, 64) });
            this._recordDispatch(e.type, 'gpu-particles', !!fire);
            break;
          }
          case 'heat':
          case 'rage':
            if (c.hitfx) c.hitfx.spawn('surge', at[0], at[1], at[2] || 0,
              { color: e.type === 'heat' ? 0xff7722 : 0xff2222, scale: 1.1 });
            if (c.particles) c.particles.burst('soul-aura', [at[0], at[1], at[2] || 0], { count: 40 });
            this._recordDispatch(e.type, 'hitfx+gpu-particles', !!(c.hitfx || c.particles));
            break;
          case 'lighting-flash':
            if (fx && c.hitfx && c.hitfx._flash) c.hitfx._flash(0.18);
            this._recordDispatch(e.type, 'hitfx-flash', !!(fx && c.hitfx && c.hitfx._flash));
            break;
          case 'announcer':
            /* Chain DEFAULT announcer; shadow records so the live
               KO call is never doubled. fx fires priority 100. */
            if (fx && c.announcer) c.announcer.trigger(e.cue || 'ko', { priority: 100 });
            this._recordDispatch(e.type, 'announcer', !!(fx && c.announcer));
            break;
          case 'slow-mo':
            this.slowmo = { framesLeft: e.frames || 90, scale: e.scale || 0.25 };
            if (fx && c.onSlowMo) c.onSlowMo(this.slowmo.framesLeft, this.slowmo.scale);
            this._recordDispatch(e.type, 'slow-mo', !!(fx && c.onSlowMo));
            break;
          case 'ko':
            if (fx && c.hitfx) c.hitfx.spawn('ko', at[0], at[1], at[2] || 0, {});
            this._recordDispatch(e.type, 'hitfx', !!(fx && c.hitfx));
            break;
          case 'sound':
            if (fx && c.audio && c.audio.cue) c.audio.cue(e.cue);
            this._recordDispatch(e.type, 'audio', !!(fx && c.audio && c.audio.cue));
            break;
          case 'ui-juice':
            if (fx && c.ui && c.ui.healthChip) c.ui.healthChip(e.fighter, e.damage);
            this._recordDispatch(e.type, 'ui', !!(fx && c.ui && c.ui.healthChip));
            break;
          default:
            this._recordDispatch(e.type, 'recorded', false);
        }
      } catch (err) {
        this._recordDispatch(e.type, 'error:' + (err && err.message), false);
      }
    }
  }

  /* One 60 Hz side-by-side tick.
     live[i] = { x,y (metres), hp, maxHp, state, attackName,
                 blocking, urgeOn, vx } ; padsOverride for replay. */
  tick(live, padsOverride = null) {
    const pads = padsOverride ? [...padsOverride]
      : [padFromLive(live[0], this.prevLive[0]), padFromLive(live[1], this.prevLive[1])];
    /* Heat latch: Soul Urge can turn on mid-move/hitstop, when the
       sim cannot accept PAD.HEAT that tick. Keep requesting while
       live urge stays on and sim heat is not yet on. */
    if (!padsOverride) live.forEach((L, i) => {
      if (L && L.urgeOn && !this.state.fighters[i].heatOn) {
        this.pendingHeat[i] = true; pads[i] |= PAD.HEAT;
      } else this.pendingHeat[i] = false;
    });
    /* Mirror live position/hp so sim hit/heat/rage/KO timing tracks
       the real round; pads + move data drive the sim step itself. */
    live.forEach((L, i) => {
      if (!L) return;
      const f = this.state.fighters[i];
      if (Number.isFinite(L.x)) f.x = clamp(Math.round(L.x * 1000),
        -this.state.arenaHalfWidthMm, this.state.arenaHalfWidthMm);
      if (Number.isFinite(L.y)) f.y = Math.max(0, Math.round(L.y * 1000));
      if (Number.isFinite(L.hp) && L.maxHp > 0)
        f.hp = clamp(Math.round((L.hp / L.maxHp) * 1000), 0, 1000);
      if (L.urgeOn && !f.heatOn) f.heat = 1000; // Soul Urge on = Heat meter full
    });
    const hpBefore = live.map(L => (L && L.maxHp > 0 ? L.hp / L.maxHp : 1));
    const events = step(this.state, pads, this.moves);
    /* Live KO the sim step did not itself score (mirror hp hit 0
       outside a sim active window): emit the same KO presentation
       set once, labelled, so slow-mo/announcer consumers still run. */
    if (!this.koAnnounced && !this.state.roundOver &&
        live.some(L => L && L.hp <= 0) && live.some(L => L && L.hp > 0)) {
      const winner = live[0].hp > 0 ? 0 : 1;
      this.state.roundOver = true; this.state.winner = winner;
      this.state.fighters[1 - winner].ko = true; this.state.slowmo = 90;
      events.push(
        { tick: this.state.tick, type: 'ko', winner, source: 'live-mirror' },
        { tick: this.state.tick, type: 'slow-mo', frames: 90, scale: 0.25, source: 'live-mirror' },
        { tick: this.state.tick, type: 'camera-fov-punch', amount: -6, frames: 30, source: 'live-mirror' },
        { tick: this.state.tick, type: 'announcer', cue: 'ko', source: 'live-mirror' });
    }
    if (events.some(e => e.type === 'ko')) this.koAnnounced = true;
    if (this.slowmo.framesLeft > 0 && !events.some(e => e.type === 'slow-mo'))
      this.slowmo.framesLeft--;

    this.padLog.push([...pads]);
    this.snapshotLog.push(live.map(L => L && { ...L }));
    const cs = checksum(this.state);
    this.checksums.push(cs);
    this.events.push(...events);
    this.dispatch(events, { pos: live.map(L => L ? [L.x || 0, (L.y || 0) + 1.2, L.z || 0] : [0, 1.2, 0]) });

    const d = this.divergence;
    d.ticks++;
    if (events.some(e => e.type === 'hit')) d.simHits++;
    live.forEach((L, i) => {
      const prev = this.prevLive[i];
      if (prev && L && L.hp < prev.hp) d.liveHpDropTicks++;
      if (L && L.maxHp > 0)
        d.maxHpGapPct = Math.max(d.maxHpGapPct,
          Math.abs(this.state.fighters[i].hp / 1000 - hpBefore[i]) * 100);
    });
    this.prevLive = live.map(L => L && { ...L });
    return { tick: this.state.tick - 1, checksum: cs, pads, events,
             state: save(this.state) };
  }

  /* Replay the recorded round (snapshots + pads) through a fresh
     bridge with no consumers: checksums must match tick for tick. */
  verify() {
    const fresh = new KumiteBridge({ mode: 'shadow', consumers: {}, moves: this.moves });
    fresh.resetRound({ p1Name: this.names[0], p2Name: this.names[1],
                       arenaHalfWidthMm: this.state.arenaHalfWidthMm });
    for (let t = 0; t < this.padLog.length; t++) {
      fresh.tick(this.snapshotLog[t], this.padLog[t]);
      if (fresh.checksums[t] !== this.checksums[t])
        return { ok: false, divergeTick: t };
    }
    return { ok: true, ticks: this.padLog.length };
  }

  summary() {
    return {
      mode: this.mode, names: this.names, ticks: this.padLog.length,
      finalChecksum: this.checksums.at(-1) ?? null,
      winner: this.state.winner, roundOver: this.state.roundOver,
      eventCounts: this.eventCounts, consumerCounts: this.consumerCounts,
      divergence: this.divergence, verify: this.verify(),
    };
  }
}
