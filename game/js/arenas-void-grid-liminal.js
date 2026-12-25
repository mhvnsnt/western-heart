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
  // Source pull denominator — honest, nothing faked. Owner 2026-12-25:
  // actual Sparking! ZERO game arena from modding community, NOT Sketchfab.
  source: {
    game: 'Dragon Ball: Sparking! ZERO (UE5.1)',
    stageId: 'Map006', stageName: 'Hyperbolic Time Chamber',
    route: 'modding-community extracted/decoded actual-game arena (owner copy extract); Sketchfab substitute banned',
    // Everything-arena denominator: identified 9/9 categories, bytes held 0/9.
    categories: {
      geometryMeshes:   { identified: true, held: 0, note: 'entrance building, platform, hourglasses, landscape' },
      materialsTextures:{ identified: true, held: 0, note: 'landscape material variants BT3/RHV in Juju H.V.P' },
      lightingSkyFog:   { identified: true, held: 0, note: 'skybox light effect + light fog in Juju H.V.P notes' },
      collisionBounds:  { identified: true, held: 0, note: 'fight bounds / invisible walls from stage data' },
      breakables:       { identified: true, held: 0, note: 'least-destructible stage (sole local-MP stage); count owed on extract' },
      audio:            { identified: true, held: 0, note: 'stage BGM/ambience slots' },
      effectsParticles: { identified: true, held: 0, note: 'skybox gloss/light FX' },
      stageData:        { identified: true, held: 0, note: 'Map006 blueprint/data assets, spawn + camera' },
      spawnCamera:      { identified: true, held: 0, note: 'intro spawn, stage-select framing' },
    },
    extractedBytesHeld: 0, // no readable owned PC install in workspace; no proprietary bytes claimed/faked
    community: [
      'GameBanana mods/704048 Hyperbolic Time-Chamber [BT3 Remastered] stage mod',
      'GameBanana mods/676849 Juju H.V.P — Hyperbolic TC landscape/skybox/fog + separate map file',
      'SZModLib / StageAPI (GameBanana mods/559777) stage loading',
      'Extraction toolchain: umodel (UE5.1) / FModel / ZenTools on owner PC install Paks (IoStore .utoc/.ucas + .pak)',
    ],
    builder: 'rin-arenas.js liminal builder (white void, door, marble/mosaic PBR); entrance/hourglass dressing + all 9 categories land on Map006 extract',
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
