/* ============================================================
   WESTERN HEART — Game Modes
   Round-1: VERSUS · ARCADE · STORY (reincarnation) · TRAINING ·
   FIGHT LAB — GUNGAKU 軍楽 (programmable dummy; builds on training)
   Round-2 (Lane G): SURVIVAL · TIME ATTACK · TEAM BATTLE (Tekken,
   researched — docs/modes/TEKKEN-MODES-RESEARCH.md) ·
   不死クォンバット · SOUL SURGE GAUNTLET · TRADER'S MIMIC
   (WH originals, grounded in CANON.md — cited per mode)

   Canon grounding (CANON.md):
   • Versus = no reincarnation.
   • Story/career = death forces REINCARNATION — "death is not
     failure. It is the mechanism." Your actions influence who you
     become next — "that is the entire game."
   • The nine souls: RIN, BYOU, TOU, SHA, KAI, JIN, RETSU, ZEN, GYOU.
   • Diablo is an INTRUDER (not one of the nine). He may take an
     interest in a soul that keeps dying.
   • Final boss = the Assembled Soul — "It is you, assembled."
     A composite of all nine fighting styles, including yours.
   • The Trial ladder: Tree of Life (Wood) → Plains of Chi-U (Fire) →
     Octagonal Shrine (Earth) → Helix Palace (Metal) → Palace of
     Dreaming (Water) → Phantom Marketplace (the Trader: trade one
     force for another) → the Shrine (final ascent).

   The top half of this file (FORCES, ladders, reincarnation math) is
   DOM-free and unit-testable in node. ModeController wires it to the
   DOM and the Game.
   ============================================================ */
import { getRules } from './rules.js';
import { announcer } from './announcer.js';

import { playCutscene, EM_CUTSCENES } from './cutscenes.js';
import { matchTypeOpts } from './match-rules.js';
import { sanitizeCageWeapons } from './cage-weapon-select.js';
import { openingPlanForMode } from './tekken-presentation.js';

/* God Within mode (branch godwithin/wiring-20261126, owner order
   2026-11-26): the Devil Within / Urban Reign / Def Jam / Sato
   transmigration stack, reskinned into WH canon, wired onto the
   STORY Trial spine. Pure data + logic, no DOM — see
   game/js/godwithin.js for provenance, the reskin map and the gaps. */
import { GODWITHIN_MODE, GODWITHIN_RUNGS, GODWITHIN_ANCHORS, GODWITHIN_CHAPTERS, GODWITHIN_ECONOMY, GODWITHIN_RNF, chooseGodwithinVessels, godwithinVesselPool, createGodwithinRun, godwithinNextFoe, godwithinMarkWin, godwithinRungProgress, godwithinChapterForRung, godwithinRecordDream, godwithinRecordVoyage, godwithinRecordFace, rnfScoreFacePick, godwithinRnfFaceFor } from './godwithin.js';

/* Eastern Mind face-assembly art for the reincarnation screen:
   the original game's own eyes / noses / mouths (D_FACE bitmaps),
   verified by viewing. The returning soul assembles its new face
   in pieces — CANON.md §1/§8 "The Two Laws of Death". */
const EM_FACE = {
  eyes: [
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b011_40x39.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b012_40x39.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b042_88x61.png',
  ],
  nose: [
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b009_92x94.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b025_51x64.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b033_59x68.png',
  ],
  mouth: [
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b004_108x93.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b002_113x108.png',
    '../teardown/eastern-mind/prologue-ending/bitmaps/D_FACE/D_FACE_b008_72x58.png',
  ],
};

/* ---------------- The Five Forces ----------------
   Canon rewards for claiming each land. Engine translation is honest:
   • WOOD  — "your reach extends"      → hitbox radius × 1.30
   • FIRE  — "strikes chip through guard" → chip damage × 2.2
   • EARTH — "your defense solidifies" → defense × 1.30
   • METAL — "you regenerate"           → +1 HP/s in-fight regen
     (rounds already reset HP to full, so the Trial's between-rounds
     healing becomes wounds closing as you fight)
   • WATER — "your movement quickens"  → walk speed × 1.25          */
export const FORCES = {
  wood:  { key: 'wood',  name: 'WOOD',  land: 'TREE OF LIFE',
           desc: 'Reach extends — your strikes land from further out.',
           apply: (s) => ({ ...s, reachMult: (s.reachMult || 1) * 1.30 }) },
  fire:  { key: 'fire',  name: 'FIRE',  land: 'PLAINS OF CHI-U',
           desc: 'Strikes chip through guard — blocking bleeds.',
           apply: (s) => ({ ...s, chipMult: (s.chipMult || 1) * 2.2 }) },
  earth: { key: 'earth', name: 'EARTH', land: 'OCTAGONAL SHRINE',
           desc: 'Defense solidifies — you take less damage.',
           apply: (s) => ({ ...s, defense: s.defense * 1.30 }) },
  metal: { key: 'metal', name: 'METAL', land: 'HELIX PALACE',
           desc: 'Regenerate — wounds close as you fight (+1 HP/s).',
           apply: (s) => ({ ...s, regenPerSec: (s.regenPerSec || 0) + 1 }) },
  water: { key: 'water', name: 'WATER', land: 'PALACE OF DREAMING',
           desc: 'Movement quickens — walk speed surges.',
           apply: (s) => ({ ...s, speed: Math.min(3.5, s.speed * 1.25) }) },
};
export const FORCE_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];

/* Default stats mirror Fighter's fallback (fighter.js). */
export const BASE_STATS = { speed: 2.8, jump: 7.2, power: 1.1, defense: 1.05 };

/* Apply a list of claimed force keys onto a base stats object.
   Returns a NEW object — never mutates the roster entry. */
export function applyForces(baseStats, forceKeys) {
  let s = { ...(baseStats || BASE_STATS) };
  for (const k of forceKeys || []) {
    const f = FORCES[k];
    if (f) s = f.apply(s);
  }
  return s;
}

/* ---------------- Story ladder (canon: The Trial) ---------------- */
export const STORY_STAGES = [
  { n: 1, key: 'wood', title: 'STAGE 1 — TREE OF LIFE',
    sub: 'Where souls begin. The Trial opens its eyes.',
    pool: ['pantera', 'demonio', 'skull', 'zui', 'sakura', 'michiko'], diff: 0.55 },
  { n: 2, key: 'fire', title: 'STAGE 2 — PLAINS OF CHI-U',
    sub: 'Confrontation under a burning sky.',
    pool: ['tou', 'retsu', 'bruno', 'thor', 'kingtyrant', 'slice'], diff: 0.62 },
  { n: 3, key: 'earth', title: 'STAGE 3 — OCTAGONAL SHRINE',
    sub: 'The source. The shrine stones are watching.',
    pool: ['zen', 'demonio', 'yukihyo', 'docfrank', 'purplerain'], diff: 0.68 },
  { n: 4, key: 'metal', title: 'STAGE 4 — HELIX PALACE',
    sub: 'Desire has five glowing rooms. Walk through all of them.',
    pool: ['samura1', 'cyborgx', 'burger', 'scimitar', 'negativo'], diff: 0.74 },
  { n: 5, key: 'water', title: 'STAGE 5 — PALACE OF DREAMING',
    sub: 'Change is the only law. The walls will not stay still.',
    pool: ['phantom', 'dio', 'nightwolf', 'star', 'awapop', 'kinpo'], diff: 0.80 },
  { n: 6, key: 'trade', title: 'STAGE 6 — PHANTOM MARKETPLACE',
    sub: 'The Trader buys and sells elemental forces. All transactions are final.',
    pool: ['scimitar', 'burger', 'awapop', 'slice'], diff: 0.85, trader: true },
  { n: 7, key: 'boss', title: 'FINAL — THE SHRINE',
    sub: 'The Assembled Soul waits. It is you, assembled.',
    pool: [], diff: 0.95, boss: true },
];

/* ---------------- Arcade ladder ----------------
   6 fights. No reincarnation — one life, classic rules. */
export const ARCADE_LADDER = [
  { n: 1, diff: 0.50, boss: false },
  { n: 2, diff: 0.58, boss: false },
  { n: 3, diff: 0.66, boss: false },
  { n: 4, diff: 0.74, boss: false },
  { n: 5, diff: 0.85, boss: false, fixed: 'diablo', name: 'DIABLO — SUB-BOSS' },
  { n: 6, diff: 0.95, boss: true, name: 'ASSEMBLED SOUL — FINAL' },
];

/* ---------------- Reincarnation ----------------
   Canon: "death is not failure. It is the mechanism." When a soul
   loses, it dies and returns in a new vessel. The new vessel is
   INFLUENCED BY the soul's actions — that is the entire game.

   We track a style profile per story run and score every roster
   vessel against it. Diablo (the intruder) only offers himself to
   souls that have died 3+ times — "the membrane let him in."  */
export const VESSEL_AFFINITY = {
  pantera:   { aggro: .7, grapple: 1,  defense: 0,  trick: 0,  surge: 0  },
  skull:     { aggro: 1,  grapple: .3, defense: 0,  trick: 0,  surge: 0  },
  dio:       { aggro: 1,  grapple: 0,  defense: 0,  trick: .2, surge: .4 },
  tou:       { aggro: .9, grapple: .4, defense: 0,  trick: 0,  surge: 0  },
  retsu:     { aggro: .8, grapple: .2, defense: 0,  trick: 0,  surge: 0  },
  negativo:  { aggro: .9, grapple: .2, defense: 0,  trick: .2, surge: 0  },
  kingtyrant:{ aggro: .5, grapple: .8, defense: 0,  trick: .3, surge: 0  },
  burger:    { aggro: .6, grapple: .5, defense: 0,  trick: 0,  surge: 0  },
  yukihyo:   { aggro: 0,  grapple: .6, defense: .6, trick: 0,  surge: 0  },
  demonio:   { aggro: .5, grapple: 0,  defense: .6, trick: .2, surge: .2 },
  rin:       { aggro: .4, grapple: .2, defense: .4, trick: .4, surge: .2 },
  thor:      { aggro: .2, grapple: .3, defense: .7, trick: 0,  surge: 0  },
  bruno:     { aggro: .3, grapple: .3, defense: .6, trick: 0,  surge: 0  },
  michiko:   { aggro: .3, grapple: 0,  defense: .5, trick: .3, surge: 0  },
  zen:       { aggro: 0,  grapple: 0,  defense: 1,  trick: .2, surge: 0  },
  waterfall: { aggro: .3, grapple: 0,  defense: .7, trick: .3, surge: 0  },
  samura1:   { aggro: .4, grapple: .2, defense: .6, trick: 0,  surge: 0  },
  zui:       { aggro: .3, grapple: 0,  defense: .4, trick: 1,  surge: 0  },
  byou:      { aggro: .2, grapple: 0,  defense: .3, trick: .8, surge: 0  },
  phantom:   { aggro: .3, grapple: 0,  defense: .2, trick: .8, surge: .5 },
  jin_soul:  { aggro: .3, grapple: 0,  defense: .2, trick: .7, surge: .2 },
  sakura:    { aggro: .3, grapple: 0,  defense: .3, trick: .7, surge: 0  },
  kinpo:     { aggro: .4, grapple: 0,  defense: .3, trick: .7, surge: 0  },
  awapop:    { aggro: .2, grapple: 0,  defense: .3, trick: .7, surge: .2 },
  sha:       { aggro: .2, grapple: 0,  defense: .4, trick: .8, surge: 0  },
  star:      { aggro: .3, grapple: 0,  defense: .2, trick: .7, surge: 0  },
  nightwolf: { aggro: .4, grapple: .2, defense: 0,  trick: .6, surge: 0  },
  purplerain:{ aggro: .3, grapple: 0,  defense: .2, trick: .6, surge: 0  },
  scimitar:  { aggro: .5, grapple: .2, defense: 0,  trick: .5, surge: 0  },
  slice:     { aggro: .5, grapple: .2, defense: 0,  trick: .4, surge: 0  },
  docfrank:  { aggro: .2, grapple: 0,  defense: .3, trick: .5, surge: 0  },
  kai:       { aggro: .6, grapple: .2, defense: 0,  trick: .4, surge: 0  },
  gyou:      { aggro: .4, grapple: 0,  defense: 0,  trick: .9, surge: .3 },
  cyborgx:   { aggro: .3, grapple: 0,  defense: .4, trick: .5, surge: .2 },
  torch:     { aggro: .5, grapple: 0,  defense: .2, trick: .3, surge: 0  },
  diablo:    { aggro: 1,  grapple: .3, defense: .3, trick: 0,  surge: .3 }, // intruder: deaths>=3 gate
};

/* Build a style profile (all 0..1) from accumulated match stats. */
export function styleProfile(acc) {
  const a = acc || {};
  const attacks = (a.punch || 0) + (a.kick || 0) + (a.grab || 0) + (a.surge || 0);
  const t = Math.max(1, a.time || 1);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  return {
    aggro:   clamp01((attacks / t) / 3),                 // ~3 attacks/sec = full aggro
    grapple: clamp01((a.grab || 0) / Math.max(1, attacks)),
    defense: clamp01((a.blockTime || 0) / t),
    trick:   clamp01((a.dodge || 0) / Math.max(1, attacks)) * 0.7
           + clamp01(((a.blockTime || 0) / t)) * 0.3,
    surge:   clamp01((a.surge || 0) / 3),                // 3 surges in a run = surge-hungry
  };
}

/* Pick 3 reincarnation candidates. Pure: (profile, rosterIds, currentId, deaths) -> [ids].
   The soul's actions weight the draw; a small deterministic jitter
   (seeded by deaths) breaks ties without pure randomness. */
export function chooseReincarnation(profile, rosterIds, currentId, deaths) {
  const scored = [];
  for (const id of rosterIds) {
    if (id === currentId) continue;               // the old vessel is gone
    const aff = VESSEL_AFFINITY[id];
    if (!aff) continue;
    if (id === 'diablo' && (deaths || 0) < 3) continue; // the intruder waits
    let s = 0;
    for (const k of ['aggro', 'grapple', 'defense', 'trick', 'surge']) {
      s += (profile[k] || 0) * (aff[k] || 0);
    }
    // tie-break jitter seeded by deaths — stable per death, not per frame
    const j = (((id.length * 37 + (deaths || 0) * 91) % 100) / 100) * 0.05;
    scored.push({ id, s: s + j });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, 3).map((x) => x.id);
}

