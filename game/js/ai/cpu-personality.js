/* CPU PERSONALITY LAYER (clean-room, 2026-10-23)
   Design study: a wrestling sim's CPU logic sheets (situation x foe-damage tier
   -> weighted option list). Reimplemented from the design idea only; no source
   code was copied. Feeds AIController's existing personality knobs
   (aggression / grabBias / reaction) and adds per-situation option weights.
   Data: public default archetypes below; a private derived table can override
   via globalThis.__WH_PRIVATE_ASSETS && globalThis.__WH_CPU_LOGIC. */
export const SITUATIONS = ['far', 'mid', 'close', 'foeDown', 'foeStunned', 'cornered', 'foeCornered'];
export const OPTIONS = ['poke', 'heavy', 'launcher', 'grab', 'block', 'sidestep', 'backdash', 'taunt'];
export const TIERS = ['low', 'mid', 'high']; // foe damage taken: <33%, <66%, >=66%

const w = (o) => Object.fromEntries(OPTIONS.map(k => [k, o[k] || 0]));
export const ARCHETYPES = {
  brawler:   { aggression: .8, grabBias: .15, reaction: .5, table: { close: w({ heavy: 4, poke: 3, launcher: 2, grab: 1 }), far: w({ backdash: 0, poke: 1, sidestep: 1 }), foeDown: w({ heavy: 3, taunt: 1 }) } },
  grappler:  { aggression: .6, grabBias: .45, reaction: .55, table: { close: w({ grab: 5, poke: 2, heavy: 1 }), foeStunned: w({ grab: 6, launcher: 1 }), foeCornered: w({ grab: 4, heavy: 2 }) } },
  turtle:    { aggression: .35, grabBias: .1, reaction: .8, table: { close: w({ block: 4, poke: 3, sidestep: 2 }), mid: w({ block: 2, backdash: 2, poke: 1 }), cornered: w({ sidestep: 4, poke: 2 }) } },
  showboat:  { aggression: .55, grabBias: .2, reaction: .5, table: { foeDown: w({ taunt: 4, heavy: 1 }), close: w({ launcher: 3, heavy: 2, poke: 2 }) } },
  technician:{ aggression: .6, grabBias: .2, reaction: .75, table: { close: w({ poke: 4, launcher: 3, sidestep: 2 }), foeStunned: w({ launcher: 5, heavy: 2 }) } },
};
const DEFAULT_ROW = w({ poke: 3, heavy: 2, launcher: 1, grab: 1, block: 2, sidestep: 1, backdash: 1 });

export function situationOf(s) {
  if (s.foeDowned) return 'foeDown';
  if ((s.foeStun || 0) > 0.2) return 'foeStunned';
  if (s.myWall != null && s.myWall < 1.2) return 'cornered';
  if (s.foeWall != null && s.foeWall < 1.2) return 'foeCornered';
  return s.dist > 3 ? 'far' : s.dist > 1.4 ? 'mid' : 'close';
}
export function tierOf(foeDamage01) { return foeDamage01 >= .66 ? 'high' : foeDamage01 >= .33 ? 'mid' : 'low'; }

/* FP F3 Priority Attacks (teardown-fire-pro WIRING-PLAN, PR-READY item;
   clean-room design study, no source code/data copied). A chain queues a
   follow-up move input when its trigger move lands, rolled per foe-damage
   phase (Sml/Med/Lrg = TIERS low/mid/high). Percentages are WH production
   tuning, NOT extracted FP values (internal formulas BLOCKED-ON-FILES
   in teardown-fire-pro). Trigger/follow-up ids are real inputs from each
   fighter's wired moveset file; first wrestling batch only. */
