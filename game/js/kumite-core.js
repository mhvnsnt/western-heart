/* ============================================================
   WESTERN HEART — kumite-core.js (OpenKumite wire-in, 2026-12-22)
   Contract adoption from OpenKumite v0.11.0 (MIT, portvex,
   github.com/openkumite/openkumite @ 20af14ed) per
   docs/ENGINES-FIGHTINGENGINE-OPENKUMITE-2026-12-22.md wire order
   steps 1-3 and docs/PIPELINE-LAW.md: engine systems only, WH-owned
   JS, no Rust vendored, no converted disc data, no approved material
   replaced (Pantera throws/rig, announcer chain DEFAULT, arena 49/49
   untouched — this module is additive and nothing imports it yet
   except its test; game.js integration is the named next gate).

   Adopted contracts (named from OpenKumite source files):
   - kumite_sim: deterministic 60 Hz sim driven only by
     (state, both pads, move data); renderer reads, never writes.
     Units are integer millimetres (kumite_sim: game units ≈ 1 mm),
     so checksums are exact — no float drift.
   - kumite_net/driver.rs Snapshot trait: save / restore / checksum /
     deterministic step; snapshot includes every value the next tick
     reads; device I/O stays outside the step; re-simulated frames
     after a rollback stay silent (effects suppressed).
   - Rollback: prediction = repeat last confirmed remote pad,
     confirm -> restore -> re-simulate -> checksum compare (desync
     detection), GGRS-style policy without the dependency.
   - Hit vs push separation (PIPELINE-LAW): animated hitbox volumes
     (per-move, per-frame AABB + attack window) are separate from
     pushboxes; populated from held frame data, never re-extracted.
   - Replay: initial state + per-tick inputs + checksums, nothing else.

   Effects are deterministic EVENTS emitted by the tick (heat, rage,
   camera, sparks, slow-mo, KO, particles, lighting/post, sound, UI
   juice). Presentation layers (hitfx.js, camdirector.js,
   gpu-particles.js, announcer.js chain-default, audio) consume
   events; they never write sim state. See EFFECT_SYSTEMS registry.
   ============================================================ */

export const TICK_HZ = 60;
export const PAD = { LEFT: 1, RIGHT: 2, UP: 4, DOWN: 8, LP: 16, RP: 32, LK: 64, RK: 128, BLOCK: 256, HEAT: 512 };

/* Move table schema: frame data authored in 60 Hz frames (WH frame
   tables already use T8 frames/60). hitbox = AABB in mm relative to
   fighter origin, facing applied at query time. level: high|mid|low. */
export function validateMoveTable(table) {
  const errs = [];
  for (const [id, m] of Object.entries(table || {})) {
    for (const k of ['startup', 'active', 'recovery', 'damage']) if (!Number.isInteger(m[k]) || m[k] < 0) errs.push(`${id}.${k}`);
    if (!['high', 'mid', 'low'].includes(m.level)) errs.push(`${id}.level`);
    if (!m.hitbox || ['x', 'y', 'w', 'h'].some(k => !Number.isInteger(m.hitbox[k]))) errs.push(`${id}.hitbox`);
  }
  return errs;
}

/* Per-frame animated hitbox volume: null outside the active window. */
export function moveFrameVolume(move, frame, facing = 1) {
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  const b = move.hitbox;
  return { x: facing >= 0 ? b.x : -(b.x + b.w), y: b.y, w: b.w, h: b.h, level: move.level };
}
export const aabbOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function fighter(x, facing) {
  return { x, y: 0, vx: 0, vy: 0, facing, hp: 1000, heat: 0, heatOn: false, rage: false, rageSpent: false,
           move: null, moveFrame: 0, hitDone: false, stun: 0, ko: false };
}
export function createState({ arenaHalfWidthMm = 6000 } = {}) {
  return { tick: 0, arenaHalfWidthMm, hitstop: 0, slowmo: 0, roundOver: false, winner: -1,
           fighters: [fighter(-1500, 1), fighter(1500, -1)] };
}

