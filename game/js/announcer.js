/* ============================================================
   WESTERN HEART — Announcer director (owner pack, 2026-12-21)
   CvS2 Mark of the Millennium model: nonstop announcer —
   pre-fight sayings, random fight commentary, advantage/cool
   calls, near-death finish prompts, kill/KO, win/lose.
   Clips: game/data/voices/announcer.json (115 unique recorded
   clips) + game/assets/voices/announcer/*.wav (exact owner WAVs).
   Shared pack: Cape Jones Pantera fight episode + Immortal
   Kombat pull the same manifest/triggers (owner 2026-12-21).

   Rules: shuffle-bag pools (no repeat until pool exhausted),
   per-trigger cooldowns, priority interrupt — match-flow lines
   (round/fight/KO/win/lose) cut random commentary, randoms
   never stomp a line already speaking. Playback delegates to
   voice.js (voice bus + BGM ducking); this module only decides
   WHAT plays and WHEN. Never throws into the fight loop.
   ============================================================ */
import { voice } from './voice.js';

export const ANNOUNCER_COOLDOWN_MS = {
  'pre-fight': 0, 'round-1': 0, 'round-2': 0, 'round-3': 0, 'round-4': 0,
  'round-5': 0, 'final-round': 0, 'sudden-death': 0, fight: 0, ko: 0,
  perfect: 0, 'you-win': 0, winner: 0, 'you-lose': 0,
  'kill-ko': 6000, 'near-death': 8000, 'missed-counter': 9000,
  hype: 14000, advantage: 14000, 'clean-hit': 6000, 'hard-hit': 6000,
  'critical-hit': 7000, 'powerful-hit': 9000, 'hit-reaction': 6000,
  'random-comment': 11000, 'first-attack': 0, combo: 9000, 'big-damage': 8000,
  'counter-hit': 7000, 'time-low': 15000, comeback: 12000, 'quick-strike': 8000,
  'double-ko': 0, draw: 0, continue: 0, 'continue-count': 0, 'new-challenger': 0,
  // Wrestling beats (owner item 4, recorded 2026-12-21 14:18 CST batch):
  // match-flow priority, no cooldown — the count must land on every count.
  'pin-count': 0, 'kick-out': 0, pinfall: 0, submission: 0, 'rope-break': 0,
  'grapple-lock': 0, 'count-out': 0, 'tap-out': 0,
  menu: 60000, intro: 120000, 'groove-select': 30000, 'next-battle': 0, 'time-up': 0,
  // To-record slots (wired 2026-12-21 lane A; silent until owner records):
  'weapon-pickup': 8000, 'weapon-thumbtacks': 0, 'weapon-break': 8000, // weapons/Inferno to-record slots Dec 27 (silent until recorded)
  'game-over': 0, champion: 0, 'character-select': 30000, 'stage-select': 30000,
  versus: 0, 'match-point': 0,
};

export function poolsFromManifest(manifest) {
  const clips = (manifest && manifest.clips) || [];
  const byId = new Map(clips.map((c) => [c.id, c]));
  const pools = {};
  for (const [trigger, ids] of Object.entries((manifest && manifest.pools) || {})) {
    pools[trigger] = ids.map((id) => byId.get(id)).filter((c) => c && c.file);
  }
  // Fallback: derive from clip triggers if pools table is absent.
  if (!Object.keys(pools).length) {
    for (const c of clips) if (c.file) (pools[c.trigger] ||= []).push(c);
  }
  return pools;
}

export class AnnouncerDirector {
  constructor({ play, stop, now, random } = {}) {
    this._play = play || ((clip) => voice.announceClip(clip));
    this._stop = stop || (() => voice.stopAnnouncer());
    this._now = now || (() => Date.now());
    this._random = random || Math.random;
    this.pools = {};
    this._bags = new Map();      // trigger -> shuffled remaining clips
    this._lastAt = new Map();    // trigger -> last play ms
    this._busyUntil = 0;
    this._busyPriority = -1;
    this._loading = null;
  }

  setManifest(manifest) { this.pools = poolsFromManifest(manifest); return this; }

  async load() {
    if (Object.keys(this.pools).length) return this;
    if (!this._loading) {
      this._loading = voice.loadManifest('announcer')
        .then((m) => { if (m) this.setManifest(m); })
        .catch(() => {});
    }
    await this._loading;
    return this;
  }

  _draw(trigger) {
    const pool = this.pools[trigger] || [];
    if (!pool.length) return null;
    let bag = this._bags.get(trigger);
    if (!bag || !bag.length) {
      bag = [...pool];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(this._random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      this._bags.set(trigger, bag);
    }
    return bag.pop();
  }

  /* trigger(name, {chance, priority, cooldownMs, delayMs})
     Returns the clip played (or scheduled), null if gated out. */
  trigger(name, opts = {}) {
    try {
      const now = this._now();
      const pool = this.pools[name] || [];
      if (!pool.length) {
        // First trigger before manifest loads: load, then replay
        // match-flow calls so Round 1 / Fight are never lost.
        // Manifest already loaded + no pool = a to-record slot
        // (e.g. pin-count): stay silent. Replaying here looped
        // forever, since load() returns instantly once pools exist
        // and the to-record pool never appears (2026-12-21 fix).
        if (!Object.keys(this.pools).length) {
          this.load().then(() => {
            if ((opts.priority ?? 100) >= 90 && (this.pools[name] || []).length) this.trigger(name, opts);
          });
        }
        return null;
      }
      if (opts.chance != null && this._random() > opts.chance) return null;
      const cooldown = opts.cooldownMs ?? ANNOUNCER_COOLDOWN_MS[name] ?? 6000;
      if (cooldown && now - (this._lastAt.get(name) || -Infinity) < cooldown) return null;
      const priority = opts.priority ?? pool[0].priority ?? 30;
      const busy = now < this._busyUntil;
      if (busy && priority < 100 && priority <= this._busyPriority && !opts.delayMs) return null;
      const clip = opts.clipId ? (pool.find((c) => c.id === opts.clipId) || this._draw(name)) : this._draw(name);
      if (!clip) return null;
      const startAt = now + (opts.delayMs || 0);
      this._lastAt.set(name, startAt);
      this._busyUntil = startAt + (clip.durationSec || 2) * 1000;
      const interrupt = busy && priority >= this._busyPriority;
      const fire = () => { if (interrupt) this._stop(); this._play(clip); };
      this._busyPriority = priority;
      if (opts.delayMs) setTimeout(fire, opts.delayMs); else fire();
      return clip;
    } catch (e) { return null; }
  }

  reset() { this._bags.clear(); this._lastAt.clear(); this._busyUntil = 0; this._busyPriority = -1; }
}

export const announcer = new AnnouncerDirector();
