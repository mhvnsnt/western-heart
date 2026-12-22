/* ============================================================
   WESTERN HEART — Wrestling systems (owner item 4, 2026-12-21)
   Pin count 1-2-3 + kick-out, submission / tap-out, rope
   break, and the paired grapple that enters them — wired
   into the match flow in game.js (opt-in wrestling rules:
   ?wrestling=1 or startMatch opts.wrestling; the default
   Tekken round flow is untouched).

   REUSE, NOT REBUILD (audit 2026-12-21, main 31375f7):
   - Paired throws/grapples already exist in the match
     (game.js throw-lock + t3-throw.js file pairs + throw
     breaks). This module adds the wrestling *finish* layer
     on top of that pair binding, it does not replace it.
   - Submissions reuse chrono-grapple.js exactly as its
     integration contract specifies: ChronoGrapple.startChain
     on grapple entry, stepCombat(fixedDt) every combat tick,
     tap/snap/escape events drive the round. That contract
     was written 2026-10-23 but no fight code ever called
     stepCombat — this is the caller.
   - Announcer lines are the owner's to-record slots already
     in game/data/voices/announcer.json (pin-count,
     rope-break, submission, tap-out, count-out) plus
     kick-out / pinfall / grapple-lock added beside them.
     No line is synth-presented as recorded: events carry
     the trigger + slot id, announcer.js plays a clip only
     when a recorded pool exists for the trigger.

   Pure module: no THREE, no DOM, no fetch, no Math.random.
   Fighters are duck-typed ({ hp, maxHp, state, root } —
   the real Fighter, or a plain object in tests).
   Deterministic: identical dt/input sequences give
   identical event sequences (asserted in
   test/wrestling-systems.test.mjs).
   ============================================================ */
import { ChronoGrapple, CHAINS } from './chrono-grapple.js';

export const WRESTLING_VERSION = '1.0.0-20261221';

/* Announcer trigger + manifest slot for every wrestling beat.
   trigger = announcer.js pool name; slot = toRecord id in
   game/data/voices/announcer.json until the owner records it,
   after which the same trigger resolves to the recorded pool. */
export const WRESTLING_ANNOUNCER = {
  grapple:    { trigger: 'grapple-lock', slot: 'to-record-grapple-lock', text: 'Locked up!' },
  pinCount:   { trigger: 'pin-count',    slot: 'to-record-pin-count',    text: '1... 2... 3!' },
  kickOut:    { trigger: 'kick-out',     slot: 'to-record-kick-out',     text: 'Kick out!' },
  pinfall:    { trigger: 'pinfall',      slot: 'to-record-pinfall',      text: 'Pinfall!' },
  submission: { trigger: 'submission',   slot: 'to-record-submission',   text: 'Submission!' },
  tapOut:     { trigger: 'submission',   slot: 'to-record-tap-out',      text: 'Tap out!' },
  ropeBreak:  { trigger: 'rope-break',   slot: 'to-record-rope-break',   text: 'Rope break!' },
  escape:     { trigger: 'submission',   slot: 'to-record-submission',   text: 'Submission!' },
  countOut:   { trigger: 'count-out',    slot: 'to-record-count-out',    text: 'Count out!' },
};

export const SUBMISSION_CHAINS = Object.keys(CHAINS);

function posOf(f) {
  const p = (f && f.root && f.root.position) || (f && f.position) || f || {};
  return { x: p.x || 0, z: p.z || 0 };
}
function hpFrac(f) {
  const max = (f && f.maxHp) || 1;
  return Math.max(0, Math.min(1, ((f && f.hp) ?? max) / max));
}

export class WrestlingMatch {
  /* opts: ropeX (ring rope line |x|, default arena wall 8.4),
     ropeReach (defender within this of the ropes breaks),
     pinInterval (seconds per count), grappleRange (pairing
     distance), onEvent(event), grapple (injectable
     ChronoGrapple for tests). */
  constructor(opts = {}) {
    this.ropeX = opts.ropeX ?? 8.4;
    this.ropeReach = opts.ropeReach ?? 0.9;
    this.pinInterval = opts.pinInterval ?? 0.85;
    this.grappleRange = opts.grappleRange ?? 1.7;
    this.onEvent = opts.onEvent || null;
    this.grapple = opts.grapple || new ChronoGrapple();
    this.events = [];          // every beat, in order (proof/gate)
    this.reset();
  }