export const PRIORITY_ATTACKS = {
  bannon: [
    { trigger: '1', followUp: '1,2', pct: { low: 40, mid: 60, high: 80 } },
    { trigger: '1,2', followUp: '1,2,1', pct: { low: 30, mid: 55, high: 85 } },
    { trigger: '3', followUp: '3,4', pct: { low: 35, mid: 50, high: 70 } },
  ],
  'bf-el-toro-de-oro': [
    { trigger: '1', followUp: '1,2', pct: { low: 40, mid: 60, high: 80 } },
    { trigger: '1,2', followUp: '1,2,1', pct: { low: 30, mid: 55, high: 85 } },
    { trigger: '3', followUp: '3,4', pct: { low: 35, mid: 55, high: 75 } },
  ],
  'bf-pablo': [
    { trigger: '1', followUp: '1,2', pct: { low: 40, mid: 60, high: 80 } },
    { trigger: 'b+1', followUp: 'b+1,3', pct: { low: 30, mid: 50, high: 75 } },
    { trigger: '3+4', followUp: '3+4,1', pct: { low: 25, mid: 50, high: 80 } },
  ],
  'bf-finxsse': [
    { trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } },
  ],
  /* Lane B 2026-12-23: remaining bf stub roster + Cain Elias; every
     trigger/follow-up verified in that fighter's moveset file. */
  'bf-aaron-ruben': [{ trigger: '1', followUp: '1,2', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-brutus': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-cipher': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-cody': [{ trigger: '1', followUp: '1,2,3', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-echo': [{ trigger: '1', followUp: '1,2', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-edwin-kennedy': [{ trigger: '1', followUp: '1,2,3', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-hall-nighter': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-hollow': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-jager': [{ trigger: '1', followUp: '1,2,3', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-kobra': [{ trigger: '1', followUp: '1,2,3', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-maime': [{ trigger: '1', followUp: '1,2', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-master-sensei': [{ trigger: '1', followUp: '1,2,3,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-onyx': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-stan-combs': [{ trigger: '1', followUp: '1,2', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-static': [{ trigger: '1', followUp: '1,2,3,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-stick-up': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-tarzanian-devil': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-titan': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-triple-xxx': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-tyneshia': [{ trigger: '1', followUp: '1,2,3,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-viper': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'bf-wreck-patterson': [{ trigger: '1', followUp: '1,1,2,4', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'f+2', followUp: '1+3', pct: { low: 20, mid: 40, high: 65 } }],
  'cainelias': [{ trigger: '2', followUp: '2,1', pct: { low: 35, mid: 55, high: 80 } }, { trigger: 'd/f+4', followUp: 'd/f+4,2', pct: { low: 30, mid: 50, high: 75 } }],
  vainabel: [
    { trigger: '1', followUp: '1,1', pct: { low: 40, mid: 60, high: 80 } },
    { trigger: '1,1', followUp: '1,1,4', pct: { low: 30, mid: 55, high: 85 } },
  ],
};

/* Roll the priority chain for a landed trigger; returns the follow-up input
   to queue, or null for a fresh table pick. rng injectable for tests. */
export function resolvePriority(p, trigger, foeDamage01 = 0, rng = Math.random) {
  const chains = (p && p.priority) || [];
  const chain = chains.find(c => c.trigger === trigger);
  if (!chain) return null;
  const pct = chain.pct[tierOf(foeDamage01)] || 0;
  return rng() * 100 < pct ? chain.followUp : null;
}

export function resolvePersonality(fighterId, base = {}) {
  const priv = globalThis.__WH_PRIVATE_ASSETS && globalThis.__WH_CPU_LOGIC;
  const arch = (priv && priv.fighters && priv.fighters[fighterId]) || base.archetype || 'brawler';
  const a = typeof arch === 'string' ? (ARCHETYPES[arch] || ARCHETYPES.brawler) : arch;
  return { ...base, aggression: base.aggression ?? a.aggression, grabBias: base.grabBias ?? a.grabBias,
    reaction: base.reaction ?? a.reaction, table: { ...(a.table || {}) }, archetype: typeof arch === 'string' ? arch : 'custom',
    priority: base.priority || PRIORITY_ATTACKS[fighterId] || [] };
}

/* Weighted pick; high foe-damage tier pushes toward finishing options. rng injectable for tests. */
export function pickOption(p, snap, rng = Math.random) {
  const sit = situationOf(snap); const tier = tierOf(snap.foeDamage || 0);
  const row = { ...(p.table && p.table[sit] || DEFAULT_ROW) };
  if (tier === 'high') { row.launcher = (row.launcher || 0) + 2; row.heavy = (row.heavy || 0) + 1; }
  if (tier === 'low') row.poke = (row.poke || 0) + 1;
  const tot = OPTIONS.reduce((t, k) => t + (row[k] || 0), 0) || 1;
  let r = rng() * tot;
  for (const k of OPTIONS) { r -= row[k] || 0; if (r < 0) return { option: k, situation: sit, tier }; }
  return { option: 'poke', situation: sit, tier };
}

/* Roster style -> CPU archetype (roster-full.js `archetype`). */
export const STYLE_TO_ARCHETYPE = { Balanced: 'technician', Shoto: 'technician', Counter: 'turtle', Defensive: 'turtle', Evasive: 'turtle', Zoner: 'turtle',
  Power: 'brawler', Rushdown: 'brawler', Pressure: 'brawler', Boss: 'brawler', Intimidation: 'brawler', Grappler: 'grappler', 'Zoner/Grappler': 'grappler',
  Trickster: 'showboat', Tricky: 'showboat', Showman: 'showboat', Stylish: 'showboat', Ninja: 'technician' };
export function personalityForChar(ch) { const ai = (ch && ch.ai) || {}; return resolvePersonality(ch && ch.id, { archetype: STYLE_TO_ARCHETYPE[ch && ch.archetype] || 'brawler', ...ai }); }