/* Snapshot = every value the next tick reads (kumite_net contract). */
export function save(state) { return JSON.parse(JSON.stringify(state)); }
export function restore(snap) { return JSON.parse(JSON.stringify(snap)); }
export function checksum(state) {
  let h = 0x811c9dc5;
  const mix = n => { h ^= (n | 0) & 0xffffffff; h = Math.imul(h, 0x01000193) >>> 0; };
  mix(state.tick); mix(state.hitstop); mix(state.slowmo); mix(state.roundOver ? 1 : 0); mix(state.winner + 2);
  for (const f of state.fighters) {
    mix(f.x); mix(f.y); mix(f.vx); mix(f.vy); mix(f.facing); mix(f.hp); mix(f.heat);
    mix(f.heatOn ? 1 : 0); mix(f.rage ? 1 : 0); mix(f.rageSpent ? 1 : 0);
    mix(f.move ? [...f.move].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) : 0);
    mix(f.moveFrame); mix(f.hitDone ? 1 : 0); mix(f.stun); mix(f.ko ? 1 : 0);
  }
  return h >>> 0;
}

const WALK = 42;            // mm/tick ≈ 2.5 m/s
const PUSH_HALF = 320;      // pushbox half-width, separate from hitboxes
const HURT = { w: 560, h: 1750 };
const HEAT_MAX = 1000, HEAT_DRAIN = 4, RAGE_HP = 250; // rage <=25% (WH rage.js)

function hurtbox(f) { return { x: f.x - HURT.w / 2, y: f.y, w: HURT.w, h: HURT.h }; }

/* One deterministic tick. pads = [padP1, padP2]. Returns effect events
   (empty when opts.silent — rollback re-simulation stays silent). */
export function step(state, pads, moveTable, opts = {}) {
  const events = [];
  const emit = e => { if (!opts.silent) events.push({ tick: state.tick, ...e }); };
  if (state.roundOver) { state.tick++; return events; }
  if (state.hitstop > 0) { state.hitstop--; state.tick++; return events; }
  if (state.slowmo > 0) state.slowmo--;

  state.fighters.forEach((f, i) => {
    const foe = state.fighters[1 - i], pad = pads[i] | 0;
    if (f.ko) return;
    f.facing = foe.x >= f.x ? 1 : -1;
    if (f.heatOn) { f.heat -= HEAT_DRAIN; if (f.heat <= 0) { f.heat = 0; f.heatOn = false; emit({ type: 'heat-end', fighter: i }); } }
    if (!f.rage && !f.rageSpent && f.hp <= RAGE_HP && f.hp > 0) { f.rage = true; emit({ type: 'rage', fighter: i }); }
    if (f.stun > 0) { f.stun--; }
    else if (f.move) {
      const m = moveTable[f.move];
      const vol = moveFrameVolume(m, f.moveFrame, f.facing);
      if (vol && !f.hitDone) {
        const world = { ...vol, x: vol.x + f.x, y: vol.y + f.y };
        if (aabbOverlap(world, hurtbox(foe)) && !foe.ko) {
          f.hitDone = true;
          const blocking = (pads[1 - i] & PAD.BLOCK) && !foe.move && foe.stun === 0 &&
            !(m.level === 'low' && !(pads[1 - i] & PAD.DOWN));
          const dmg = blocking ? 0 : Math.round(m.damage * (f.heatOn ? 1.15 : 1) * (f.rage ? 1.1 : 1));
          foe.hp = Math.max(0, foe.hp - dmg);
          foe.stun = blocking ? 8 : 14;
          foe.vx = f.facing * (blocking ? 30 : 55);
          f.heat = Math.min(HEAT_MAX, f.heat + (blocking ? 40 : 120));
          state.hitstop = blocking ? 4 : 6;               // WH live FX table: hit 6f, block 4f
          emit({ type: blocking ? 'block' : 'hit', attacker: i, move: f.move, damage: dmg, level: m.level,
                 x: world.x + world.w / 2, y: world.y + world.h / 2 });
          if (!blocking) {
            emit({ type: 'hit-spark', x: world.x + world.w / 2, y: world.y + world.h / 2, power: dmg });
            emit({ type: 'camera-shake', amount: Math.min(10, 2 + dmg / 12) });
            emit({ type: 'particles', preset: 'hit-sparks', count: 24 + dmg });
            emit({ type: 'sound', cue: 'hit-' + m.level });
            emit({ type: 'ui-juice', kind: 'health-chip', fighter: 1 - i, damage: dmg });
            if (f.heatOn) emit({ type: 'lighting-flash', color: 'heat-orange', frames: 3 });
          }
          if (foe.hp <= 0) {
            foe.ko = true; state.roundOver = true; state.winner = i; state.slowmo = 90;
            emit({ type: 'ko', winner: i }); emit({ type: 'slow-mo', frames: 90, scale: 0.25 });
            emit({ type: 'camera-fov-punch', amount: -6, frames: 30 });
            emit({ type: 'announcer', cue: 'ko' }); // announcer.js chain DEFAULT consumes; plain toggle preserved
          }
        }
      }
      f.moveFrame++;
      if (f.moveFrame >= m.startup + m.active + m.recovery) { f.move = null; f.moveFrame = 0; f.hitDone = false; }
    } else {
      if (pad & PAD.HEAT && f.heat >= HEAT_MAX && !f.heatOn) {
        f.heatOn = true; emit({ type: 'heat', fighter: i });
        emit({ type: 'particles', preset: 'heat-aura', fighter: i });
        emit({ type: 'sound', cue: 'heat-activate' });
      }
      const atk = Object.keys(moveTable).find(id => pad & moveTable[id].pad);
      if (atk) { f.move = atk; f.moveFrame = 0; f.hitDone = false; }
      else f.vx = ((pad & PAD.RIGHT) ? WALK : 0) - ((pad & PAD.LEFT) ? WALK : 0);
    }
    f.x += f.vx; if (!f.move && f.stun === 0) f.vx = 0; else f.vx = Math.trunc(f.vx * 0.7);
    f.x = Math.max(-state.arenaHalfWidthMm, Math.min(state.arenaHalfWidthMm, f.x));
  });
  // Pushbox separation (hit != push): bodies never interpenetrate.
  const [a, b] = state.fighters, gap = b.x - a.x, min = PUSH_HALF * 2;
  if (Math.abs(gap) < min && !a.ko && !b.ko) {
    const push = Math.trunc((min - Math.abs(gap)) / 2) * (gap >= 0 ? 1 : -1);
    a.x -= push; b.x += push;
  }
  state.tick++;
  return events;
}