/* Explain (canon-flavored) WHY a vessel is offered for a profile. */
export function reincarnationReason(id, profile) {
  const aff = VESSEL_AFFINITY[id] || {};
  if (id === 'diablo') return 'The intruder has been watching you die. He offers his strength — at a price the shrine stones will not name.';
  const best = Object.entries(aff).sort((a, b) => b[1] - a[1])[0];
  const map = {
    aggro:   'You fought like battle itself. This vessel remembers nothing but the clinch.',
    grapple: 'Your hands kept finding throats. This vessel was built for the hold.',
    defense: 'You endured. You outlasted. This vessel is a wall that learned to punch.',
    trick:   'You were never where the blow landed. This vessel moves wrong on purpose.',
    surge:   'You reached for the other souls mid-fight. This vessel reaches back.',
  };
  return map[best ? best[0] : 'aggro'] || map.aggro;
}

/* ---------------- The Assembled Soul (final boss) ----------------
   Canon: "a composite of all nine fighting styles — including yours.
   It is every vessel at once. It is you, assembled."
   Built at runtime from the PLAYER's entry: your model, your moveset,
   darkened colors, boosted stats, merciless AI. No new assets. */
export function buildAssembledSoul(playerChar) {
  const stats = { ...(playerChar.stats || BASE_STATS) };
  stats.power = (stats.power || 1.1) * 1.35;
  stats.defense = (stats.defense || 1.05) * 1.20;
  stats.speed = Math.min(3.5, (stats.speed || 2.8) * 1.15);
  return {
    id: 'assembled-soul',
    name: 'ASSEMBLED SOUL',
    title: 'Yourself, Assembled',
    base: playerChar.base || 'You',
    moveset: playerChar.moveset || 'jin',
    model: playerChar.model,
    tintStrength: 0.65,
    colors: { suit: 0x0a0a14, trim: 0xb28dff },
    style: 'All Nine Styles',
    surge: { name: 'BECOME WHOLE', color: 0xb28dff, accent: 0xffffff },
    stats,
    ai: { aggression: 0.95, grabBias: 0.30, reaction: 0.90 },
  };
}

/* CPU personality scaled by ladder difficulty (0..1). */
export function scaledAi(char, diff) {
  const base = char.ai || { aggression: 0.6, grabBias: 0.15, reaction: 0.55 };
  const d = Math.max(0.15, Math.min(1, diff));
  return {
    aggression: Math.min(1, base.aggression * (0.6 + d * 0.7)),
    grabBias: base.grabBias ?? 0.15,
    reaction: Math.min(1, base.reaction * (0.5 + d * 0.8)),
    // FIGHTING-AI METHODOLOGY (2026-10-23): the human-reaction delay and
    // MCTS search scale with the same difficulty knob. The AIController
    // maps `difficulty` through delayFramesForDifficulty() (15f rookie →
    // 8f boss, never 0) and mctsRolloutsForDifficulty() (0 below 0.35 —
    // rookies fight a footsies brain, veterans fight a searching one).
    // Kept humanlike and beatable at every tier.
    difficulty: d,
  };
}

/* ============================================================
   ModeController — DOM + Game wiring. Constructed once in main.js.
   ============================================================ */

/* ---------------- Mode registry (Round-2: Lane G) ----------------
   Every playable mode, one entry. origin: 'tekken' = researched from
   the Tekken series (see docs/modes/TEKKEN-MODES-RESEARCH.md);
   'wh' = original Western Heart mode grounded in CANON.md (cited). */
export const MODE_LIST = [
  { key: 'arcade',    name: 'ARCADE',              origin: 'tekken', debut: 'Tekken',
    desc: 'Climb the 6-fight ladder. One life. Diablo waits near the top.' },
  { key: 'versus',    name: 'VERSUS',              origin: 'tekken', debut: 'Tekken',
    desc: 'Two players, best of 3. No reincarnation.' },
  { key: 'wrestling', name: 'WRESTLING',           origin: 'wh', canon: 'Owner item 4 (2026-12-21)',
    desc: 'One fall. Pin 1-2-3, submission, rope break, ring-out 10-count. Cover them or lock them up.' },
  { key: 'story',     name: 'STORY',               origin: 'wh', canon: 'CANON.md §5 The Trial',
    desc: 'Walk the Trial. Death is not the end — it is reincarnation.' },
  { key: 'godwithin', name: 'GOD WITHIN',          origin: 'wh', canon: 'CANON.md §5 The Trial + §1 The Two Laws of Death',
    desc: 'Five chapters. Twelve guardians. Death is not the end — it is a new beginning.' },
  { key: 'training',  name: 'TRAINING',            origin: 'tekken', debut: 'Tekken (Practice)',
    desc: 'Endless rounds vs a passive dummy. H toggles hints.' },
  { key: 'survival',  name: 'SURVIVAL',            origin: 'tekken', debut: 'Tekken 2',
    desc: 'Endless one-round fights. Health carries over — a little back per win. How many can you beat?' },
  { key: 'timeattack', name: 'TIME ATTACK',        origin: 'tekken', debut: 'Tekken 2',
    desc: '8 fights against the clock. Fastest total time wins. Graded S/A/B/C.' },
  { key: 'treasure', name: 'TREASURE BATTLE', origin: 'tekken', debut: 'Tekken 7',
    desc: 'Endless foes. Every win opens a chest — coins and unlockables. How deep does the vault go?' },
  { key: 'team',      name: 'TEAM BATTLE',         origin: 'tekken', debut: 'Tekken 2',
    desc: '3v3. Winner stays on with carried health. Last team standing.' },
  { key: 'qombat',    name: '不死クォンバット',        origin: 'wh', canon: 'CANON.md § SUN RĀ',
    desc: "Sun Rā's pocket realm. Endless waves, no reincarnation — win and eat, lose and be eaten." },
  { key: 'surge',     name: 'SOUL SURGE GAUNTLET', origin: 'wh', canon: 'CANON.md §4 The Nine-Soul Meter',
    desc: '9 fights — each one channeling a different soul of the nine through you.' },
  { key: 'trader',    name: "TRADER'S MIMIC",      origin: 'wh', canon: 'CANON.md §5 The Trader',
    desc: "A 3-bout duel at the Phantom Marketplace. The Trader wears your moveset like a borrowed coat." },
];

/* ---------------- Records (localStorage, guarded) ---------------- */
const REC_KEY = 'wh_records';
export function whGetRecords() {
  try { return JSON.parse(localStorage.getItem(REC_KEY)) || {}; }
  catch { return {}; }
}
export function whSetRecord(k, v) {
  try {
    const r = whGetRecords();
    r[k] = v;
    localStorage.setItem(REC_KEY, JSON.stringify(r));
  } catch { /* private mode — records just don't persist */ }
}

/* ---------------- Survival (Tekken 2+) ----------------
   One round per fight, HP carries over, small restore per win. */
export const SURVIVAL_CFG = { restore: 0.25, roundsToWin: 1 };
/* Lane 3, Gap 13: Treasure Battle — endless, one round per wave, fresh
   health each wave (unlike Survival's carry), chest after every win. */
export const TREASURE_CFG = { roundsToWin: 1 };
export function survivalCarry(hpLeft, maxHp) {
  return Math.min(maxHp, hpLeft + maxHp * SURVIVAL_CFG.restore);
}

/* ---------------- Time Attack (Tekken 2+) ----------------
   8 single-round fights, total wall-clock time, S/A/B/C grades. */
