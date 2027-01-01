/* Western Heart arena round evolution — runtime, not dead data.
   Tekken stages evolve across rounds (lighting pressure rises toward
   the deciding round; wall/floor/balcony breaks persist via
   stagebreaks.js). This module is the pure state table every arena
   runs: buildBase() in stages.js lerps the EXISTING rim/fill rig
   lights to these scales (zero new lights except Liminal's door
   light), Game._startRound() calls arena.setRoundEvolution(round).
   Void Grid practice identity is locked flat (scales stay 1).
   Liminal Chamber door states come from arenas-void-grid-liminal.js
   (closed -> ajar -> open-light) and now drive a real door light
   behind the interim CC-BY Daisie china-reskin GLB; Sparking! ZERO
   Map006 remains 0/9 held, 0 bytes. Clean/T8 quality stay 0/51,
   owner eye owed per arena. — Muse Cape */
import { LIMINAL_CHAMBER } from './arenas-void-grid-liminal.js';

export const EVOLUTION_PHASES = [
  { round: 1, phase: 'opening', rimScale: 1.0, fillScale: 1.0 },
  { round: 2, phase: 'escalation', rimScale: 1.35, fillScale: 1.08 },
  { round: 3, phase: 'deciding', rimScale: 1.7, fillScale: 1.15 },
];
const LIMINAL_RIM = [1.0, 1.15, 1.3]; // white void: gentler, never blown
const LIMINAL_DOOR_LIGHT = { closed: 0, ajar: 14, 'open-light': 42 };

export function evolutionStateFor(def, round) {
  const r = Math.max(1, Math.floor(round) || 1);
  const idx = Math.min(r, 3) - 1;
  const base = EVOLUTION_PHASES[idx];
  if (def && def.practice)
    return { round: r, phase: 'practice-locked', rimScale: 1, fillScale: 1,
      door: null, doorLight: 0, runtime: true };
  if (def && def.id === 'liminal-chamber') {
    const door = LIMINAL_CHAMBER.roundStates[idx].door;
    return { round: r, phase: base.phase, rimScale: LIMINAL_RIM[idx],
      fillScale: base.fillScale, door,
      doorLight: LIMINAL_DOOR_LIGHT[door], runtime: true };
  }
  return { round: r, phase: base.phase, rimScale: base.rimScale,
    fillScale: base.fillScale, door: null, doorLight: 0, runtime: true };
}

/* Open-air explicit arenas that get real PBR perimeter dressing
   (segmented curb outside the fight depth, existing CC0 PBR sets).
   Interiors, ring/cage GLBs, T3/UR shells and Void Grid are excluded:
   their held geometry already owns the perimeter and a curb would
   clip it. Dressing is geometry + PBR, never a flat tint. */
export const PBR_DRESSING_BUILDERS = [
  'shrine', 'tongnou', 'treelife', 'chiu', 'parfang', 'dreaming',
  'marketplace', 'capebeach', 'sunra',
];
export function dressingFor(def) {
  if (!def || def.practice || def.interior || def.ropes || def.cage)
    return null;
  if (!PBR_DRESSING_BUILDERS.includes(def.builder)) return null;
  return { kind: 'pbr-perimeter-curb', builder: def.builder,
    floorKind: def.floor?.kind ?? null };
}
