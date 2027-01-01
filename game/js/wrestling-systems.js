/* ============================================================
   WESTERN HEART — Wrestling systems (owner item 4, 2026-12-21)
   Pin count 1-2-3 + kick-out, submission / tap-out, rope
   break, and the paired grapple that enters them — wired
   into the match flow in game.js (opt-in wrestling rules:
   ?wrestling=1 or startMatch opts.wrestling; the default
   Tekken round flow is untouched).

   COMPLETION (2026-12-21, first on main f1c2661, recreated on main f397d8b, rebased onto main b4349b5 (arena 49/49 + Lane B + Lanes E/F merged)): cover/lock poses,
   a real WRESTLING menu entry (modes.js/main.js/menus.js/
   mainmenu.js, wrestling rules on), and the full ring-out
   count-out system below (referee 10-count wired to the
   recorded count-out announcer pool, PR #1951).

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
   - Announcer lines are the owner's recordings (14:18 CST
     batch 2026-12-21 filled the to-record slots: locked-up,
     pin count 1-2-3, kick-out, pinfall, rope-break,
     submission/he-submits, tap-out, count-out). Events carry
     the trigger + slot id; announcer.js plays the recorded
     pool for the trigger. The ring-out count system
     (tickRingOut) fires the recorded count-out pool at 10.

   Pure module: no THREE, no DOM, no fetch, no Math.random.
   Fighters are duck-typed ({ hp, maxHp, state, root } —
   the real Fighter, or a plain object in tests).
   Deterministic: identical dt/input sequences give
   identical event sequences (asserted in
   test/wrestling-systems.test.mjs).
   ============================================================ */
import { ChronoGrapple, CHAINS } from './chrono-grapple.js';

export const WRESTLING_VERSION = '1.1.0-20261221';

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
  tapOut:     { trigger: 'tap-out',      slot: 'to-record-tap-out',      text: 'Tap out!' },
  ropeBreak:  { trigger: 'rope-break',   slot: 'to-record-rope-break',   text: 'Rope break!' },
  escape:     { trigger: 'submission',   slot: 'to-record-submission',   text: 'Submission!' },
  countOut:   { trigger: 'count-out',    slot: 'to-record-count-out',    text: 'Count out!' },
  doubleCountOut: { trigger: 'count-out', slot: 'to-record-count-out', text: 'Double count out!' },
};

export const SUBMISSION_CHAINS = Object.keys(CHAINS);

/* Cover / lock poses — held-source geometry, not invented clips.
   Pin cover numbers are the MEASURED normal-pin-cover gate from
   mhvnsnt/M-Endorphin docs/TIRED_PIN_GATE.md (owner correction
   2026-12-18): chest separation <= 0.40 m XZ, pelvis separation
   <= 0.90 m, defender knee raised >= 0.20 m with the attacker's
   hand <= 0.40 m from the defender's leg/foot (the leg hook);
   normal-pin branches named there: Slapjack, Running Knee
   Strike 6, Rolling Pin. The lock is the collar-and-elbow
   lockup (owner verdict 2026-12-20, Bannon: grapple lockup is
   collar-and-elbow, exact from the 2K26/M-Endorphin source):
   one hand on the collar (neck/shoulder), one hand on the
   elbow, chest-to-chest contact. Poses ride the fighter's OWN
   held clip slots (crouchHold for the cover, grab for the
   lock — never another character's clips) with the existing
   two-bone IK solver (fighter.js _ik) placing the hands on
   these targets; game.js feeds the targets from the real
   defender bones every tick. */
