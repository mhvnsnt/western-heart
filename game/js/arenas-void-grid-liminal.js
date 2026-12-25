// Void Grid / Liminal Chamber — owner rename 2026-12-25.
// The grey void + grid floor in the Opening Fight Scene proof was data-named
// "liminal" but is NOT the Liminal Chamber: it is the VOID GRID practice arena.
// The actual LIMINAL CHAMBER is modeled after the Hyperbolic Time Chamber
// (Room of Spirit and Time): endless white void, entrance building with
// hourglasses, tiled platform, horizon that never arrives.
// — Muse Cape
export const ARENA_RENAME_LAW = {
  voidGrid: 'void-grid',          // was: arena:"liminal" in Opening proof data
  liminalChamber: 'liminal-chamber',
  rule: 'void-grid = grey void + grid floor practice arena; liminal-chamber = hyperbolic-time-chamber-modeled story arena; never label the grid placeholder liminal again',
};
export const VOID_GRID = {
  id: 'void-grid', name: 'VOID GRID', subtitle: 'Practice Arena', tier: 'PRACTICE',
  description: 'Void grey/black space, grid floor. Practice/training fights and Opening Fight Scene template stage.',
  background: 'gradient-void', floor: 'grid', practice: true, storyFights: [],
  renamedFrom: 'liminal (Opening proof data, owner 2026-12-25)',
};
export const LIMINAL_CHAMBER = {
  id: 'liminal-chamber', name: 'LIMINAL CHAMBER', subtitle: 'Between Lives', tier: 'RIN STORY',
  modeledAfter: 'Hyperbolic Time Chamber (Room of Spirit and Time)',
  description: 'Endless white liminal void, entrance building with hourglasses, tiled platform, one door, horizon that never arrives. Rin fights Byou, Tou and Sha here.',
  storyFights: [1, 2, 3],
  roundStates: [{ round: 1, door: 'closed' }, { round: 2, door: 'ajar' }, { round: 3, door: 'open-light' }],
  groundCircle: true, // owner liked circle here + underwater only
  // Source pull denominator — honest, nothing faked:
  source: {
    mostRecentGame: 'Dragon Ball: Sparking! ZERO (2024) — Hyperbolic Time Chamber is a native battle stage',
    extractedBytesHeld: 0, // no readable owned PC install; community pak not pulled into repo
    communityRoutes: [
      'GameBanana DBSZ stage mods (Hyperbolic Time-Chamber BT3 Remastered; Juju H.V.P Hyperbolic TC separate map)',
      'Nexus DBSZ Juju High Vibes Pack',
      'Sketchfab CC-BY model by Daisie (1,501,221 faces) — download requires Sketchfab auth (401 unauthenticated)',
    ],
    builder: 'rin-arenas.js liminal builder (white void, door, marble/mosaic PBR) on rin-arenas-v2 branch; hyperbolic entrance/hourglass dressing owed on model pull',
  },
};
export const ARENAS_VOID_GRID_LIMINAL = [VOID_GRID, LIMINAL_CHAMBER];
export function arenaById(id) { return ARENAS_VOID_GRID_LIMINAL.find(a => a.id === id) || null; }
export function assertArenaRename() {
  if (VOID_GRID.id === LIMINAL_CHAMBER.id) throw new Error('void-grid/liminal-chamber id collision');
  if (!VOID_GRID.practice) throw new Error('void-grid must be practice arena');
  if (LIMINAL_CHAMBER.source.extractedBytesHeld !== 0) throw new Error('extracted bytes claim without pull');
  return true;
}