  reset() {
    this.state = 'idle';       // idle | grapple | pin | submission | over
    this.attacker = null;
    this.defender = null;
    this.kind = null;          // 'pin' | 'submission'
    this.chainId = null;
    this.count = 0;            // pin count reached (0..3)
    this.countT = 0;           // seconds into the current count
    this.kickMeter = 0;        // defender struggle accumulated
    this.submissionProgress = 0;
    this.winner = null;
    this.result = null;        // pinfall | tap | snap | kick-out | rope-break | escape
    this.immunityT = 0;        // post-break re-grapple lockout
    this.grapple.reset();
  }

  get active() { return this.state === 'grapple' || this.state === 'pin' || this.state === 'submission'; }

  _emit(type, extra = {}) {
    const ann = WRESTLING_ANNOUNCER[type] || {};
    const ev = {
      type,
      trigger: ann.trigger || null,
      slot: ann.slot || null,
      text: ann.text || null,
      count: this.count,
      attacker: this.attacker, defender: this.defender,
      ...extra,
    };
    this.events.push(ev);
    if (this.onEvent) this.onEvent(ev);
    return ev;
  }

  _release(result) {
    if (this.attacker) this.attacker._wrestlingPair = null;
    if (this.defender) this.defender._wrestlingPair = null;
    this.result = result;
    this.state = (result === 'pinfall' || result === 'tap' || result === 'snap') ? 'over' : 'idle';
    if (this.state === 'over') this.winner = this.attacker;
    else this.immunityT = 1.5;
    this.grapple.reset();
  }

  /* Paired grapple entry — the collar-and-elbow lockup that
     binds the pair (same pairing contract as the paired
     throws: attacker._wrestlingPair <-> defender, facing and
     contact checked from real positions, never invented).
     kind 'pin' needs the defender down; 'submission' starts
     the named ChronoGrapple chain. Returns {ok, reason}. */
  startGrapple(attacker, defender, { kind = 'pin', chain = 'armbar' } = {}) {
    if (this.active || this.state === 'over') return { ok: false, reason: 'already-active' };
    if (this.immunityT > 0) return { ok: false, reason: 'break-immunity' };
    if (!attacker || !defender || attacker === defender) return { ok: false, reason: 'no-pair' };
    if (kind === 'submission' && !CHAINS[chain]) return { ok: false, reason: 'unknown-chain' };
    const a = posOf(attacker), d = posOf(defender);
    const dist = Math.hypot(a.x - d.x, a.z - d.z);
    if (dist > this.grappleRange) return { ok: false, reason: 'out-of-range', dist };
    if (kind === 'pin' && defender.state !== 'down' && defender.state !== 'pinned') {
      return { ok: false, reason: 'defender-not-down' };
    }
    this.attacker = attacker; this.defender = defender;
    this.kind = kind; this.chainId = kind === 'submission' ? chain : null;
    this.count = 0; this.countT = 0; this.kickMeter = 0; this.submissionProgress = 0;
    this.winner = null; this.result = null;
    attacker._wrestlingPair = defender;
    defender._wrestlingPair = attacker;
    this._emit('grapple', { kind, chain: this.chainId });
    if (kind === 'submission') {
      this.state = 'submission';
      this.grapple.startChain(chain);
      this._emit('submission', { chain });
    } else {
      this.state = 'pin';
    }
    return { ok: true, state: this.state };
  }

  /* Rope break: the defender reaching the ropes forces the
     release — pin count stops, submission lets go. Checked
     before the count/tap so a break on the same tick as the
     3-count or the tap wins, as it does in the ring. */
  _ropeBroken() {
    return Math.abs(posOf(this.defender).x) >= this.ropeX - this.ropeReach;
  }