export const WRESTLING_POSES = {
  cover: {
    id: 'pin-cover', state: 'wrestlingCover',
    clip: 'crouchHold', clipFallback: 'crouch', lean: 0.55,
    geometry: { chestSepMax: 0.40, pelvisSepMax: 0.90, kneeRaiseMin: 0.20, handToLegMax: 0.40 },
    hands: { right: 'defender-leg-hook', left: 'mat-beside-defender-chest' },
    source: 'M-Endorphin docs/TIRED_PIN_GATE.md measured NORMAL-PIN-COVER (Slapjack / Running Knee Strike 6 / Rolling Pin branches)',
  },
  lock: {
    id: 'collar-elbow-lock', state: 'wrestlingLock',
    clip: 'grab', clipFallback: 'stance', lean: 0.30,
    geometry: { chestSepMax: 0.55, pelvisSepMax: 0.90 },
    hands: { right: 'defender-collar', left: 'defender-elbow' },
    source: 'Owner 2026-12-20 collar-and-elbow lockup verdict (Bannon, 2K26/M-Endorphin source pairing)',
  },
};
export function poseForKind(kind) {
  return kind === 'pin' ? WRESTLING_POSES.cover : WRESTLING_POSES.lock;
}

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
     distance), ringOutX/ringOutZ (outside the ring/apron
     beyond these; default = ropeX on x, unbounded on z),
     countOutLimit (referee count, default 10),
     countInterval (seconds per referee count, default 1),
     onEvent(event), grapple (injectable ChronoGrapple). */
  constructor(opts = {}) {
    this.ropeX = opts.ropeX ?? 8.4;
    this.ropeReach = opts.ropeReach ?? 0.9;
    this.pinInterval = opts.pinInterval ?? 0.85;
    this.grappleRange = opts.grappleRange ?? 1.7;
    this.ringOutX = opts.ringOutX ?? this.ropeX;
    this.ringOutZ = opts.ringOutZ ?? Infinity;
    this.countOutLimit = opts.countOutLimit ?? 10;
    this.countInterval = opts.countInterval ?? 1.0;
    this.ringHalf = opts.ringHalf ?? this.ringOutX; // Lane E: outside-ring line for tickCountOut
    this.countOutEnabled = opts.countOut !== false; // Lane E: cage/backstage match types disable
    this.pinEnabled = opts.pin !== false; // pin-only match type
    this.submissionEnabled = opts.submission !== false; // submission-only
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
    this.result = null;        // pinfall | tap | snap | kick-out | rope-break | escape | count-out | double-count-out
    this.immunityT = 0;        // post-break re-grapple lockout
    this.ringOut = new Map();  // fighter -> { count, t } referee count state
    this.outside = { p1: 0, p2: 0 }; // Lane E tickCountOut referee counts by side
    this._outsideT = { p1: 0, p2: 0 };
    this.countOutWinner = null; // 'p1' | 'p2' | 'draw' (Lane E)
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
    this.state = (result === 'pinfall' || result === 'tap' || result === 'snap' || result === 'count-out' || result === 'double-count-out') ? 'over' : 'idle';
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
    if (kind === 'pin' && !this.pinEnabled) return { ok: false, reason: 'pin-disabled' };
    if (kind === 'submission' && !this.submissionEnabled) return { ok: false, reason: 'submission-disabled' };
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

  /* Ring-out / count-out: a fighter outside the ring bounds
     (beyond the ropes/apron: |x| > ringOutX or |z| > ringOutZ)
     is counted by the referee, one count per countInterval,
     up to countOutLimit (10). Re-entering the ring resets that
     fighter's count to zero. Both fighters outside are both
     counted; both reaching the limit on the same tick is a
     double count-out (draw). The count pauses while a pin or
     submission is active (the finish in the ring owns the
     referee) and after the match is over. At the limit the
     recorded count-out announcer pool fires (trigger
     'count-out', owner 14:18 CST batch) and the fighter still
     inside wins. Returns the events fired this tick:
     ringOutCount {fighter, count}, ringOutReset {fighter},
     countOut {winner, loser, count}, doubleCountOut {count}. */
  isOutside(fighter) {
    const p = posOf(fighter);
    return Math.abs(p.x) > this.ringOutX || Math.abs(p.z) > this.ringOutZ;
  }

  tickRingOut(dt, fighters) {
    const fired = [];
    if (!this.countOutEnabled || this.state === 'over' || this.active || !fighters) return fired;
    const push = (ev) => { fired.push(ev); return ev; };
    const countedOut = [];
    for (const f of fighters) {
      if (!f || f.hp <= 0) { this.ringOut.delete(f); continue; }
      if (!this.isOutside(f)) {
        if (this.ringOut.has(f)) {
          this.ringOut.delete(f);
          push(this._emit('ringOutReset', { fighter: f, count: 0 }));
        }
        continue;
      }
      let st = this.ringOut.get(f);
      if (!st) { st = { count: 0, t: 0 }; this.ringOut.set(f, st); }
      st.t += dt;
      while (st.t >= this.countInterval && st.count < this.countOutLimit) {
        st.t -= this.countInterval;
        st.count += 1;
        push(this._emit('ringOutCount', { fighter: f, count: st.count, limit: this.countOutLimit }));
      }
      if (st.count >= this.countOutLimit) countedOut.push(f);
    }
    if (countedOut.length >= 2) {
      this.winner = null;
      this.result = 'double-count-out';
      this.state = 'over';
      push(this._emit('doubleCountOut', { count: this.countOutLimit, fighters: countedOut.slice() }));
      // doubleCountOut shares the recorded count-out pool.
      const ev = fired[fired.length - 1];
      ev.trigger = WRESTLING_ANNOUNCER.countOut.trigger;
      ev.slot = WRESTLING_ANNOUNCER.countOut.slot;
      ev.text = WRESTLING_ANNOUNCER.countOut.text;
    } else if (countedOut.length === 1) {
      const loser = countedOut[0];
      const winner = fighters.find((f) => f && f !== loser) || null;
      this.winner = winner;
      this.result = 'count-out';
      this.state = 'over';
      this.attacker = winner; this.defender = loser;
      push(this._emit('countOut', { winner, loser, count: this.countOutLimit }));
    }
    return fired;
  }

  /* Lane E side-keyed count-out (match-rules.js match types):
     same referee 10-count as tickRingOut, keyed by side for
     stages whose outside line is ringHalf (inside the ropes).
     Events: countTick {side, count}, countOut {loserSide,
     winnerSide}, doubleCountOut; announcer slot carried. */
  tickCountOut(dt, pair) {
    const fired = [];
    if (!this.countOutEnabled || this.state === 'over' || this.active || !pair) return fired;
    const ann = WRESTLING_ANNOUNCER.countOut;
    const done = [];
    for (const side of ['p1', 'p2']) {
      const f = pair[side];
      if (!f || Math.abs(posOf(f).x) <= this.ringHalf) {
        this.outside[side] = 0; this._outsideT[side] = 0; continue;
      }
      this._outsideT[side] += dt;
      while (this._outsideT[side] >= this.countInterval - 1e-9 && this.outside[side] < this.countOutLimit) {
        this._outsideT[side] -= this.countInterval;
        this.outside[side] += 1;
        fired.push(this._emit('countTick', { side, count: this.outside[side], limit: this.countOutLimit, trigger: ann.trigger, slot: ann.slot, text: ann.text }));
      }
      if (this.outside[side] >= this.countOutLimit) done.push(side);
    }
    if (done.length >= 2) {
      this.countOutWinner = 'draw'; this.winner = null;
      this.result = 'double-count-out'; this.state = 'over';
      fired.push(this._emit('doubleCountOut', { count: this.countOutLimit, trigger: ann.trigger, slot: ann.slot, text: ann.text }));
    } else if (done.length === 1) {
      const loserSide = done[0], winnerSide = loserSide === 'p1' ? 'p2' : 'p1';
      this.countOutWinner = winnerSide;
      this.winner = pair[winnerSide] || null;
      this.result = 'count-out'; this.state = 'over';
      fired.push(this._emit('countOut', { loserSide, winnerSide, count: this.countOutLimit, trigger: ann.trigger, slot: ann.slot, text: ann.text }));
    }
    return fired;
  }

  /* Current referee count for a fighter (0 = inside / no count). */
  ringOutCountOf(fighter) {
    const st = this.ringOut.get(fighter);
    return st ? st.count : 0;
  }
}