/* Input-only replay: initial state + per-tick pads + checksums. */
export function recordReplay(initial, padLog, moveTable) {
  const s = restore(save(initial)), checksums = [], events = [];
  for (const pads of padLog) { events.push(...step(s, pads, moveTable)); checksums.push(checksum(s)); }
  return { version: 1, tickHz: TICK_HZ, initial: save(initial), padLog, checksums, events, final: save(s) };
}
export function verifyReplay(replay, moveTable) {
  const s = restore(replay.initial);
  for (let t = 0; t < replay.padLog.length; t++) {
    step(s, replay.padLog[t], moveTable, { silent: true });
    if (checksum(s) !== replay.checksums[t]) return { ok: false, divergeTick: t };
  }
  return { ok: true, ticks: replay.padLog.length };
}

/* Rollback session (kumite_net policy): predict remote = repeat last
   confirmed; on confirm, restore + silent re-sim; checksum mismatch
   against a peer checksum = desync, named, never silently absorbed. */
export class RollbackSession {
  constructor(initial, moveTable, { maxPrediction = 8 } = {}) {
    this.state = restore(save(initial)); this.moveTable = moveTable;
    this.maxPrediction = maxPrediction; this.snapshots = new Map();
    this.local = []; this.remoteConfirmed = new Map(); this.remoteUsed = [];
    this.checksums = []; this.rollbacks = 0; this.desyncs = [];
  }
  advance(localPad, remotePadOrNull, peerChecksum = null) {
    const t = this.state.tick;
    this.snapshots.set(t, save(this.state)); this.local[t] = localPad;
    if (remotePadOrNull !== null && remotePadOrNull !== undefined) this.confirm(t, remotePadOrNull);
    const predicted = !this.remoteConfirmed.has(t);
    if (predicted && t - Math.max(-1, ...this.remoteConfirmed.keys()) > this.maxPrediction)
      return { stalled: true, tick: t };
    const remote = predicted ? (this.remoteUsed[t - 1] ?? 0) : this.remoteConfirmed.get(t);
    this.remoteUsed[t] = remote;
    const events = step(this.state, [localPad, remote], this.moveTable, { silent: predicted });
    this.checksums[t] = checksum(this.state);
    if (peerChecksum !== null && !predicted && peerChecksum !== this.checksums[t])
      this.desyncs.push({ tick: t, local: this.checksums[t], remote: peerChecksum });
    return { stalled: false, tick: t, predicted, checksum: this.checksums[t], events };
  }
  confirm(tick, remotePad) {
    this.remoteConfirmed.set(tick, remotePad);
    if (tick >= this.state.tick || this.remoteUsed[tick] === remotePad) return { rolledBack: 0 };
    const from = tick, end = this.state.tick;
    this.state = restore(this.snapshots.get(from)); this.rollbacks++;
    for (let t = from; t < end; t++) {
      this.snapshots.set(t, save(this.state));
      const remote = this.remoteConfirmed.has(t) ? this.remoteConfirmed.get(t) : (this.remoteUsed[t - 1] ?? 0);
      this.remoteUsed[t] = remote;
      step(this.state, [this.local[t], remote], this.moveTable, { silent: true });
      this.checksums[t] = checksum(this.state);
    }
    return { rolledBack: end - from };
  }
}