export const TIME_ATTACK_CFG = { fights: 8, roundsToWin: 1 };
export function timeAttackGrade(totalMs) {
  if (totalMs < 4 * 60 * 1000) return 'S';
  if (totalMs < 6 * 60 * 1000) return 'A';
  if (totalMs < 9 * 60 * 1000) return 'B';
  return 'C';
}
export function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`;
}

/* ---------------- Team Battle (Tekken 2–TTT2) ----------------
   3v3, winner stays on, winner's HP carries with a small recovery. */
export const TEAM_CFG = { size: 3, restore: 0.15 };
export function teamCarry(hpLeft, maxHp) {
  return Math.min(maxHp, hpLeft + maxHp * TEAM_CFG.restore);
}

/* ---------------- Immortal Qombat / 不死クォンバット (WH original) ----------------
   Canon (SUN RĀ): endless death-tournament waves in the pocket realm
   "where the trial's rules don't apply" — no reincarnation. Win: you
   eat (HP restore + stacking power — the eater grows). Lose: absorbed. */
export const QOMBAT_CFG = { restore: 0.35, absorbPower: 0.05, roundsToWin: 1, stage: 'plains-of-chi-u' };
export function qombatCarry(hpLeft, maxHp) {
  return Math.min(maxHp, hpLeft + maxHp * QOMBAT_CFG.restore);
}
export function qombatBuff(stats, wave) {
  const s = { ...(stats || BASE_STATS) };
  s.power = (s.power || 1.1) * (1 + QOMBAT_CFG.absorbPower * wave);
  return s;
}
export function qombatDiff(wave) {
  return Math.min(0.98, 0.50 + wave * 0.06);
}

/* ---------------- Soul Surge Gauntlet (WH original) ----------------
   Canon (§4 The Nine-Soul Meter): "a fighter can invoke a Soul Surge —
   channeling one of the other eight souls for ten seconds, borrowing its
   signature techniques." The gauntlet walks all nine souls — each fight
   opens with one soul channeling through you for the whole bout.
   Engine translations are drawn from each soul's canon nature. */
export const SURGE_BLESSINGS = [
  { soul: 'rin',   kanji: '凛', apply: (s) => ({ ...s, defense: s.defense * 1.25 }),
    line: 'RIN channels through you — dignified, cold, self-possessed. Your guard hardens.' },
  { soul: 'byou',  kanji: '病', apply: (s) => ({ ...s, speed: Math.min(3.5, s.speed * 1.20) }),
    line: 'BYOU channels through you — sickness moves wrong. So do you.' },
  { soul: 'tou',   kanji: '闘', apply: (s) => ({ ...s, power: s.power * 1.25 }),
    line: 'TOU channels through you — battle itself. Your strikes are the argument.' },
  { soul: 'sha',   kanji: '沙', apply: (s) => ({ ...s, chipMult: (s.chipMult || 1) * 2 }),
    line: 'SHA channels through you — sand erodes mountains. Even blocked strikes wear them down.' },
  { soul: 'kai',   kanji: '海', apply: (s) => ({ ...s, speed: Math.min(3.5, s.speed * 1.10), regenPerSec: (s.regenPerSec || 0) + 0.5 }),
    line: 'KAI channels through you — the sea does not stop. Your wounds close as you move.' },
  { soul: 'jin',   kanji: '刃', apply: (s) => ({ ...s, power: s.power * 1.15, reachMult: (s.reachMult || 1) * 1.15 }),
    line: 'JIN channels through you — the blade. Precise, ritual, terrifying.' },
  { soul: 'retsu', kanji: '烈', apply: (s) => ({ ...s, power: s.power * 1.30, defense: s.defense * 0.90 }),
    line: 'RETSU channels through you — pure violence. Hit harder. Bleed easier.' },
  { soul: 'zen',   kanji: '禅', apply: (s) => ({ ...s, defense: s.defense * 1.30, speed: s.speed * 0.95 }),
    line: 'ZEN channels through you — stillness. Barely move. Do not need to.' },
  { soul: 'gyou',  kanji: '行', apply: (s) => ({ ...s, speed: Math.min(3.5, s.speed * 1.25) }),
    line: 'GYOU channels through you — motion itself. Cannot stop moving.' },
];
export function surgeBlessing(idx) { return SURGE_BLESSINGS[idx % SURGE_BLESSINGS.length]; }

/* ---------------- Trader's Mimic (WH original) ----------------
   Canon (§5 The Trader): "The Trader's fighting style is mimicry — it
   wears the opponent's moveset like a borrowed coat." 3 single-round
   bouts at the Phantom Marketplace: bout 1 a borrowed coat, bout 2 YOUR
   coat, bout 3 your coat worn better (buffed). */
export const TRADER_CFG = { bouts: 3, roundsToWin: 1, stage: 'phantom-marketplace' };
export function traderFoe(playerChar, bout, randomMoveset) {
  const buff = bout === 2 ? 1.15 : 1.0;
  const stats = { ...(playerChar.stats || BASE_STATS) };
  stats.power = (stats.power || 1.1) * buff;
  stats.defense = (stats.defense || 1.05) * buff;
  return {
    id: 'trader',
    name: 'THE TRADER',
    title: 'The Marketplace',
    base: 'Wears your coat',
    moveset: bout === 0 ? randomMoveset : (playerChar.moveset || 'jin'),
    model: 'scimitar', // marketplace-born vizier's frame; the Trader was already there
    colors: { suit: 0x1a0a2a, trim: 0xffd700 },
    style: 'Mimicry',
    stats,
    ai: { aggression: 0.70 + bout * 0.10, grabBias: 0.20, reaction: 0.75 + bout * 0.08 },
  };
}
export class ModeController {
  constructor(deps) {
    this.game = deps.game;
    this.ui = deps.ui;
    this.show = deps.show;
    // Every mode fight carries the Opening universal timing/camera
    // lock plan (tekken-presentation.js) unless the caller already
    // attached a richer plan (opening stack PR #2176). Pure data;
    // voice owed, never TTS, no bespoke claim made here.
    this.startFight = (p1, p2, opts = {}) => {
      if (opts && typeof opts === 'object' && !opts.opening) {
        const foeId = p2 || (opts.enemyChar && opts.enemyChar.id) || null;
        opts.opening = openingPlanForMode(opts.mode || this.mode, p1, foeId);
      }
      return deps.startFight(p1, p2, opts);
    };
    this.roster = deps.roster;
    this.getChar = deps.getChar;
    this.audio = deps.audio;
    this.mode = null;          // 'versus' | 'arcade' | 'story' | 'training'
    this.vsStep = 0;           // versus: 0 = P1 picks, 1 = P2 picks
    this.vsP1 = null;
    this.arcade = null;        // { idx, fighterId, wins }
    this.story = null;         // { stage, forces, deaths, vesselId, acc, startTime }
    this.training = null;      // { fighterId }
    this.fightlab = null;      // { fighterId } — GUNGAKU (軍楽) programmable dummy
    // Round-2 (Lane G): tekken modes + canon-original modes
    this.survival = null;      // { wave, fighterId, hp }
    this.timeattack = null;    // { idx, fighterId, totalMs, fightStart, _watch }
    this.team = null;          // { pTeam, cTeam, pIdx, cIdx, pHp, cHp }
    this.qombat = null;        // { wave, fighterId, hp, powerMult }
    this.surge = null;         // { idx, fighterId }
    this.trader = null;        // { bout, fighterId }
    this.treasure = null;      // { wave, fighterId, chests } — Lane 3, Gap 13
    this._teamTray = null;
    this._teamPending = [];
    this._lastTeamDraft = null; this._teamElim = null;
    this._arcadeFoe = null; this._survivalFoe = null; this._treasureFoe = null;
    this._timeAttackFoe = null; this._teamFoe = null; this._qombatOpts = null;
    this._surgeFoe = null; this._surgePlayer = null;
    this._traderFoe = null; this._traderOpts = null;
    this._el = (id) => document.getElementById(id);
    // Piece 1 Break 3/4 gate (TEKKEN-TEARDOWN-SPEC.md §9 D3): never field
    // a foe that cannot animate. The bank resolver is fighter.js
    // bankIdFor (the repo's own teardown-wired bank mapping) — modes.js
    // must NOT statically import fighter.js (LOADSPEED: fighter.js is
    // fight-time only, modes.js is menu-only). Kick off the dynamic
    // import at construction (first mode tap) so it is ready by the
    // first confirm; onConfirm awaits it before any branch draws a foe.
    this._bankIdFor = null;
    this._bankIdForP = import('./fighter.js').then((m) => m.bankIdFor || null).catch(() => null);
  }

  /* Bank resolver for the foe gate: resolves the cached dynamic import
     (no-op once loaded). Null when fighter.js failed to load — the gate
     then falls back to the model-only rule (same as main.js randomEnemy). */
  async _ensureBankResolver() {
    if (!this._bankIdFor && this._bankIdForP) {
      try { this._bankIdFor = await this._bankIdForP; } catch (e) { this._bankIdFor = null; }
    }
    return this._bankIdFor;
  }

  /* Foe eligibility (spec §9 D3): a CPU-drawn foe must have a model AND
     a decoded animation bank. A bankless foe binds no clips and fights
     invisibly on frame data alone — Break 4's passive health loss, and
     Break 3's T-posed foe. The model rule mirrors main.js randomEnemy
     (owner 2026-10-23: never field a MODEL PENDING fighter); the bank
     rule reads bankIdFor (fighter.js). Player picks are NOT gated here —
     the select screen's own gating decides what a player may pick. */
  _foeEligible(c) {
    if (!c || c.modelPending || !c.model) return false;
    if (this._bankIdFor) {
      try { return !!this._bankIdFor(c.id, c.moveset); }
      catch (e) { return true; } // resolver hiccup: model gate already passed; never break the draw
    }
    return true; // resolver not loaded yet: model-only gate
  }

  /* ---------- mode entry (called from menu buttons) ---------- */
  clearState() {
    if (this._continueTimer) { clearTimeout(this._continueTimer); this._continueTimer = null; }
    if (this._continueTick) { clearInterval(this._continueTick); this._continueTick = null; }
    if (this.timeattack && this.timeattack._watch) { clearInterval(this.timeattack._watch); }
    this.mode = null;
    this.vsStep = 0; this.vsP1 = null; this._lastVersus = null;
    this.arcade = null; this.story = null; this.training = null;
    this.fightlab = null;
    this.survival = null; this.timeattack = null; this.team = null;
    this._lastWrestling = null;
    this.qombat = null; this.surge = null; this.trader = null; this.treasure = null;
    this._teamPending = [];
    if (this._teamTray) { this._teamTray.remove(); this._teamTray = null; }
    this.game.onMatchEnd = null;
    this.game.training = false;
    this.game.fightlab = false;
    this._badge('');
    this._showQuit(false);
  }
  startMode(mode) {
    this.clearState();
    this.mode = mode;
    const hint = this._el('select-hint');
    this.show('select');
    // Eastern Mind on the select screen: the 8-minute esoteric mix,
    // the head-world's long-form music (Tong-Nou Theme holds the menu).
    if (this.audio && this.audio.playEMTrack) this.audio.playEMTrack('tong-nou-esoteric-mix');
    if (!hint) return;
    if (mode === 'versus') {
      hint.textContent = 'VERSUS — no reincarnation. Player 1: choose your soul.';
    } else if (mode === 'wrestling') {
      hint.textContent = 'WRESTLING — one fall: pin, submission, rope break, ring-out 10-count. Player 1: choose your soul.';
    } else if (mode === 'arcade') {
      hint.textContent = 'ARCADE — climb the 6-fight ladder. One life. Diablo waits at the top… almost.';
    } else if (mode === 'story') {
      hint.textContent = 'STORY — choose your soul. Death is not the end. It is reincarnation.';
    } else if (mode === 'godwithin') {
      hint.textContent = 'GOD WITHIN — choose your soul. Five chapters. Twelve guardians. Death is not the end — it is a dream, a voyage, and a new face.';
    } else if (mode === 'training') {
      hint.textContent = 'TRAINING — pick your fighter. The dummy will not fight back. H toggles hints.';
    } else if (mode === 'fightlab') {
      hint.textContent = 'FIGHT LAB · GUNGAKU 軍楽 — pick your fighter. Program the dummy: presets or record your own sequence. G opens the lab panel.';
    } else if (mode === 'survival') {
      hint.textContent = 'SURVIVAL — pick your fighter. One round each, health carries over. How many can you beat?';
    } else if (mode === 'timeattack') {
      hint.textContent = 'TIME ATTACK — pick your fighter. 8 fights, one round each, against the clock. Go fast.';
    } else if (mode === 'team') {
      hint.textContent = 'TEAM BATTLE — pick 3 fighters for your team. Winner stays on.';
      this._teamTrayBuild();
    } else if (mode === 'qombat') {
      hint.textContent = '不死クォンバット — pick your soul. Sun Rā\'s realm. No reincarnation here. Win and eat — or be eaten.';
    } else if (mode === 'surge') {
      hint.textContent = 'SOUL SURGE GAUNTLET — pick your vessel. Nine fights. Nine souls will channel through you.';
    } else if (mode === 'trader') {
      hint.textContent = 'TRADER\'S MIMIC — pick your fighter. Three bouts. The Trader wears your moveset like a borrowed coat.';
    } else if (mode === 'treasure') {
      hint.textContent = 'TREASURE BATTLE — pick your fighter. Endless foes, a chest after every win. Coins and unlockables keep coming.';
    }
  }

  /* ---------- character-select confirm routing ---------- */
  async onConfirm(selectedId) {
    if (!selectedId) return false;
    // Piece 1 Break 3/4 gate (spec §9 D3): the bank resolver must be
    // ready before any branch below draws a foe, so _pickFoe's bank
    // rule applies from the very first rung/wave. The import started
    // at construction (first mode tap), so this is a no-op by confirm
    // time. Async is safe: the only caller (main.js confirmSelection)
    // does not use the return value.
    await this._ensureBankResolver();
    // TTT2 TEAM BATTLE (worker 24): if the select-screen draft completed,
    // launch the team battle instead of the classic P1/P2 versus flow.
    if (this.mode === 'versus') {
      const draft = this._vsDraft();
      if (draft) { this._beginTeamVersus(draft); return true; }
    }
    if (this.mode === 'versus' && this.vsStep === 0) {
      this.vsP1 = selectedId;
      this.vsStep = 1;
      document.querySelectorAll('.char-card').forEach((x) => x.classList.remove('selected'));
      const confirmBtn = this._el('confirm-fighter');
      if (confirmBtn) confirmBtn.disabled = true;
      const hint = this._el('select-hint');
      if (hint) hint.textContent = 'VERSUS — Player 2: choose your soul.';
      this.audio && this.audio.uiClick && this.audio.uiClick();
      return false; // flow continues; main.js must clear its selectedChar
    }
    if (this.mode === 'versus') {
      const p1 = this.vsP1, p2 = selectedId;
      this.vsStep = 0; this.vsP1 = null;
      this._beginVersus(p1, p2);
      return true;
    }
    if (this.mode === 'wrestling' && this.vsStep === 0) {
      this.vsP1 = selectedId;
      this.vsStep = 1;
      document.querySelectorAll('.char-card').forEach((x) => x.classList.remove('selected'));
      const confirmBtn = this._el('confirm-fighter');
      if (confirmBtn) confirmBtn.disabled = true;
      const hint = this._el('select-hint');
      if (hint) hint.textContent = 'WRESTLING — Player 2: choose your soul.';
      this.audio && this.audio.uiClick && this.audio.uiClick();
      return false; // flow continues; main.js must clear its selectedChar
    }
    if (this.mode === 'wrestling') {
      const p1 = this.vsP1, p2 = selectedId;
      this.vsStep = 0; this.vsP1 = null;
      this._beginWrestling(p1, p2);
      return true;
    }
    if (this.mode === 'arcade') {
      this.arcade = { idx: 0, fighterId: selectedId, wins: 0 };
      this._arcadeNext();
      return true;
    }
    if (this.mode === 'story') {
      this.story = { stage: 0, forces: [], deaths: 0, vesselId: selectedId, acc: this._newAcc(), startTime: Date.now() };
      // The Trial opens with the head-world's own title sting —
      // the real Eastern Mind logo animation (skippable).
      playCutscene(EM_CUTSCENES['story.intro'], { label: 'THE TRIAL BEGINS' })
        .then(() => this._storyStageIntro());
      return true;
    }
    if (this.mode === 'godwithin') {
      // God Within runs the Trial ladder (this.story, reused verbatim)
      // + the godwithin overlay: chapters, guardians, shards, faces.
      this.story = { stage: 0, forces: [], deaths: 0, vesselId: selectedId, acc: this._newAcc(), startTime: Date.now() };
      this.godwithin = createGodwithinRun(selectedId);
      playCutscene(EM_CUTSCENES['story.intro'], { label: 'GOD WITHIN — THE DESCENT BEGINS' })
        .then(() => this._godwithinStageIntro());
      return true;
    }
    if (this.mode === 'training') {
      this.training = { fighterId: selectedId };
      this._beginTraining(selectedId);
      return true;
    }
    if (this.mode === 'fightlab') {
      this.fightlab = { fighterId: selectedId };
      this._beginFightLab(selectedId);
      return true;
    }
    if (this.mode === 'survival') {
      this.survival = { wave: 0, fighterId: selectedId, hp: null };
      this._survivalNext();
      return true;
    }
    if (this.mode === 'timeattack') {
      this.timeattack = { idx: 0, fighterId: selectedId, totalMs: 0, fightStart: 0, _watch: null };
      this._timeAttackNext();
      return true;
    }
    if (this.mode === 'team') {
      // 3-pick flow: collect the team, then start. Duplicates refused.
      if (!this._teamPending.includes(selectedId)) this._teamPending.push(selectedId);
      this._teamTrayRender();
      this.audio && this.audio.uiClick && this.audio.uiClick();
      if (this._teamPending.length >= TEAM_CFG.size) {
        const pTeam = this._teamPending.slice(0, TEAM_CFG.size);
        const cTeam = this._teamBuildCpu(pTeam);
        this.team = { pTeam, cTeam, pIdx: 0, cIdx: 0, pHp: null, cHp: null };
        if (this._teamTray) { this._teamTray.remove(); this._teamTray = null; }
        this._teamFight();
        return true;
      }
      const hint = this._el('select-hint');
      if (hint) hint.textContent = `TEAM BATTLE — pick fighter ${this._teamPending.length + 1} of ${TEAM_CFG.size}.`;
      document.querySelectorAll('.char-card').forEach((x) => x.classList.remove('selected'));
      const confirmBtn = this._el('confirm-fighter');
      if (confirmBtn) confirmBtn.disabled = true;
      return false; // flow continues; main.js must clear its selectedChar
    }
    if (this.mode === 'qombat') {
      this.qombat = { wave: 0, fighterId: selectedId, hp: null, powerMult: 1 };
      this._qombatNext();
      return true;
    }
    if (this.mode === 'surge') {
      this.surge = { idx: 0, fighterId: selectedId };
      this._surgeNext();
      return true;
    }
    if (this.mode === 'trader') {
      this.trader = { bout: 0, fighterId: selectedId };
      this._traderNext();
      return true;
    }
    if (this.mode === 'treasure') {
      this.treasure = { wave: 0, fighterId: selectedId, chests: 0 };
      this._treasureNext();
      return true;
    }
    return false;
  }

  /* ---------- VERSUS: no reincarnation, rules from VERSUS SETUP ----------
     T7 GAME OPTION <VS GAME>: fight count, round time, guard damage
     ride the fight opts into game.js; stage RANDOM skips the arena
     screen entirely. */
  _beginVersus(p1id, p2id, resume = null) {
    const p1 = this.getChar(p1id), p2 = this.getChar(p2id);
    if (!p1 || !p2) return;
    const r = getRules();
    this._lastVersus = [p1id, p2id];
    this._badge(`VERSUS · ${p1.name} VS ${p2.name}`);
    this.game.onMatchEnd = (won, result) => this._versusEnd(won, result);
    // Versus-setup MATCH TYPE actually reaches the fight: pin /
    // submission / wrestling / cage / falls-anywhere switch the
    // finish layer on (match-rules.js); default stays pure Tekken.
    const opts = {
      mode: 'versus',
      roundsToWin: r.roundsVs,
      roundTime: r.roundTime,
      guardDamage: r.guardDamage,
      ...matchTypeOpts(r.matchType),
      // Cage split picked in VERSUS SETUP / arena select: selected
      // weapons inside, rest outside to bring in (game.js field).
      cageWeapons: sanitizeCageWeapons(r.cageWeapons),
    };
    if (opts.stage) opts.skipStage = true; // cage forces its arena
    if (r.stageMode === 'random') {
      const pool = (window.__stages || []).map((s) => s.id).filter(Boolean);
      if (pool.length) {
        opts.stage = pool[Math.floor(Math.random() * pool.length)];
        opts.skipStage = true; // startFightViaStage goes straight in
      }
    }
    // FIGHT-LOAD RECOVERY v2 (2026-11-01): a fight resumed after an automatic reload (main.js reloadIntoFight) goes
    // straight into its arena with the soul-spirit picks it was started with.
    if (resume && resume.stage) { opts.stage = resume.stage; opts.skipStage = true; }
    if (resume && resume.spirit) opts._spirit = resume.spirit;
    this.startFight(p1id, p2id, opts);
  }
  /* FIGHT-LOAD RECOVERY v2 (2026-11-01): main.js reloads the page when a fight's game files fail to load (the
     owner was bounced back to the arena screen until a manual reload) and resumes the same versus fight here, so it
     keeps its VERSUS SETUP rules, result screen and REMATCH. */
  resumeVersus(p1id, p2id, stage, spirit = null) {
    this.clearState();
    this.mode = 'versus';
    this._beginVersus(p1id, p2id, { stage, spirit });
  }
  /* TTT2 TEAM BATTLE (worker 24): read the completed draft from the
     select screen. Returns { p1:[ids], p2:[ids], size } or null. */
  _vsDraft() {
    const ss = window.__selectScreen;
    const st = ss && ss._state;
    if (!st || st.vsMode !== 'team' || !st.vsTeamsDone) return null;
    return st.vsTeamsDone;
  }
  _beginTeamVersus(draft, rematchStage = null) {
    // REMATCH (2026-12-21): a rematch replays the same arena straight into
    // the intro — startFightViaStage would otherwise park versus mode on
    // the arena-select screen (mode 'versus' without skipStage), so the
    // rematch intro never plays until the player re-picks an arena.
    const stageOpts = rematchStage ? { stage: rematchStage, skipStage: true } : {};
    const { p1, p2, size } = draft;
    if (size === 2) {
      // TTT2 tag: 2v2 with tag mechanics.
      this._lastVersus = [p1[0], p2[0]];
      this._lastTeamDraft = draft;
      const n1 = this.getChar(p1[0]), n2 = this.getChar(p2[0]);
      this._badge(`TAG BATTLE · ${n1 ? n1.name : p1[0]} & ${this.getChar(p1[1]).name} VS ${n2 ? n2.name : p2[0]} & ${this.getChar(p2[1]).name}`);
      this.game.onMatchEnd = (won, result) => this._versusEnd(won, result);
      this.startFight(p1[0], p2[0], { mode: 'versus', tagTeams: { p1, p2 }, ...stageOpts });
    } else {
      // TTT2 Team Battle elimination: 3-8 per team, KO → next steps in.
      this._lastTeamDraft = draft;
      this._teamElim = { p1: [...p1], p2: [...p2], idx1: 0, idx2: 0 };
      const n1 = this.getChar(p1[0]), n2 = this.getChar(p2[0]);
      this._badge(`TEAM BATTLE ${size}v${size} · ${n1.name} VS ${n2.name}`);
      this.game.onMatchEnd = (won, result) => this._teamElimEnd(won, result);
      this.startFight(p1[0], p2[0], { mode: 'versus', hpCarry: null, ...stageOpts });
    }
  }
  _teamElimEnd(playerWon, result) {
    const e = this._teamElim;
    if (!e) return this._versusEnd(playerWon, result);
    // Advance the loser's index; winner stays (TTT2 elimination).
    // A draw eliminates BOTH fighters (neither stays on).
    if (result === 'draw') { e.idx1++; e.idx2++; }
    else if (playerWon) e.idx2++; else e.idx1++;
    const p1left = e.idx1 < e.p1.length, p2left = e.idx2 < e.p2.length;
    if (!p1left || !p2left) {
      this._teamElim = null;
      if (!p1left && !p2left) return this._versusEnd(false, 'draw');
      return this._versusEnd(p1left && !p2left);
    }
    const n1 = this.getChar(e.p1[e.idx1]), n2 = this.getChar(e.p2[e.idx2]);
    this._badge(`TEAM BATTLE · ${n1.name} VS ${n2.name}`);
    // Next fighter steps in at the SAME arena — no arena re-pick mid-battle.
    this.startFight(e.p1[e.idx1], e.p2[e.idx2], { mode: 'versus', stage: this.game._stageId, skipStage: true });
  }
  /* ---------- WRESTLING: real menu entry, wrestling rules ----------
     One fall (roundsToWin 1): pin 1-2-3 / kick-out, submission /
     tap-out, rope break, cover/lock poses and the ring-out
     10-count all run under game.js wrestling rules
     (opts.wrestling). Stage select rides the versus route in
     main.js startFightViaStage. Rematch replays the same pair
     in the same arena. A double count-out is a draw: it counts
     in wrestlingWL.d, never as a loss (lane B DRAW rule). */
  _beginWrestling(p1id, p2id, resume = null) {
    const p1 = this.getChar(p1id), p2 = this.getChar(p2id);
    if (!p1 || !p2) return;
    this._lastWrestling = [p1id, p2id];
    this._badge(`WRESTLING · ${p1.name} VS ${p2.name}`);
    this.game.onMatchEnd = (won, result) => this._wrestlingEnd(won, result);
    const opts = { mode: 'wrestling', wrestling: true, roundsToWin: 1,
      cageWeapons: sanitizeCageWeapons(getRules().cageWeapons) };
    if (resume && resume.stage) { opts.stage = resume.stage; opts.skipStage = true; }
    this.startFight(p1id, p2id, opts);
  }
  _wrestlingEnd(playerWon, result) {
    this.game.onMatchEnd = null;
    const wl = whGetRecords().wrestlingWL || { w: 0, l: 0 };
    if (result === 'draw') wl.d = (wl.d || 0) + 1;
    else if (playerWon) wl.w++; else wl.l++;
    whSetRecord('wrestlingWL', wl);
    this.ui.matchOver(playerWon, result); // classic result screen: REMATCH / MENU
  }
  _versusEnd(playerWon, result) {
    this.game.onMatchEnd = null;
    // Lane 3 UI gaps (Gap 15): versus W-L record feeds the VS screen.
    // A draw is neither: it counts in wl.d, never as a loss (lane B).
    const wl = whGetRecords().versusWL || { w: 0, l: 0 };
    if (result === 'draw') wl.d = (wl.d || 0) + 1;
    else if (playerWon) wl.w++; else wl.l++;
    whSetRecord('versusWL', wl);
    this.ui.matchOver(playerWon, result); // classic result screen: REMATCH / MENU
  }
  rematch() {
    // Re-run the current mode's fight setup.
    // TTT2: rematch a team battle with the same draft.
    if (this.mode === 'versus' && this._lastTeamDraft) {
      this._beginTeamVersus(this._lastTeamDraft, this.game._stageId || null);
    } else if (this.mode === 'wrestling' && this._lastWrestling) {
      const stage = this.game._stageId || null;
      this._beginWrestling(this._lastWrestling[0], this._lastWrestling[1], stage ? { stage } : null);
    } else if (this.mode === 'versus' && this._lastVersus) {
      // Same fighters, same arena, straight to the rematch intro (Tekken
      // rematch rule). Without the stage, _beginVersus routes through
      // arena select and the intro never plays on its own.
      const stage = this.game._stageId || null;
      this._beginVersus(this._lastVersus[0], this._lastVersus[1], stage ? { stage } : null);
    } else if (this.mode === 'arcade' && this.arcade) {
      this._arcadeFight();
    } else if (this.mode === 'story' && this.story) {
      this._storyFight();
    } else if (this.mode === 'training' && this.training) {
      this._beginTraining(this.training.fighterId);
    } else if (this.mode === 'treasure' && this.treasure) {
      this._treasureFight();
    } else if (this.mode === 'survival' && this.survival) {
      this._survivalFight();
    } else if (this.mode === 'timeattack' && this.timeattack) {
      this.timeattack.fightStart = 0; // clock re-arms on 'fight'
      this._timeAttackFight();
    } else if (this.mode === 'team' && this.team) {
      this._teamFight();
    } else if (this.mode === 'qombat' && this.qombat) {
      this._qombatFight();
    } else if (this.mode === 'surge' && this.surge) {
      this._surgeFight();
    } else if (this.mode === 'trader' && this.trader) {
      this._traderFight();
    } else if (this.mode === 'fightlab' && this.fightlab) {
      this._beginFightLab(this.fightlab.fighterId);
    } else if (this.mode === 'heartmind' && window.__heartmind) {
      // Heart and Mind Inside: restart the descent (worker 20, 2026-10-22).
      window.__heartmind.rematch();
    }
  }

  /* ---------- ARCADE: 6-fight ladder, one life ---------- */
  _arcadeNext() {
    const rung = ARCADE_LADDER[this.arcade.idx];
    if (!rung) { this._arcadeClear(); return; }
    const player = this.getChar(this.arcade.fighterId);
    let foe, foeName;
    if (rung.boss) {
      foe = buildAssembledSoul(player);
      foeName = 'ASSEMBLED SOUL';
    } else if (rung.fixed) {
      foe = this.getChar(rung.fixed);
      foeName = (rung.name || foe.name);
    } else {
      foe = this._pickFoe(this.arcade.fighterId, null, rung.diff);
      foeName = foe.name;
    }
    const foeEntry = { ...foe, ai: scaledAi(foe, rung.diff) };
    this._badge(`ARCADE · FIGHT ${rung.n}/6 · ${foeName}`);
    this.ui.hudNote(`FIGHT ${rung.n} — ${foeName}`);
    this.game.onMatchEnd = (won, result) => this._arcadeEnd(won, result);
    this._arcadeFoe = foeEntry;
    this.startFight(this.arcade.fighterId, null, { mode: 'arcade', enemyChar: foeEntry });
  }
  _arcadeFight() { // rematch current rung
    const rung = ARCADE_LADDER[this.arcade.idx];
    this._badge(`ARCADE · FIGHT ${rung.n}/6`);
    this.game.onMatchEnd = (won, result) => this._arcadeEnd(won, result);
    this.startFight(this.arcade.fighterId, null, { mode: 'arcade', enemyChar: this._arcadeFoe });
  }
  _arcadeEnd(won, result) {
    if (won) {
      this.arcade.wins++;
      this.arcade.idx++;
      this._arcadeNext();
    } else {
      // A draw does not clear the rung: same CONTINUE? offer as a loss,
      // named as a draw on the continue screen (lane B).
      this._arcadeContinue(result === 'draw');
    }
  }
  /* CONTINUE? (classic ladder rule): losing a rung offers a continue at
     the SAME rung against the 10-count (owner continue + continue-count
     clips); letting it run out, or giving up, is GAME OVER. */
  _arcadeContinue(wasDraw = false) {
    const rung = ARCADE_LADDER[this.arcade.idx];
    try {
      announcer.trigger('continue');
      announcer.trigger('continue-count', { delayMs: 2400 });
    } catch (e) {}
    const clearTimer = () => {
      if (this._continueTimer) { clearTimeout(this._continueTimer); this._continueTimer = null; }
      if (this._continueTick) { clearInterval(this._continueTick); this._continueTick = null; }
    };
    clearTimer();
    // Visible countdown (lane B): the 12 s count was announcer-only;
    // the screen now shows the seconds left, ticking to GAME OVER.
    const COUNT_SEC = 12;
    const baseSub = `${wasDraw ? 'DRAW — the rung is not cleared. ' : ''}The ladder stands at fight ${rung ? rung.n : '?'}/6. Continue before the count ends, or the shrine closes.`;
    let left = COUNT_SEC;
    this._continueTimer = setTimeout(() => { clearTimer(); this._arcadeGameOver(); }, COUNT_SEC * 1000);
    this._modeWin(false, 'CONTINUE?', `${baseSub} ${left}`, [
        { label: 'CONTINUE', fn: () => { clearTimer(); this._arcadeFight(); } },
        { label: 'GIVE UP', fn: () => { clearTimer(); this._arcadeGameOver(); } },
      ]);
    this._continueTick = setInterval(() => {
      left--;
      const sub = this._el('modewin-sub');
      if (sub && left >= 0) sub.textContent = `${baseSub} ${left}`;
      if (left <= 0) { clearInterval(this._continueTick); this._continueTick = null; }
    }, 1000);
  }
  _arcadeGameOver() {
    this._modeWin(false, 'GAME OVER', 'The ladder stands. The shrine is silent. Climb again.',
      [{ label: 'RETRY LADDER', fn: () => { this.arcade.idx = 0; this.arcade.wins = 0; this._arcadeNext(); } }]);
  }
  _arcadeClear() {
    // Story endings layer BESIDE win taunts — the taunt already played in-fight.
    const endingBtn = {
      label: 'WATCH ENDING', fn: () => this._playEnding(this.arcade.fighterId),
    };
    this._modeWin(true, 'ARCADE CLEARED', 'Six fights. One soul. The shrine remembers your name.', [endingBtn]);
  }

  /* ---------- STORY: the Trial + reincarnation ---------- */
  _storyStageIntro() {
    // God Within runs its own rung intro (same ladder, chapter dressing).
    if (this.mode === 'godwithin') return this._godwithinStageIntro();
    const st = STORY_STAGES[this.story.stage];
    if (!st) { this._storyComplete(); return; }
    this._el('stage-kicker').textContent = this.story.deaths > 0
      ? `DEATH ${this.story.deaths} BEHIND YOU · THE SOUL CONTINUES` : 'THE TRIAL BEGINS';
    this._el('stage-title').textContent = st.title;
    this._el('stage-sub').textContent = st.sub;
    const reward = st.key === 'trade' ? 'THE TRADER — trade one force for another'
      : st.key === 'boss' ? 'THE KATANA OF FIVE FORCES — become whole'
      : `CLAIM ${FORCES[st.key].name} — ${FORCES[st.key].desc}`;
    this._el('stage-reward').textContent = reward;
    const foeName = st.boss ? 'ASSEMBLED SOUL' : 'A VESSEL OF THE TRIAL';
    this._el('stage-foe').textContent = 'Opponent: ' + foeName;
    const fl = document.getElementById('stage-forces');
    if (fl) fl.textContent = 'FORCES HELD: ' + (this.story.forces.length ? this.story.forces.map((k) => FORCES[k].name).join(' · ') : 'none yet');
    this._badge(`STORY · ${st.title}`);
    this.show('stage');
    const btn = this._el('stage-fight');
    if (btn) btn.onclick = () => {
      this.audio && this.audio.uiClick && this.audio.uiClick();
      if (st.trader) this._traderScreen();
      else this._storyFight();
    };
  }
  _storyFight() {
    const st = STORY_STAGES[this.story.stage];
    const vessel = this.getChar(this.story.vesselId);
    const buffed = { ...vessel, stats: applyForces(vessel.stats, this.story.forces) };
    let foeEntry;
    if (st.boss) foeEntry = { ...buildAssembledSoul(vessel), ai: scaledAi(buildAssembledSoul(vessel), st.diff) };
    else {
      const foe = this._pickFoe(this.story.vesselId, st.pool, st.diff);
      foeEntry = { ...foe, ai: scaledAi(foe, st.diff) };
    }
    this.game.onMatchEnd = (won) => this._storyEnd(won);
    this.startFight(this.story.vesselId, null, { mode: 'story', playerChar: buffed, enemyChar: foeEntry });
  }
  _storyEnd(won) {
    // fold this match's stats into the soul's accumulated actions
    const ms = this.game.matchStats;
    if (ms) this._foldStats(this.story.acc, ms);
    const st = STORY_STAGES[this.story.stage];
    if (won) {
      if (st.key !== 'trade' && st.key !== 'boss' && !this.story.forces.includes(st.key)) {
        this.story.forces.push(st.key);
        this.ui.hudNote(`${FORCES[st.key].name} CLAIMED — ${FORCES[st.key].desc}`);
      }
      // Trader stage: the trade happened on the trader screen; the fight is the toll.
      setTimeout(() => {
        this.story.stage++;
        this._storyStageIntro();
      }, 1600);
    } else {
      this.story.deaths++;
      setTimeout(() => this._reincarnateScreen(), 1200);
    }
  }
  _storyComplete() {
    const mins = Math.round((Date.now() - this.story.startTime) / 60000);
    const endingBtn = {
      label: 'WATCH ENDING', fn: () => this._playEnding(this.story.vesselId),
    };
    // The Trial ends under the transmigration music — the head-world's
    // own ending theme (5:16, real CD audio).
    if (this.audio && this.audio.playEMTrack) this.audio.playEMTrack('transmigration-ending');
    this._modeWin(true, 'THE KATANA IS FORGED',
      `Five forces claimed. The Assembled Soul faced — and it was you. ` +
      `Deaths: ${this.story.deaths}. Time: ${mins} min. The soul is nearly whole.`, [endingBtn]);
  }

  /* ---------- GOD WITHIN: the descent (game/js/godwithin.js) ----------
     The Trial ladder (this.story) + the godwithin overlay. A rung is
     one Trial stage; a chapter rung fights its anchor guardians in
     order, then the chapter boss (DW behaviour, WH body). Death does
     NOT go straight to reincarnation: one dream night, then the
     Banabana voyage, then the RNF face-pick, then the vessel cards
     from the FULL 83-fighter pool. Cleared rooms persist across
     deaths — death costs the vessel, never the rooms. */
  _godwithinStageIntro() {
    const rung = GODWITHIN_RUNGS[this.story.stage];
    if (!rung) { this._godwithinComplete(); return; }
    const run = this.godwithin;
    const chapter = godwithinChapterForRung(this.story.stage);
    const progress = godwithinRungProgress(run, this.story.stage);
    const foeSpec = godwithinNextFoe(run, this.story.stage);
    this._el('stage-kicker').textContent = this.story.deaths > 0
      ? `DEATH ${this.story.deaths} BEHIND YOU · THE SOUL CONTINUES` : 'GOD WITHIN — THE DESCENT BEGINS';
    this._el('stage-title').textContent = rung.title;
    // Stage art (2026-11-26 art pass): the chapter's own stage thumb.
    // tong-nou's thumb is an unusable black void — the Final Shrine
    // uses the lantern-shrine art instead. Trader uses its marketplace.
    const artMap = { 'helix-palace': 'helix-palace.png', 'octagonal-shrine': 'octagonal-shrine.png', 'palace-of-dreaming': 'palace-of-dreaming.png', 'tong-nou': 'shrine.png' };
    const artFile = rung.trader ? 'phantom-marketplace.png'
      : (chapter ? (artMap[chapter.whStageId] || 'shrine.png') : 'shrine.png');
    const artWrap = document.getElementById('stage-art-wrap');
    const artImg = this._el('stage-art');
    if (artImg) { artImg.src = 'assets/stages/thumbs/' + artFile; artImg.alt = rung.title; }
    if (artWrap) artWrap.classList.add('on');
    // .gw on the panel scopes the GW-only styling (reward chips, VS
    // row) so STORY's intro on the same panel is untouched (GW-21).
    document.getElementById('screen-stage-intro')?.classList.add('gw');
    let sub = rung.sub;
    if (chapter) {
      sub += ` Guardians: ${progress.guardiansCleared}/${progress.guardiansTotal} rooms cleared` +
        (progress.bossCleared ? ' · boss down.' : '.');
    }
    this._el('stage-sub').textContent = sub;
    // Reward as two chips, not a paragraph box (art pass 2026-11-26).
    const reward = rung.trader ? 'THE TRADER — trade one force for another'
      : rung.boss ? 'THE KATANA OF FIVE FORCES — become whole'
      : `CLAIM ${FORCES[rung.forceKey].name} — ${FORCES[rung.forceKey].desc}`;
    const rewardEl = this._el('stage-reward');
    if (rewardEl) {
      rewardEl.innerHTML = '';
      const claim = document.createElement('span');
      claim.className = 'gw-chip'; claim.textContent = reward;
      const shards = document.createElement('span');
      shards.className = 'gw-chip gw-shards'; shards.textContent = `◆ ${run.shards} SOUL SHARDS`;
      rewardEl.appendChild(claim); rewardEl.appendChild(shards);
    }
    // Opponent as a VS row: your vessel vs the guardian (art pass).
    // Keeps the GUARDIAN / CHAPTER BOSS role words the e2e asserts.
    const foeEl = this._el('stage-foe');
    if (foeEl) {
      const foeName = !foeSpec ? '—'
        : foeSpec.kind === 'final' ? 'ASSEMBLED SOUL'
        : foeSpec.kind === 'toll' ? 'THE TRADER’S TOLL'
        : (foeSpec.name || '—');
      const foeRole = !foeSpec ? '—'
        : foeSpec.kind === 'final' ? 'IT IS YOU, ASSEMBLED'
        : foeSpec.kind === 'toll' ? 'PAY THE TOLL'
        : (foeSpec.kind === 'boss' ? (foeSpec.dwBoss || 'CHAPTER BOSS') : 'GUARDIAN');
      const vessel = this.getChar ? this.getChar(this.story.vesselId) : null;
      const side = (img, name, tag, tagCls) => {
        const d = document.createElement('div'); d.className = 'gw-vs-side';
        if (img) { const im = document.createElement('img'); im.src = img; im.alt = name; im.onerror = () => { im.style.visibility = 'hidden'; }; d.appendChild(im); }
        const nm = document.createElement('div'); nm.className = 'gw-vs-name'; nm.textContent = name; d.appendChild(nm);
        const tg = document.createElement('div'); tg.className = tagCls; tg.textContent = tag; d.appendChild(tg);
        return d;
      };
      foeEl.innerHTML = '';
      foeEl.appendChild(side(vessel ? `assets/portraits/${vessel.id}.png` : null, vessel ? vessel.name : '—', 'YOUR VESSEL', 'gw-vs-you'));
      const mid = document.createElement('div'); mid.className = 'gw-vs-mid'; mid.textContent = 'VS'; foeEl.appendChild(mid);
      foeEl.appendChild(side(foeSpec && foeSpec.id ? `assets/portraits/${foeSpec.id}.png` : null, foeName, foeRole, 'gw-vs-role'));
      foeEl.classList.add('gw-vsrow');
    }
    const fl = document.getElementById('stage-forces');
    if (fl) fl.textContent = 'FORCES HELD: ' + (this.story.forces.length ? this.story.forces.map((k) => FORCES[k].name).join(' · ') : 'none yet');
    this._badge(`${GODWITHIN_MODE.name} · ${rung.title}`);
    // God Within shows the INTRO panel (screen-stage-intro, ENTER button),
    // NOT the arena picker: show('stage') displays CHOOSE YOUR ARENA,
    // whose CONFIRM is a no-op without a versus pendingFight — the
    // rung would be a dead end (the same pre-existing bug sits in
    // _storyStageIntro at line 846; STORY is left untouched here for
    // the owner's call — see docs/GOD-WITHIN.md GW-21).
    this.show('stageIntro');
    const btn = this._el('stage-fight');
    if (btn) btn.onclick = () => {
      this.audio && this.audio.uiClick && this.audio.uiClick();
      if (rung.trader) this._traderScreen();
      else this._godwithinFight();
    };
  }

  _godwithinFight() {
    const rung = GODWITHIN_RUNGS[this.story.stage];
    const run = this.godwithin;
    const foeSpec = godwithinNextFoe(run, this.story.stage);
    const vessel = this.getChar(this.story.vesselId);
    const buffed = { ...vessel, stats: applyForces(vessel.stats, this.story.forces) };
    let foeEntry;
    if (foeSpec.kind === 'final') {
      foeEntry = { ...buildAssembledSoul(vessel), ai: scaledAi(buildAssembledSoul(vessel), rung.diff) };
    } else if (foeSpec.kind === 'toll') {
      const foe = this._pickFoe(this.story.vesselId, rung.pool, rung.diff);
      foeEntry = { ...foe, ai: scaledAi(foe, rung.diff) };
    } else {
      // Guardian or chapter boss: the foe IS the WH guardian (never a
      // cloned DW / Def Jam / Urban Reign body). If the roster entry
      // ever goes missing, fall back to a pool draw — never a fake.
      const foe = this.getChar(foeSpec.id) || this._pickFoe(this.story.vesselId, rung.pool, rung.diff);
      const chapter = godwithinChapterForRung(this.story.stage);
      foeEntry = { ...foe, ai: scaledAi(foe, rung.diff) };
      if (foeSpec.kind === 'boss' && chapter) foeEntry.godwithinBossKit = chapter.boss.behaviour;
    }
    this.game.onMatchEnd = (won) => this._godwithinEnd(won, foeSpec);
    this._godwithinFoe = foeSpec;
    const chapter = godwithinChapterForRung(this.story.stage);
    // Fight intro (art pass 2026-11-26): a VS splash — your vessel
    // against the guardian — holds ~1.4s, then ROUND 1. Defensive:
    // any failure skips the splash and starts the fight at once.
    const begin = () => this.startFight(this.story.vesselId, null, {
      mode: 'godwithin',
      godwithin: {
        chapter: rung.chapter || null,
        anchor: foeSpec.anchor || null,
        foeKind: foeSpec.kind,
        stageId: chapter ? chapter.whStageId : null,
      },
      playerChar: buffed, enemyChar: foeEntry,
    });
    try {
      const vs = document.getElementById('gw-vs');
      if (!vs) { begin(); return; }
      const setImg = (id, src) => { const im = document.getElementById(id); if (im) { im.src = src; im.onerror = () => { im.style.visibility = 'hidden'; }; im.style.visibility = ''; } };
      setImg('gw-vs-p1img', `assets/portraits/${this.story.vesselId}.png`);
      setImg('gw-vs-p2img', foeSpec && foeSpec.id ? `assets/portraits/${foeSpec.id}.png` : `assets/portraits/${this.story.vesselId}.png`);
      const n1 = document.getElementById('gw-vs-p1name'); if (n1) n1.textContent = vessel ? vessel.name : '';
      const n2 = document.getElementById('gw-vs-p2name'); if (n2) n2.textContent = foeSpec && foeSpec.kind === 'final' ? 'ASSEMBLED SOUL' : foeSpec && foeSpec.kind === 'toll' ? 'THE TRADER’S TOLL' : (foeEntry ? foeEntry.name : '');
      const r2 = document.getElementById('gw-vs-p2role'); if (r2) r2.textContent = foeSpec && foeSpec.kind === 'boss' ? (chapter && chapter.boss ? chapter.boss.dwBoss || 'CHAPTER BOSS' : 'CHAPTER BOSS') : foeSpec && foeSpec.kind === 'guardian' ? 'GUARDIAN' : '';
      const ch = document.getElementById('gw-vs-chapter'); if (ch) ch.textContent = rung.title;
      vs.hidden = false;
      setTimeout(() => { vs.hidden = true; begin(); }, 1400);
    } catch (e) { begin(); }
  }

  _godwithinEnd(won, foeSpec) {
    // fold this match's stats into the soul's accumulated actions
    const ms = this.game.matchStats;
    if (ms) this._foldStats(this.story.acc, ms);
    const run = this.godwithin;
    if (won) {
      const res = godwithinMarkWin(run, this.story.stage, foeSpec);
      if (res.shards) this._godwithinMirrorShards(res.shards, 'godwithin-' + foeSpec.kind);
      if (res.complete) { setTimeout(() => this._godwithinComplete(), 1600); return; }
      if (res.forceKey && !this.story.forces.includes(res.forceKey)) {
        this.story.forces.push(res.forceKey);
        this.ui.hudNote(`${FORCES[res.forceKey].name} CLAIMED — ${FORCES[res.forceKey].desc}`);
      }
      if (res.advanced) {
        setTimeout(() => { this.story.stage++; this._godwithinStageIntro(); }, 1600);
      } else {
        // Guardian cleared — same rung, next guardian room.
        setTimeout(() => this._godwithinStageIntro(), 1600);
      }
    } else {
      this.story.deaths++;
      run.deaths = this.story.deaths;
      setTimeout(() => this._godwithinBetweenLives(), 1200);
    }
  }

  /* Mirror a God Within shard payout into the SHARED wallet
     (WHIdentity — the same wallet Dream, Banabana and the Trader
     use). The run's own ledger (run.shards) is updated by the pure
     godwithin.js functions; this only mirrors, never double-counts. */
  _godwithinMirrorShards(n, source) {
    if (!n) return;
    try {
      const I = (typeof window !== 'undefined' && window.WHIdentity) || null;
      if (I && typeof I.addShards === 'function') I.addShards(n, source);
    } catch (e) { /* wallet unavailable — the run ledger still holds it */ }
  }

  /* Between lives: DREAM → VOYAGE (offered) → FACE-PICK → reincarnate.
     A failed layer degrades, never blocks the death: the dream is
     skipped if its data/module fails, the voyage is offered as a
     SAIL button on the reincarnation screen, the face-pick happens
     on that screen itself. */
  async _godwithinBetweenLives() {
    const run = this.godwithin;
    // 1. DREAM — one LSD night via the shipped dream system.
    let dream = { day: null, stage: null, shards: 0, played: false };
    try {
      const dreamData = await fetch('data/dream-stages.json').then((r) => r.json());
      const { DreamSys } = await import('./dream-system.js');
      const dreamer = this.getChar(this.story.vesselId) || {};
      const sys = new DreamSys(dreamData, {
        seed: (Date.now() % 2147483647) || 1,
        dreamer: { id: this.story.vesselId, name: dreamer.name || this.story.vesselId },
      });
      const res = sys.startDay();
      const stageName = res.specialDay
        ? ('SPECIAL DAY — ' + (res.specialDay.title || res.specialDay.id || ''))
        : (sys.currentStage ? (sys.currentStage.name || sys.currentStage.id || 'DREAM STAGE') : null);
      dream = {
        day: sys.dayNumber, stage: stageName,
        shards: GODWITHIN_ECONOMY.payouts.dreamNight, played: true,
      };
      this._godwithinMirrorShards(dream.shards, 'godwithin-dream');
    } catch (e) { console.warn('[WH] godwithin dream skipped:', e?.message || e); }
    godwithinRecordDream(run, dream);
    // 2. VOYAGE — offered on the reincarnation screen (SAIL button
    // mounts the Banabana hub overlay; the hub pays the shared
    // wallet itself and keeps its own visited/items log).
    run.voyageOffered = true;
    // 3. FACE-PICK — the reincarnation screen's face strip is
    // interactive in God Within mode (see _reincarnateScreenAfterCut):
    // the player assembles eyes/nose/mouth and the assembly is scored
    // against the chosen vessel's TRUE face (RNF Art rule).
    run.facePick = { eyes: 0, nose: 0, mouth: 0 };
    this._reincarnateScreen();
  }

  _godwithinComplete() {
    const mins = Math.round((Date.now() - this.story.startTime) / 60000);
    const endingBtn = {
      label: 'WATCH ENDING', fn: () => this._playEnding(this.story.vesselId),
    };
    if (this.audio && this.audio.playEMTrack) this.audio.playEMTrack('transmigration-ending');
    // The Sky stays gated until the Planetokio discs land in-repo
    // (GODWITHIN_SKY.gated in game/js/godwithin.js) — stated here,
    // never implied as open.
    const sky = 'The Sky above the Sea stays gated until the Planetokio discs land in-repo.';
    this._modeWin(true, 'GOD WITHIN — THE SOUL IS NEARLY WHOLE',
      `Five chapters descended. Twelve guardians faced. The Assembled Soul faced — and it was you. ` +
      `Deaths: ${this.story.deaths}. Dreams: ${this.godwithin.dreams.length}. Voyages: ${this.godwithin.voyages.length}. ` +
      `Faces assembled: ${this.godwithin.faces.length}. Soul Shards: ${this.godwithin.shards}. Time: ${mins} min. ` +
      sky + ` The Heart and Mind Within brawler waits on the main menu — descend again, free-roam, same soul.`,
      [endingBtn]);
  }

  /* Per-character story ending cinematic (game/js/story-endings.js).
     Plays AFTER the run completes — intros and win taunts are
     owner-protected and untouched; the ending is a separate beat. */
  async _playEnding(fighterId) {
    try {
      const { StoryEndingPlayer } = await import('./story-endings.js');
      const char = this.getChar(fighterId) || {};
      const player = new StoryEndingPlayer({
        game: this.game, ui: this.ui,
        onDone: () => { /* ending dismissed; the clear screen stays behind */ },
      });
      player.play(fighterId, char.name);
    } catch (e) { console.warn('[WH] story ending failed:', e?.message || e); }
  }

  /* ---------- Reincarnation screen ---------- */
  _reincarnateScreen() {
    // Death has a sound and a film: the real incarnation stinger and the
    // transmigration flash, then the ending theme settles under the screen.
    if (this.audio) {
      this.audio.playEMSfx && this.audio.playEMSfx('reincarn.death');
      this.audio.playEMTrack && this.audio.playEMTrack('ending-theme');
    }
    playCutscene(EM_CUTSCENES['reincarn.flash'], { label: 'TRANSMIGRATION' })
      .then(() => this._reincarnateScreenAfterCut());
  }

  _reincarnateScreenAfterCut() {
    const profile = styleProfile(this.story.acc);
    const ids = this.roster.map((c) => c.id);
    // God Within offers vessels from the FULL 83-fighter pool
    // (model-pending byou filtered out, dead ids excluded) —
    // STORY keeps the 36-vessel VESSEL_AFFINITY behaviour untouched.
    const picks = this.mode === 'godwithin'
      ? chooseGodwithinVessels(profile, VESSEL_AFFINITY,
          godwithinVesselPool(ids, this.roster.filter((c) => c.modelPending || !c.model).map((c) => c.id)),
          this.story.vesselId, this.story.deaths)
      : chooseReincarnation(profile, ids, this.story.vesselId, this.story.deaths);
    this._el('reinc-deaths').textContent = `DEATH ${this.story.deaths} — THE SOUL CONTINUES`;
    // Draft copy (2026-11-26 art pass — owner's rewrite pending):
    // short, human, no wall of text. The subline in the markup
    // ("It's just a new beginning.") carries the canon.
    this._el('reinc-flavor').textContent =
      'You fell. The fight goes on. Dream tonight, wake in a new body, and take the rung back.';
    const dreamChip = this._el('reinc-dream');
    if (this.mode === 'godwithin' && this.godwithin) {
      const d = this.godwithin.dreams[this.godwithin.dreams.length - 1];
      if (d && d.played && dreamChip) {
        dreamChip.textContent = `Dreamed — Day ${d.day}${d.stage ? ', ' + d.stage : ''} · +${d.shards} shards from the dream`;
        dreamChip.hidden = false;
      } else if (dreamChip) { dreamChip.hidden = true; }
    } else if (dreamChip) { dreamChip.hidden = true; }
    // The new face, assembled in pieces from the original game's own
    // face art (eyes / nose / mouth — CANON.md §1 "The Two Laws of Death").
    // STORY shows one random piece per part (display art). GOD WITHIN
    // turns the strip into the RNF face-pick: all three pieces per
    // part on the table, tap to choose — the assembly is scored
    // against the chosen vessel's TRUE face when a vessel is picked.
    const face = this._el('reinc-face');
    if (face) {
      face.innerHTML = '';
      const gw = this.mode === 'godwithin' && this.godwithin;
      if (gw && !this.godwithin.facePick) this.godwithin.facePick = { eyes: 0, nose: 0, mouth: 0 };
      const strip = document.createElement('div');
      strip.setAttribute('style', 'display:flex;gap:18px;justify-content:center;align-items:flex-end;margin:6px 0 2px;');
      [['eyes', 'EYES'], ['nose', 'NOSE'], ['mouth', 'MOUTH']].forEach(([part, label]) => {
        const cell = document.createElement('div');
        cell.setAttribute('style', 'text-align:center;');
        if (gw) {
          EM_FACE[part].forEach((src, idx) => {
            const img = document.createElement('img');
            img.src = src;
            img.alt = label + ' ' + (idx + 1);
            const sel = this.godwithin.facePick[part] === idx;
            img.setAttribute('style', 'height:48px;margin:0 3px;cursor:pointer;opacity:' + (sel ? '1' : '0.45') + ';outline:' + (sel ? '2px solid #FFD76A' : 'none') + ';filter:drop-shadow(0 0 12px rgba(255,215,106,0.35));');
            img.onerror = () => { img.style.display = 'none'; };
            img.addEventListener('click', () => {
              this.godwithin.facePick[part] = idx;
              this.audio && this.audio.uiClick && this.audio.uiClick();
              [...cell.querySelectorAll('img')].forEach((im, i) => {
                const s2 = this.godwithin.facePick[part] === i;
                im.style.opacity = s2 ? '1' : '0.45';
                im.style.outline = s2 ? '2px solid #FFD76A' : 'none';
              });
            });
            cell.appendChild(img);
          });
        } else {
          const pick = (arr) => arr[(Math.random() * arr.length) | 0];
          const img = document.createElement('img');
          img.src = pick(EM_FACE[part]);
          img.alt = label;
          img.setAttribute('style', 'height:64px;image-rendering:auto;filter:drop-shadow(0 0 12px rgba(255,215,106,0.35));');
          img.onerror = () => { cell.style.display = 'none'; };
          cell.appendChild(img);
        }
        const cap = document.createElement('div');
        cap.textContent = label;
        cap.setAttribute('style', 'color:#8a7a5a;font-size:10px;letter-spacing:0.3em;margin-top:4px;');
        cell.appendChild(cap); strip.appendChild(cell);
      });
      const title = document.createElement('div');
      title.textContent = gw ? 'CHOOSE A FACE' : 'THE FACE REASSEMBLES';
      title.setAttribute('style', 'color:#FFD76A;font-size:11px;letter-spacing:0.4em;margin-bottom:4px;font-family:serif;');
      face.appendChild(title);
      if (gw) {
        const sub = document.createElement('div');
        sub.className = 'reinc-face-sub';
        sub.textContent = 'The soul remembers, the body is new.';
        face.appendChild(sub);
        const sub2 = document.createElement('div');
        sub2.className = 'reinc-face-sub2';
        sub2.textContent = 'PICK EACH PIECE (RNF)';
        face.appendChild(sub2);
      }
      face.appendChild(strip);
    }
    const fl = this._el('reinc-forces');
    if (fl) fl.textContent = 'FORCES CARRIED OVER: ' + (this.story.forces.length ? this.story.forces.map((k) => FORCES[k].name).join(' · ') : 'none');
    const wrap = this._el('reinc-cards');
    // Draft copy (art pass): the vessel pick gets its own label line.
    document.getElementById('reinc-vessel-label')?.remove();
    const vlabel = document.createElement('div');
    vlabel.id = 'reinc-vessel-label';
    vlabel.className = 'reinc-face-sub2';
    vlabel.textContent = 'YOUR NEXT VESSEL AWAITS';
    if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(vlabel, wrap);
    wrap.innerHTML = '';
    picks.forEach((id) => {
      const c = this.getChar(id);
      if (!c) return;
      const card = document.createElement('button');
      card.className = 'reinc-card';
      card.innerHTML =
        `<div class="portrait"><img src="assets/portraits/${c.id}.png" alt="${c.name}" loading="lazy" ` +
        `onerror="this.style.display='none'"></div>` +
        `<div class="cname">${c.name}</div><div class="cstyle">${c.style || ''}</div>` +
        `<div class="rwhy">${reincarnationReason(id, profile)}</div>`;
      card.addEventListener('click', () => {
        this.audio && this.audio.uiClick && this.audio.uiClick();
        this.audio && this.audio.playEMSfx && this.audio.playEMSfx('reincarn.rebirth');
        this.audio && this.audio.stopEMTrack && this.audio.stopEMTrack();
        if (this.mode === 'godwithin' && this.godwithin) {
          // RNF face-pick scores here: the assembled face against
          // this vessel's TRUE face. Art 50 = TRUE face (briefing +
          // shard bonus); 40 = offered; 30 = wearable copy.
          const run = this.godwithin;
          const faceDef = godwithinRnfFaceFor(id);
          const picked = run.facePick ? [run.facePick.eyes, run.facePick.nose, run.facePick.mouth] : [0, 0, 0];
          if (faceDef) {
            const scored = rnfScoreFacePick(picked, faceDef.trueFace);
            godwithinRecordFace(run, { vessel: id, art: scored.art, status: scored.status });
            if (scored.status === 'true') {
              run.shards += GODWITHIN_ECONOMY.payouts.trueFace;
              this._godwithinMirrorShards(GODWITHIN_ECONOMY.payouts.trueFace, 'godwithin-true-face');
              this.ui.hudNote('TRUE FACE — ' + c.name + ' (Art 50). The face is yours. +' + GODWITHIN_ECONOMY.payouts.trueFace + ' shards.');
            } else if (scored.status === 'offered') {
              this.ui.hudNote('FACE OFFERED — ' + c.name + ' (Art 40).');
            } else if (scored.status === 'copy') {
              this.ui.hudNote('FACE COPY — ' + c.name + ' (Art 30, wearable, no briefing).');
            } else {
              this.ui.hudNote('FACE NOT OFFERED — ' + c.name + ' (Art below 30). The vessel is still yours; the face is not.');
            }
          }
          run.vesselId = id;
          run.facePick = null;
        }
        this.story.vesselId = id;
        this.ui.hudNote('REBORN AS ' + c.name);
        setTimeout(() => this._storyStageIntro(), 900);
      });
      wrap.appendChild(card);
    });
    // God Within: sail the Banabana between lives. The hub mounts as
    // an overlay on this screen; it pays the shared wallet itself.
    // GHOST-TEXT FIX (2026-11-26): the overlay was rgba(5,5,12,0.92)
    // — the reincarnate screen bled through behind the hub. Solid now.
    if (this.mode === 'godwithin' && this.godwithin && this.godwithin.voyageOffered) {
      const sail = document.createElement('button');
      sail.className = 'gw-sail';
      sail.innerHTML = `<div class="gw-sail-title">⛵ SAIL BETWEEN LIVES — BANABANA MK.1</div>` +
        `<div class="gw-sail-sub">Voyage the Sea between lives. Winnings pay Soul Shards to the shared wallet.</div>`;
      sail.addEventListener('click', async () => {
        this.audio && this.audio.uiClick && this.audio.uiClick();
        try {
          const { mountRolyPolysHub } = await import('./rolypolys-hub.js');
          const overlay = document.createElement('div');
          overlay.className = 'gw-hub-overlay';
          overlay.setAttribute('style', 'position:fixed;inset:0;background:#070714;z-index:9999;overflow:auto;padding:24px;');
          const host = document.createElement('div');
          host.className = 'gw-hub';
          const close = document.createElement('button');
          close.className = 'wh-btn';
          close.textContent = '✕ RETURN TO THE REINCARNATION SCREEN';
          close.addEventListener('click', () => { overlay.remove(); });
          overlay.appendChild(close);
          overlay.appendChild(host);
          document.body.appendChild(overlay);
          mountRolyPolysHub(host);
        } catch (e) { console.warn('[WH] banabana hub failed:', e?.message || e); }
      });
      wrap.appendChild(sail);
    }
    this.show('reincarnate');
  }

  /* ---------- Trader screen (stage 6) ---------- */
  _traderScreen() {
    // The Trader's own voice from the original game.
    if (this.audio && this.audio.playEMSfx) this.audio.playEMSfx('trader.open');
    const have = this.story.forces.slice();
    let give = null, take = null;
    const render = () => {
      const gh = this._el('trade-give'), tk = this._el('trade-take');
      gh.innerHTML = ''; tk.innerHTML = '';
      const mk = (key, label, sel, fn) => {
        const b = document.createElement('button');
        b.className = 'trade-opt' + (sel === key ? ' sel' : '');
        b.innerHTML = `<b>${FORCES[key].name}</b><span>${FORCES[key].desc}</span>`;
        b.addEventListener('click', () => { fn(key); render(); });
        return b;
      };
      if (!have.length) gh.innerHTML = '<p class="trade-note">You hold no forces yet — the Trader will still let you fight for passage.</p>';
      have.forEach((k) => gh.appendChild(mk(k, 0, give, (key) => { give = (give === key ? null : key); })));
      FORCE_ORDER.forEach((k) => tk.appendChild(mk(k, 0, take, (key) => { take = (take === key ? null : key); })));
      const ok = this._el('trade-confirm');
      ok.disabled = !(give && take && give !== take);
      ok.textContent = (give && take && give !== take)
        ? `TRADE ${FORCES[give].name} → ${FORCES[take].name}` : 'CHOOSE A FORCE TO GIVE AND ONE TO TAKE';
    };
    render();
    this._el('trade-confirm').onclick = () => {
      if (!(give && take && give !== take)) return;
      this.story.forces = this.story.forces.filter((k) => k !== give);
      this.story.forces.push(take);
      this.ui.hudNote(`TRADED ${FORCES[give].name} FOR ${FORCES[take].name}`);
      // God Within's Trader rung pays the toll through its own fight path.
      if (this.mode === 'godwithin') setTimeout(() => this._godwithinFight(), 900);
      else setTimeout(() => this._storyFight(), 900);
    };
    const skip = this._el('trade-skip');
    if (skip) skip.onclick = () => {
      this.audio && this.audio.uiClick && this.audio.uiClick();
      if (this.mode === 'godwithin') this._godwithinFight();
      else this._storyFight();
    };
    this._badge('STORY · PHANTOM MARKETPLACE');
    this.show('trader');
  }

  /* ---------- TRAINING: endless round vs a passive dummy ---------- */
  _beginTraining(fighterId) {
    const foe = this._pickFoe(fighterId, null, 0.3);
    const dummy = { ...foe, ai: { aggression: 0, grabBias: 0, reaction: 0, passive: true } };
    this._badge('TRAINING · DUMMY WILL NOT FIGHT BACK');
    this._showQuit(true);
    this.game.training = true;
    this.game.onMatchEnd = null; // training never "ends" — rounds auto-reset
    this.startFight(fighterId, null, { mode: 'training', enemyChar: dummy });
  }

  /* ---------- FIGHT LAB · GUNGAKU (軍楽): the programmable dummy ----------
     Owner-locked name 2026-10-22. Builds on worker 29's training mode:
     same endless-round shell, but the dummy runs a GUNGAKU program
     (Combot-style: presets + record-your-own) instead of standing still.
     The GungakuAI is instantiated in game.js when enemyChar.ai.gungaku. */
  async _beginFightLab(fighterId) {
    const foe = this._pickFoe(fighterId, null, 0.3);
    const dummy = { ...foe, ai: { aggression: 0, grabBias: 0, reaction: 0, gungaku: true, gungakuPreset: 'idle' } };
    this._badge('FIGHT LAB · GUNGAKU 軍楽 — G OPENS THE LAB PANEL');
    this._showQuit(true);
    this.game.training = true;
    this.game.fightlab = true;
    this.game.onMatchEnd = null; // fight lab never "ends" — rounds auto-reset
    this.startFight(fighterId, null, { mode: 'fightlab', enemyChar: dummy });
    // Mount the lab panel once the fight's AI exists (game.js wires GungakuAI).
    try {
      const { mountGungakuPanel, GUNGAKU_LABEL } = await import('./fightlab-gungaku.js');
      let tries = 0;
      const wait = setInterval(() => {
        tries++;
        const ai = this.game.ai;
        if (ai && ai.gungaku) {
          clearInterval(wait);
          mountGungakuPanel(this.game, ai);
          this.ui.hudNote(`${GUNGAKU_LABEL} — PROGRAM THE DUMMY`);
        } else if (tries > 40) clearInterval(wait);
      }, 250);
    } catch (e) { console.warn('[WH] fight lab panel failed:', e?.message || e); }
  }

  /* ---------- SURVIVAL (Tekken 2+): endless, HP carries, small restore ----------
     Canon note: none — this is pure Tekken. One round, lose once = run over. */
  _survivalNext() {
    const s = this.survival;
    const foe = this._pickFoe(s.fighterId, null, Math.min(0.95, 0.45 + s.wave * 0.05));
    const foeEntry = { ...foe, ai: scaledAi(foe, Math.min(0.95, 0.45 + s.wave * 0.05)) };
    this._survivalFoe = foeEntry;
    this._badge(`SURVIVAL · WAVE ${s.wave + 1} · ${foe.name}`);
    this.ui.hudNote(`WAVE ${s.wave + 1} — ${foe.name}`);
    this.game.onMatchEnd = (won) => this._survivalEnd(won);
    this._survivalFight();
  }
  _survivalFight() { // (re)start current wave — used by rematch
    const s = this.survival;
    const opts = { mode: 'survival', roundsToWin: SURVIVAL_CFG.roundsToWin, enemyChar: this._survivalFoe };
    if (s.hp != null) opts.hpCarry = s.hp;
    this.startFight(s.fighterId, null, opts);
  }
  _survivalEnd(won) {
    const s = this.survival;
    if (won) {
      s.wave++;
      const g = this.game;
      s.hp = survivalCarry(g.p1.hp, g.p1.maxHp);
      const rec = whGetRecords();
      if (s.wave > (rec.survival || 0)) whSetRecord('survival', s.wave);
      this.ui.hudNote(`WAVE ${s.wave} CLEARED — +${Math.round(SURVIVAL_CFG.restore * 100)}% health restored`);
      setTimeout(() => this._survivalNext(), 1400);
    } else {
      const rec = whGetRecords();
      const best = rec.survival || s.wave;
      this._modeWin(false, 'SURVIVAL — RUN OVER',
        `Fell at wave ${s.wave + 1}. Best run: ${best} wave${best === 1 ? '' : 's'}. The shrine is silent. Run it back.`,
        [{ label: 'RETRY SURVIVAL', fn: () => { this.survival = { wave: 0, fighterId: s.fighterId, hp: null }; this._survivalNext(); } }]);
    }
  }


  /* ---------- TREASURE BATTLE (Tekken 7): endless + chests + currency ----------
     Structure from gap doc Gap 13: endless ladder, win -> treasure chest
     (random customization unlock + currency), escalating difficulty.
     Loot pays into the existing systems, nothing new invented: coins to
     localStorage 'wh_treasure_coins_v1' (ui-gaps.js TREASURE_COINS_KEY),
     prizes granted through unlockables.js (titles/frames). Health is
     fresh each wave — the chest, not attrition, is the loop. */
  _treasureNext() {
    const s = this.treasure;
    const diff = Math.min(0.95, 0.40 + s.wave * 0.05);
    const foe = this._pickFoe(s.fighterId, null, diff);
    const foeEntry = { ...foe, ai: scaledAi(foe, diff) };
    this._treasureFoe = foeEntry;
    this._badge(`TREASURE BATTLE · WAVE ${s.wave + 1} · ${foe.name}`);
    this.ui.hudNote(`WAVE ${s.wave + 1} — ${foe.name}`);
    this.game.onMatchEnd = (won) => this._treasureEnd(won);
    this._treasureFight();
  }
  _treasureFight() { // (re)start current wave — used by rematch
    const s = this.treasure;
    this.startFight(s.fighterId, null, { mode: 'treasure', roundsToWin: TREASURE_CFG.roundsToWin, enemyChar: this._treasureFoe });
  }
  async _treasureEnd(won) {
    const s = this.treasure;
    if (won) {
      s.wave++;
      s.chests++;
      const rec = whGetRecords();
      if (s.wave > (rec.treasure || 0)) whSetRecord('treasure', s.wave);
      // Open the chest: coins always, one still-locked unlockable if any.
      let chestLine = '';
      try {
        const [{ rollChest, readTreasureCoins }, unlocks] = await Promise.all([
          import('./ui-gaps.js'), import('./unlockables.js'),
        ]);
        const pool = Object.keys(unlocks.UNLOCKABLES || {}).filter((id) => !unlocks.hasUnlockable(id));
        const roll = rollChest({ coins: readTreasureCoins(localStorage), pool });
        try { localStorage.setItem('wh_treasure_coins_v1', JSON.stringify(roll.coins)); } catch { /* private mode */ }
        let prizeName = '';
        if (roll.prize && unlocks.grantUnlockable(roll.prize)) prizeName = ` · UNLOCKED: ${(unlocks.UNLOCKABLES[roll.prize] || {}).name || roll.prize}`;
        chestLine = `CHEST ${s.chests}: +${roll.coinsGained} coins${prizeName}`;
      } catch { chestLine = `CHEST ${s.chests} opened.`; }
      this.ui.hudNote(`WAVE ${s.wave} CLEARED — ${chestLine}`);
      setTimeout(() => this._treasureNext(), 1600);
    } else {
      const rec = whGetRecords();
      const best = rec.treasure || s.wave;
      let coins = 0;
      try { coins = JSON.parse(localStorage.getItem('wh_treasure_coins_v1') || '0') || 0; } catch { /* private mode */ }
      this._modeWin(false, 'TREASURE BATTLE — VAULT CLOSES',
        `Fell at wave ${s.wave + 1}. Best run: ${best} wave${best === 1 ? '' : 's'}. Chests opened: ${s.chests}. Coins kept: ${coins}.`,
        [{ label: 'RETRY TREASURE', fn: () => { this.treasure = { wave: 0, fighterId: s.fighterId, chests: 0 }; this._treasureNext(); } }]);
    }
  }

  /* ---------- TIME ATTACK (Tekken 2+): 8 fights vs the clock ---------- */
  _timeAttackNext() {
    const t = this.timeattack;
    if (t.idx >= TIME_ATTACK_CFG.fights) { this._timeAttackClear(); return; }
    const diff = 0.50 + (t.idx / TIME_ATTACK_CFG.fights) * 0.40;
    const foe = this._pickFoe(t.fighterId, null, diff);
    const foeEntry = { ...foe, ai: scaledAi(foe, diff) };
    this._timeAttackFoe = foeEntry;
    this._badge(`TIME ATTACK · FIGHT ${t.idx + 1}/${TIME_ATTACK_CFG.fights} · ${fmtTime(t.totalMs)}`);
    this.ui.hudNote(`FIGHT ${t.idx + 1} — ${foe.name}`);
    this.game.onMatchEnd = (won) => this._timeAttackEnd(won);
    this._timeAttackFight();
  }
  _timeAttackFight() {
    const t = this.timeattack;
    this.startFight(t.fighterId, null, {
      mode: 'timeattack', roundsToWin: TIME_ATTACK_CFG.roundsToWin, enemyChar: this._timeAttackFoe,
    });
    // Clock starts when the round actually begins — not during model loads.
    if (t._watch) clearInterval(t._watch);
    t._watch = setInterval(() => {
      if (this.game.roundState === 'fight') { clearInterval(t._watch); t._watch = null; t.fightStart = Date.now(); }
    }, 250);
  }
  _timeAttackEnd(won) {
    const t = this.timeattack;
    if (t._watch) { clearInterval(t._watch); t._watch = null; }
    if (won) {
      t.totalMs += Date.now() - (t.fightStart || Date.now());
      t.idx++;
      setTimeout(() => this._timeAttackNext(), 1200);
    } else {
      this._modeWin(false, 'TIME ATTACK — CLOCK STOPS',
        `Fell at fight ${t.idx + 1} of ${TIME_ATTACK_CFG.fights} with ${fmtTime(t.totalMs)} on the clock. ` +
        `Best clear: ${whGetRecords().timeattack ? fmtTime(whGetRecords().timeattack) : 'none yet'}.`,
        [{ label: 'RETRY TIME ATTACK', fn: () => { this.timeattack = { idx: 0, fighterId: t.fighterId, totalMs: 0, fightStart: 0, _watch: null }; this._timeAttackNext(); } }]);
    }
  }
  _timeAttackClear() {
    const t = this.timeattack;
    const grade = timeAttackGrade(t.totalMs);
    const rec = whGetRecords();
    const best = rec.timeattack;
    if (!best || t.totalMs < best) whSetRecord('timeattack', t.totalMs);
    this._modeWin(true, `TIME ATTACK CLEARED — GRADE ${grade}`,
      `8 fights in ${fmtTime(t.totalMs)}. ${!best || t.totalMs < best ? 'NEW RECORD.' : `Best: ${fmtTime(best)}.`} ` +
      `S < 4:00 · A < 6:00 · B < 9:00.`,
      [{ label: 'RUN IT BACK', fn: () => { this.timeattack = { idx: 0, fighterId: t.fighterId, totalMs: 0, fightStart: 0, _watch: null }; this._timeAttackNext(); } }]);
  }

  /* ---------- TEAM BATTLE (Tekken 2–TTT2): 3v3, winner stays on ---------- */
  _teamTrayBuild() {
    const screen = this._el('screen-select');
    if (!screen || this._teamTray) return;
    const tray = document.createElement('div');
    tray.id = 'team-tray';
    tray.style.cssText = 'display:flex;gap:8px;justify-content:center;padding:8px;flex-wrap:wrap;';
    screen.appendChild(tray);
    this._teamTray = tray;
    this._teamTrayRender();
  }
  _teamTrayRender() {
    if (!this._teamTray) return;
    this._teamTray.innerHTML = '';
    for (let i = 0; i < TEAM_CFG.size; i++) {
      const id = this._teamPending[i];
      const c = id ? this.getChar(id) : null;
      const slot = document.createElement('div');
      slot.style.cssText = 'min-width:120px;padding:8px 12px;border:1px solid #8a6cff;border-radius:8px;' +
        'background:' + (c ? 'rgba(138,108,255,.18)' : 'rgba(255,255,255,.04)') + ';text-align:center;font-size:12px;';
      slot.textContent = c ? `P${i + 1} · ${c.name}` : `P${i + 1} · — pick —`;
      this._teamTray.appendChild(slot);
    }
  }
  _teamBuildCpu(pTeam) {
    const pool = this.roster.map((c) => c.id).filter((id) => !pTeam.includes(id) && id !== 'custom');
    // Same foe gate as _pickFoe (spec §9 D3): the CPU team must be
    // drawable fighters — model AND decoded animation bank. Fall back
    // to the unfiltered pool rather than fielding a short team.
    const eligible = pool.filter((id) => this._foeEligible(this.getChar(id)));
    const src = eligible.length ? eligible : pool;
    const team = [];
    while (team.length < TEAM_CFG.size && src.length) {
      team.push(src.splice(Math.floor(Math.random() * src.length), 1)[0]);
    }
    return team;
  }
  _teamFight() {
    const t = this.team;
    const pId = t.pTeam[t.pIdx], cId = t.cTeam[t.cIdx];
    const pc = this.getChar(pId), cc = this.getChar(cId);
    const diff = 0.55 + (t.pIdx + t.cIdx) * 0.05;
    const foeEntry = { ...cc, ai: scaledAi(cc, Math.min(0.95, diff)) };
    this._teamFoe = foeEntry;
    this._badge(`TEAM BATTLE · YOU ${t.pIdx + 1}/3 (${pc.name}) VS CPU ${t.cIdx + 1}/3 (${cc.name})`);
    this.ui.hudNote(`${pc.name} VS ${cc.name}`);
    this.game.onMatchEnd = (won) => this._teamEnd(won);
    const opts = { mode: 'team', roundsToWin: 1, enemyChar: foeEntry };
    if (t.pHp != null) opts.hpCarry = t.pHp;
    if (t.cHp != null) opts.hpCarryP2 = t.cHp; // CPU winner stays hurt too
    this.startFight(pId, null, opts);
  }
  _teamEnd(playerWon) {
    const t = this.team;
    const g = this.game;
    if (playerWon) {
      t.pHp = teamCarry(g.p1.hp, g.p1.maxHp);
      t.cIdx++; t.cHp = null;
    } else {
      // CPU winner keeps ITS health: p2 is the cpu fighter here.
      t.cHp = teamCarry(g.p2.hp, g.p2.maxHp);
      t.pIdx++; t.pHp = null;
    }
    if (t.cIdx >= TEAM_CFG.size) {
      const left = TEAM_CFG.size - t.pIdx;
      this._modeWin(true, 'TEAM BATTLE — YOUR TEAM STANDS',
        `CPU team wiped. ${left} of your ${TEAM_CFG.size} fighters still standing. The shrine remembers the team.`, []);
    } else if (t.pIdx >= TEAM_CFG.size) {
      const left = TEAM_CFG.size - t.cIdx;
      this._modeWin(false, 'TEAM BATTLE — TEAM WIPED',
        `Your team fell. CPU has ${left} fighter${left === 1 ? '' : 's'} left. Draft again.`,
        [{ label: 'REMATCH TEAMS', fn: () => { this._teamPending = []; this.startMode('team'); } }]);
    } else {
      const who = playerWon ? 'CPU sends its next fighter.' : 'You send your next fighter.';
      this.ui.hudNote(who);
      setTimeout(() => this._teamFight(), 1400);
    }
  }

  /* ---------- IMMORTAL QOMBAT / 不死クォンバット (WH original, CANON.md § SUN RĀ) ----------
     The pocket realm "where the trial's rules don't apply": no reincarnation.
     Win a wave = you eat (+HP, +power). Lose = the sun eats you. */
  _qombatNext() {
    const q = this.qombat;
    const diff = qombatDiff(q.wave);
    const foe = this._pickFoe(q.fighterId, null, diff);
    const foeEntry = { ...foe, ai: scaledAi(foe, diff) };
    this._qombatFoe = foeEntry;
    const player = this.getChar(q.fighterId);
    const buffed = { ...player, stats: qombatBuff(player.stats, q.wave) };
    this._badge(`不死クォンバット · WAVE ${q.wave + 1} · ${foe.name}`);
    if (q.wave === 0) {
      // The naming law (CANON.md): only Sun Rā gets the English version.
      this.ui.hudNote('SUN RĀ: "IMMORTAL QOMBAT."');
      setTimeout(() => this.ui.hudNote(`WAVE 1 — ${foe.name}. The sun is watching.`), 1500);
    } else {
      this.ui.hudNote(`WAVE ${q.wave + 1} — ${foe.name}. The sun is watching.`);
    }
    this.game.onMatchEnd = (won) => this._qombatEnd(won);
    const opts = {
      mode: 'qombat', roundsToWin: QOMBAT_CFG.roundsToWin,
      stage: QOMBAT_CFG.stage, playerChar: buffed, enemyChar: foeEntry,
    };
    if (q.hp != null) opts.hpCarry = q.hp;
    this._qombatOpts = opts;
    this.startFight(q.fighterId, null, opts);
  }
  _qombatFight() { // rematch current wave
    const q = this.qombat;
    const opts = { ...this._qombatOpts };
    if (q.hp != null) opts.hpCarry = q.hp; else delete opts.hpCarry;
    this.startFight(q.fighterId, null, opts);
  }
  _qombatEnd(won) {
    const q = this.qombat;
    if (won) {
      q.wave++;
      q.powerMult = 1 + QOMBAT_CFG.absorbPower * q.wave;
      const g = this.game;
      q.hp = qombatCarry(g.p1.hp, g.p1.maxHp);
      const rec = whGetRecords();
      if (q.wave > (rec.qombat || 0)) whSetRecord('qombat', q.wave);
      this.ui.hudNote(`YOU EAT — WAVE ${q.wave}. +power. The sun feeds the survivor.`);
      setTimeout(() => this._qombatNext(), 1400);
    } else {
      const rec = whGetRecords();
      const eaten = (rec.qombatEaten || 0) + 1;
      whSetRecord('qombatEaten', eaten);
      const vessel = this.getChar(q.fighterId);
      const best = rec.qombat || q.wave;
      this._modeWin(false, 'THE SUN EATS',
        `${vessel ? vessel.name : 'Your soul'} is absorbed at wave ${q.wave + 1}. ` +
        `${eaten} soul${eaten === 1 ? '' : 's'} now burn${eaten === 1 ? 's' : ''} inside Sun Rā. Best run: ${best} wave${best === 1 ? '' : 's'}.`,
        [{ label: 'FEED THE SUN AGAIN', fn: () => { this.qombat = { wave: 0, fighterId: q.fighterId, hp: null, powerMult: 1 }; this._qombatNext(); } }]);
    }
  }

  /* ---------- SOUL SURGE GAUNTLET (WH original, CANON.md §4) ----------
     9 fights, one per soul. Each fight opens with that soul channeling
     through you — the canon Soul Surge, bout-long. */
  _surgeNext() {
    const s = this.surge;
    if (s.idx >= SURGE_BLESSINGS.length) { this._surgeClear(); return; }
    const blessing = surgeBlessing(s.idx);
    const player = this.getChar(s.fighterId);
    const buffed = { ...player, stats: blessing.apply(player.stats || BASE_STATS) };
    const diff = Math.min(0.95, 0.50 + s.idx * 0.05);
    const foe = this._pickFoe(s.fighterId, null, diff);
    const foeEntry = { ...foe, ai: scaledAi(foe, diff) };
    this._surgeFoe = foeEntry;
    this._badge(`SOUL SURGE GAUNTLET · ${blessing.soul.toUpperCase()} ${blessing.kanji} · FIGHT ${s.idx + 1}/9`);
    this.ui.hudNote(blessing.line);
    this.game.onMatchEnd = (won) => this._surgeEnd(won);
    this._surgePlayer = buffed;
    this.startFight(s.fighterId, null, { mode: 'surge', roundsToWin: 1, playerChar: buffed, enemyChar: foeEntry });
  }
  _surgeFight() { // rematch current soul
    this.startFight(this.surge.fighterId, null,
      { mode: 'surge', roundsToWin: 1, playerChar: this._surgePlayer, enemyChar: this._surgeFoe });
  }
  _surgeEnd(won) {
    const s = this.surge;
    if (won) {
      s.idx++;
      setTimeout(() => this._surgeNext(), 1300);
    } else {
      const b = surgeBlessing(s.idx);
      this._modeWin(false, 'THE CHANNEL BREAKS',
        `${b.soul.toUpperCase()} ${b.kanji} withdraws at fight ${s.idx + 1} of 9. The souls are patient. Channel again.`,
        [{ label: 'CHANNEL AGAIN', fn: () => { this.surge = { idx: 0, fighterId: s.fighterId }; this._surgeNext(); } }]);
    }
  }
  _surgeClear() {
    this._modeWin(true, 'NINE SOULS, ONE VESSEL',
      'All nine channeled. Rin, Byou, Tou, Sha, Kai, Jin, Retsu, Zen, Gyou — remembered, not borrowed. You are nearly whole.', []);
  }

  /* ---------- TRADER'S MIMIC (WH original, CANON.md §5) ----------
     "The Trader's fighting style is mimicry — it wears the opponent's
     moveset like a borrowed coat." 3 single-round bouts at the Phantom
     Marketplace. Lose one and the Trader keeps your coat. */
  _traderNext() {
    const t = this.trader;
    if (t.bout >= TRADER_CFG.bouts) { this._traderClear(); return; }
    const player = this.getChar(t.fighterId);
    if (t.bout === 0) {
      // A borrowed coat: some other vessel's moveset.
      const donor = this._pickFoe(t.fighterId, null, 0.5);
      t._donorMoveset = (donor && donor.moveset) || 'jin';
    }
    const foeEntry = traderFoe(player, t.bout, t._donorMoveset);
    this._traderFoe = foeEntry;
    const lines = [
      'BOUT 1 — the Trader wears a borrowed coat.',
      'BOUT 2 — the Trader tries on YOUR coat.',
      'BOUT 3 — the Trader wears it better.',
    ];
    this._badge(`TRADER'S MIMIC · ${lines[t.bout].split(' — ')[0]}`);
    this.ui.hudNote(lines[t.bout] + ' Nothing here is real, but the prices are.');
    this.game.onMatchEnd = (won) => this._traderEnd(won);
    this._traderOpts = {
      mode: 'trader', roundsToWin: TRADER_CFG.roundsToWin,
      stage: TRADER_CFG.stage, enemyChar: foeEntry,
    };
    this.startFight(t.fighterId, null, this._traderOpts);
  }
  _traderFight() { // rematch current bout
    this.startFight(this.trader.fighterId, null, this._traderOpts);
  }
  _traderEnd(won) {
    const t = this.trader;
    if (won) {
      t.bout++;
      setTimeout(() => this._traderNext(), 1300);
    } else {
      this._modeWin(false, 'THE TRADER KEEPS YOUR COAT',
        `Fell at bout ${t.bout + 1} of ${TRADER_CFG.bouts}. The Trader smiles with its mouth. Its eyes smile only when it has already won.`,
        [{ label: 'TAKE IT BACK', fn: () => { this.trader = { bout: 0, fighterId: t.fighterId }; this._traderNext(); } }]);
    }
  }
  _traderClear() {
    const n = (whGetRecords().traderWins || 0) + 1;
    whSetRecord('traderWins', n);
    this._modeWin(true, 'THE TRADER PAYS UP',
      `Three bouts, one coat — yours. The Trader settles in forces and favors. Mimicries survived: ${n}.`, []);
  }

  /* ---------- shared helpers ---------- */
  _newAcc() { return { punch: 0, kick: 0, grab: 0, surge: 0, dodge: 0, blockTime: 0, time: 0 }; }
  _foldStats(acc, ms) {
    const at = (ms && ms.attacks) || {};
    for (const k of ['punch', 'kick', 'grab', 'surge', 'dodge']) acc[k] += at[k] || 0;
    acc.blockTime += (ms && ms.blockTime) || 0;
    acc.time += (ms && ms.time) || 0;
  }
  _pickFoe(excludeId, pool, diff) {
    let ids = (pool && pool.length ? pool : this.roster.map((c) => c.id));
    ids = ids.filter((id) => id !== excludeId && id !== 'custom');
    const avail = ids.map((id) => this.getChar(id)).filter(Boolean);
    // Piece 1 Break 3/4 gate (spec §9 D3): a drawn foe must be eligible —
    // model AND decoded animation bank. A bankless foe binds no clips
    // and fights invisibly on frame data alone. If nothing is eligible,
    // fall back to the unfiltered list rather than breaking the ladder.
    const gated = avail.filter((c) => this._foeEligible(c));
    const list = gated.length ? gated : (avail.length ? avail : this.roster.filter((c) => c.id !== excludeId));
    return list[Math.floor(Math.random() * list.length)];
  }
  _badge(text) {
    const b = this._el('mode-badge');
    if (b) { b.textContent = text; b.style.display = text ? 'block' : 'none'; }
  }
  _showQuit(on) {
    const q = this._el('training-quit');
    if (q) q.style.display = on ? 'block' : 'none';
    // Stream 6: movelist button rides with the training quit button.
    const ml = this._el('movelist-btn');
    if (ml) ml.style.display = on ? 'block' : 'none';
    if (!on) {
      const scr = document.getElementById('screen-movelist');
      if (scr) scr.classList.remove('active');
    }
  }
  _modeWin(won, title, sub, extraButtons) {
    this.game.onMatchEnd = null;
    // To-record slots (silent until owner records, never fake voice):
    // champion for mode clears, game-over for run-ending losses.
    // CONTINUE? keeps its own recorded continue/count clips instead.
    try {
      if (won) announcer.trigger('champion');
      else if (title !== 'CONTINUE?') announcer.trigger('game-over');
    } catch (e) {}
    this._el('modewin-title').textContent = title;
    this._el('modewin-title').className = won ? 'win' : 'lose';
    this._el('modewin-sub').textContent = sub;
    const wrap = this._el('modewin-buttons');
    wrap.innerHTML = '';
    const mk = (label, cls, fn) => {
      const b = document.createElement('button');
      b.className = cls; b.textContent = label;
      b.addEventListener('click', () => { this.audio && this.audio.uiClick && this.audio.uiClick(); fn(); });
      wrap.appendChild(b);
    };
    (extraButtons || []).forEach((e) => mk(e.label, 'btn-primary', e.fn));
    mk('MAIN MENU', 'btn-ghost', () => {
      this.game.leaveFight();
      this.clearState();
      this.show('menu'); this.audio && this.audio.stopMusic && this.audio.stopMusic();
    });
    this.show('modewin');
  }
}