/* ---- CountOut (Lane B 2026-12-21, kept through the wrestling
   completion rebase): standalone referee count for wrestling
   match types only. Outside the rope line the referee counts
   1..limit (1s each); re-entering resets that fighter. Both
   out at the limit = double count-out draw. Pure/deterministic,
   announcer slot count-out fires per count and at the finish.
   WrestlingMatch.tickRingOut above is the in-match system
   (pauses in pin/submission); this is the match-type helper
   Lane B tests/rules bind to. ---- */
export class CountOut {
  constructor(opts = {}) {
    this.ropeX = opts.ropeX ?? 8.4;
    this.limit = opts.limit ?? 10;      // 0 = off
    this.onEvent = opts.onEvent || null;
    this.events = []; this.reset();
  }
  reset() { this.counts = new Map(); this.t = new Map(); this.over = false; this.winner = null; this.loser = null; this.result = null; }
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
      if (!out.includes(f)) {
        if ((this.counts.get(f) || 0) > 0) fired.push({ ...this._emit('countOutReset', f, 0), reset: true });
        this.counts.set(f, 0); this.t.set(f, 0); continue;
      }
      this.t.set(f, (this.t.get(f) || 0) + dt);
      while (this.t.get(f) >= 1 - 1e-9) {
        this.t.set(f, this.t.get(f) - 1);
        const c = (this.counts.get(f) || 0) + 1; this.counts.set(f, c);
        fired.push(this._emit('countOutTick', f, c));
      }
    }
    const done = out.filter((f) => (this.counts.get(f) || 0) >= this.limit);
    if (done.length) {
      this.over = true;
      if (done.length >= fighters.length) { this.result = 'double-count-out'; this.winner = null; this.loser = null; }
      else { this.result = 'count-out'; this.loser = done[0]; this.winner = fighters.find((f) => !done.includes(f)) || null; }
      fired.push(this._emit(this.result === 'double-count-out' ? 'doubleCountOut' : 'countOut', done[0], this.limit));
    }
    return fired;
  }
}

/* Lane B pose-name contract, aliased onto the held-source poses
   above: pin -> WRESTLING_POSES.cover.id ('pin-cover'),
   grapple -> collar-and-elbow lockup. State names only; the
   geometry/clip/IK contract lives in WRESTLING_POSES. */
export const WRESTLING_POSE_NAMES = {
  grapple: 'collar-elbow-lockup', pin: WRESTLING_POSES.cover.id, submission: 'submission-lock',
  kickOut: 'kick-out', ropeBreak: 'rope-break-release', countOut: 'outside-count',
};
export function wrestlingPoseFor(state) { return WRESTLING_POSE_NAMES[state] || null; }