/* Arena-building contract (OpenKumite crossover: arena supplies
   floor/walls/lighting/music). WH's 49/49 real-asset stages are NOT
   replaced; a stage definition validates against this shape so sim
   bounds, wall-break, lighting, crowd and music triggers stay data. */
export function validateArenaDef(def) {
  const errs = [];
  if (!def?.id) errs.push('id');
  if (!Number.isInteger(def?.halfWidthMm) || def.halfWidthMm <= 0) errs.push('halfWidthMm');
  for (const k of ['floor', 'walls', 'lighting', 'music']) if (!def?.[k]) errs.push(k);
  return errs;
}

/* Named systems registry: every effect/system the owner named or
   could not name (2026-12-22), where it lives in WH today, and what
   this module wires. Status is honest: existing / wired-here /
   event-only (presentation consumer is the next gate). */
export const EFFECT_SYSTEMS = [
  { id: 'heat', name: 'Heat meter / Heat state (Tekken 8)', wh: 'none found (search: 0 hits)', here: 'wired-here: meter, activation, drain, +15% dmg, aura/flash/sound events' },
  { id: 'rage', name: 'Rage / Rage Art / Rage Drive (T7)', wh: 'game/js/rage.js', here: 'event-only: <=25% threshold event + dmg factor; art/drive stay in rage.js' },
  { id: 'camera', name: 'Fight camera, shake, FOV punch, occlusion dolly', wh: 'fight-camera-math.js, camdirector.js, scene.js', here: 'event-only: camera-shake / camera-fov-punch events' },
  { id: 'hit-sparks', name: 'Hit sparks / impact star-burst', wh: 'hitfx.js, fx/hit-effects.js', here: 'event-only: hit-spark at contact point' },
  { id: 'hitstop', name: 'Hitstop / hit-freeze', wh: 'combat-systems.js live table hit 6f block 4f', here: 'wired-here: same 6f/4f in tick' },
  { id: 'slow-mo', name: 'Slow-mo KO finish', wh: 'chrono-grapple.js (grapple-scoped)', here: 'wired-here: 90f slowmo state + event on KO' },
  { id: 'ko-effects', name: 'KO presentation', wh: 'announcer.js + menus', here: 'event-only: ko + announcer cue (chain DEFAULT)' },
  { id: 'particles', name: 'Particles / auras / debris', wh: 'gpu-particles.js, fx/particles.js, destruction.js', here: 'event-only: particles presets hit-sparks/heat-aura' },
  { id: 'lighting-post', name: 'Lighting / post flash', wh: 'scene.js stage lighting', here: 'event-only: lighting-flash on heat hits' },
  { id: 'sound-design', name: 'Hit/heat/KO sound cues', wh: 'audio.js, wh-audio.js, proc-audio.js', here: 'event-only: sound cues by level/system' },
  { id: 'ui-juice', name: 'Health-chip / UI juice', wh: 'menus.js HUD', here: 'event-only: ui-juice health-chip' },
  { id: 'rollback', name: 'Rollback netplay + desync detection', wh: 'online.js (lobbies, no rollback core)', here: 'wired-here: RollbackSession prediction/resim/desync' },
  { id: 'replay', name: 'Input-only replay + checksum verify', wh: 'replay.js (resolved-call log)', here: 'wired-here: pad-log replay, mutation diverges at exact tick' },
  { id: 'hitboxes', name: 'Animated hitbox volumes, hit != push', wh: 'hitbox.js capsules, combat-core.js', here: 'wired-here: per-frame AABB volumes from frame data' },
];
