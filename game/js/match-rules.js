/* ============================================================
   WESTERN HEART — Match types (lane E mode completion, 2026-12-21)
   Tekken-base law: the DEFAULT match is Tekken — KO / rounds /
   health, no pin, no submission, no count-out. Wrestling finishes
   exist ONLY as selectable match types on top of that base.
   Additive: no WH system is removed by any type; a type only
   switches the finish layer on.

   This module is DATA + pure mapping (no DOM, no THREE), so the
   menu lane can render it as visual cards (never a text dump)
   and modes.js/game.js can consume the same opts.

   MENU HOOK (lane B owns the files — exact hook, do not guess):
   1. game/js/versus-setup.js buildRows(): add one segRow after
      GUARD DAMAGE:
        segRow('MATCH TYPE', matchTypeSub(r.matchType),
          MATCH_TYPES.map((m) => [m.id, m.name]),
          r.matchType, (v) => setRules({ matchType: v }), matchTypeSub)
      importing { MATCH_TYPES, matchTypeSub } from './match-rules.js'.
      Render as the existing tk-seg visual control; on the mode
      cards screen render MATCH_TYPES as cards with m.name/m.desc.
   2. game/js/rules.js: matchType default 'tekken' (landed lane E).
   3. game/js/modes.js _beginVersus(): pass
        ...matchTypeOpts(getRules().matchType, stage)
      into the startFight opts (stage = chosen stage def).
   4. game/js/game.js startMatch(): opts.wrestling already gates
      WrestlingMatch; construct it with
        new WrestlingMatch({ ropeX: stage.dims.wallDistance,
          ringHalf: stage.ropes ? 3.95 : stage.dims.wallDistance,
          countOut: opts.countOut !== false, onEvent })
      and in the fight tick, when wrestlingRules && !wm.active:
        wm.tickCountOut(dt, { p1: this.p1, p2: this.p2 })
      _onWrestlingEvent: countTick -> hudNote('COUNT ' + ev.count)
      (reset:true clears it); countOut -> like pinfall/tapOut:
      this._wrestlingFinish = ev; loser.hp = 0 (draw: both hp = 0);
      _endRound banner 'COUNT OUT!' / 'DOUBLE COUNT OUT!'.
   Until lane B lands 1+3, ?wrestling=1 still opts in per match
   and the default remains pure Tekken.
   ============================================================ */

export const MATCH_TYPES = [
  { id: 'tekken', name: 'TEKKEN', origin: 'tekken',
    desc: 'The base game. KO, rounds, health. No pins, no submissions, no count-out.',
    wrestling: false, pin: false, submission: false, countOut: false, cage: false },
  { id: 'pinfall', name: 'PINFALL', origin: 'wh-wrestling',
    desc: 'Tekken rounds plus the cover: downed foe, BLOCK to pin, 1-2-3 or kick out.',
    wrestling: true, pin: true, submission: false, countOut: true, cage: false },
  { id: 'submission', name: 'SUBMISSION', origin: 'wh-wrestling',
    desc: 'Tekken rounds plus the lock: BLOCK+DOWN chains, tap out or escape. Rope break saves.',
    wrestling: true, pin: false, submission: true, countOut: true, cage: false },
  { id: 'wrestling', name: 'WRESTLING', origin: 'wh-wrestling',
    desc: 'Full finish layer: pin, submission, rope break and the 10-count outside the ring.',
    wrestling: true, pin: true, submission: true, countOut: true, cage: false },
  { id: 'cage', name: 'STEEL CAGE', origin: 'wh-wrestling',
    desc: 'Wrestling finishes inside the cage arena. No count-out — there is no outside.',
    wrestling: true, pin: true, submission: true, countOut: false, cage: true,
    stageId: 'nm-cage' },
  { id: 'falls-anywhere', name: 'FALLS COUNT ANYWHERE', origin: 'wh-wrestling',
    desc: 'Pin or submit anywhere, backstage included. No count-out, no rope break.',
    wrestling: true, pin: true, submission: true, countOut: false, cage: false },
];

export const DEFAULT_MATCH_TYPE = 'tekken';

/* Menu ids (menu-flow-data.js MATCH_TYPES) vs canonical ids here:
   the versus-setup menu writes 'pin', this module's canonical id is
   'pinfall'. Without the alias getMatchType('pin') silently fell
   back to Tekken and the PIN MATCH selection did nothing. */
export const MATCH_TYPE_ALIASES = { pin: 'pinfall', falls: 'falls-anywhere' };
export function getMatchType(id) {
  const canonical = MATCH_TYPE_ALIASES[id] || id;
  return MATCH_TYPES.find((m) => m.id === canonical) || MATCH_TYPES[0];
}

export function matchTypeSub(id) {
  return getMatchType(id).desc;
}

/* Pure mapping to startMatch opts. stage = stage def (optional);
   a cage type forces its arena, a non-ring arena disables
   count-out (backstage has no outside to count). */
export function matchTypeOpts(id, stage) {
  const m = getMatchType(id);
  const ring = !stage || !!stage.ropes;
  return {
    matchType: m.id,
    wrestling: m.wrestling,
    pin: m.pin,
    submission: m.submission,
    countOut: m.countOut && ring,
    ...(m.stageId ? { stage: m.stageId } : {}),
  };
}