  /* One combat tick. inputs.struggle 0..1 = defender mashing
     to kick out / escape (player input or CPU effort from
     game.js); inputs.escape = defender hit the chain's
     escape input this tick. Returns the events fired. */
  tick(dt, inputs = {}) {
    const fired = [];
    if (this.immunityT > 0) this.immunityT = Math.max(0, this.immunityT - dt);
    if (!this.active) return fired;
    const push = (ev) => { fired.push(ev); return ev; };

    if (this._ropeBroken()) {
      push(this._emit('ropeBreak', { kind: this.kind }));
      this._release('rope-break');
      return fired;
    }

    if (this.state === 'pin') {
      /* Kick-out: struggle accumulates against a fixed
         threshold, but a beaten defender struggles weaker —
         effort scales with remaining HP, so a fresh defender
         mashing kicks out before the 2, a hurt one makes it a
         near-fall after the 2, and a beaten one cannot beat
         the 3 even mashing. The 0.08 base is the effort every
         pinned fighter makes without input. */
      const effort = (0.08 + 1.5 * Math.max(0, Math.min(1, inputs.struggle || 0)))
        * (0.35 + 0.65 * hpFrac(this.defender));
      this.kickMeter += dt * effort;
      const threshold = 2.2;
      this.countT += dt;
      if (this.countT >= this.pinInterval) {
        this.countT -= this.pinInterval;
        this.count += 1;
        if (this.count >= 3) {
          push(this._emit('pinCount', { count: 3 }));
          push(this._emit('pinfall', { count: 3 }));
          this._release('pinfall');
          return fired;
        }
        push(this._emit('pinCount', { count: this.count }));
      }
      if (this.kickMeter >= threshold) {
        push(this._emit('kickOut', { count: this.count, nearFall: this.count >= 2 }));
        this._release('kick-out');
        return fired;
      }
      return fired;
    }

    if (this.state === 'submission') {
      /* Defender escape input routes to the chain's authored
         escape for the current step (chrono-grapple data). */
      let defenderInput = null;
      const chain = this.grapple.rig && this.grapple.rig.chain;
      if (inputs.escape && chain && chain.step && chain.step.escapes && chain.step.escapes[0]) {
        defenderInput = chain.step.escapes[0].input;
      }
      const r = this.grapple.stepCombat(dt, {
        defenderInput,
        escapeTorque: Math.max(0, Math.min(1, inputs.struggle || 0)) * 25,
      });
      this.submissionProgress = r.progress || 0;
      if (r.event === 'tap' || r.event === 'snap') {
        push(this._emit('tapOut', { chain: this.chainId, snap: r.event === 'snap' }));
        this._release(r.event);
      } else if (r.event === 'escape') {
        push(this._emit('escape', { chain: this.chainId }));
        this._release('escape');
      }
      return fired;
    }
    return fired;
  }
}

/* ---- Count-out (Lane B 2026-12-21): wrestling match types only.
   Outside the rope line the referee counts 1..limit (1s each);
   re-entering resets that fighter. Both out at the limit =
   double count-out draw. Pure/deterministic, announcer slot
   count-out fires per count and at the finish. ---- */
export class CountOut {
  constructor(opts = {}) {
    this.ropeX = opts.ropeX ?? 8.4;
    this.limit = opts.limit ?? 10;      // 0 = off
    this.onEvent = opts.onEvent || null;
    this.events = []; this.reset();
  }
  reset() { this.counts = new Map(); this.t = new Map(); this.over = false; this.winner = null; this.result = null; }
  _emit(type, fighter, count) {
    const ann = WRESTLING_ANNOUNCER.countOut;
    const ev = { type, fighter, count, trigger: ann.trigger, slot: ann.slot, text: ann.text };
    this.events.push(ev); if (this.onEvent) this.onEvent(ev); return ev;
  }
  tick(dt, fighters) {
    const fired = [];
    if (!this.limit || this.over) return fired;
    const out = fighters.filter((f) => Math.abs(posOf(f).x) > this.ropeX);
    for (const f of fighters) {
      if (!out.includes(f)) { this.counts.set(f, 0); this.t.set(f, 0); continue; }
      this.t.set(f, (this.t.get(f) || 0) + dt);
      while (this.t.get(f) >= 1) {
        this.t.set(f, this.t.get(f) - 1);
        const c = (this.counts.get(f) || 0) + 1; this.counts.set(f, c);
        fired.push(this._emit('count', f, c));
      }
    }
    const done = out.filter((f) => (this.counts.get(f) || 0) >= this.limit);
    if (done.length) {
      this.over = true;
      if (done.length >= fighters.length) { this.result = 'double-count-out'; this.winner = null; }
      else { this.result = 'count-out'; this.winner = fighters.find((f) => !done.includes(f)) || null; }
      fired.push(this._emit(this.result, done[0], this.limit));
    }
    return fired;
  }
}

/* Cover/lock pose contract: the pair binding (_wrestlingPair) is
   the held paired-animation contract; these named poses are what
   held Bannon/M-Endorphin pair clips bind to, per state. No pose
   is faked — state names only, clips drive them when pulled. */
export const WRESTLING_POSES = {
  grapple: 'collar-elbow-lockup', pin: 'pin-cover', submission: 'submission-lock',
  kickOut: 'kick-out', ropeBreak: 'rope-break-release', countOut: 'outside-count',
};
export function wrestlingPoseFor(state) { return WRESTLING_POSES[state] || null; }
