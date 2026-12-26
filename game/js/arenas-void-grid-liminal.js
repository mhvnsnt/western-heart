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
  // Owner 2026-12-25: flat procedural builder REJECTED. Extract-only:
  // not selectable/fieldable, no procedural fallback, until actual
  // Sparking! ZERO Map006 extract bytes are held and wired.
  status: 'interim-sketchfab-ccby-china-reskin-awaiting-map006-extract',
  selectable: true, fieldable: true,
  // Owner 2026-12-25: Sketchfab one for now. Interim model wired below;
  // Sparking! ZERO Map006 extract remains ultimate swap-in (0/9 held).
  interimModel: {
    path: 'game/assets/stages/liminal-chamber/liminal-chamber-china-reskin.glb',
    bytes: 1049364, sha256: '708e6fa7c86f5480cdc587d6dfa198900622551f735303636966643fd945416c',
    baseInterim: { path: 'game/assets/stages/liminal-chamber/liminal-chamber-sketchfab-interim.glb', bytes: 898316, sha256: 'bc5197f8ecb206edbed70d28e87a8cef2a9572ac1a87fb829943f09966bab197' },
    reskin: { owner: '2026-12-25 white/blue fine-china Asian-dragon ornamental top dome', mesh: 'roof (central dome only)', texture: 'game/assets/stages/liminal-chamber/china-dragon-texture.png', textureSize: '2048x1024', material: 'LiminalChinaDragonPorcelain clearcoat', kept: ['street lamps','green hourglasses','pink roof parts','blue platform','white walls','yellow finial/hourglass caps/lamp stems'] },
    sourceZipSha256: 'f36cdc0b9e6f36c966adbccc0ffd83ed15b3062cfad92ec345ba291d94e15510',
    credit: 'Hyperbolic Time Chamber (Dragon Ball Z) by Daisie on Sketchfab, CC-BY',
    license: 'CC-BY', author: 'Daisie', via: 'Sketchfab download 2026-12-25 (htc5.blend -> GLB Draco, Blender 4.2.3)',
    meshes: 36, sourcePolys: 27499, evaluatedPolys: 749337, bbox: [[-33.42,-27.14,0.19],[45.96,52.46,28.11]],
    interim: true, replacesWhen: 'Sparking! ZERO Map006 extract lands',
  },
  proceduralBuilder: { id: 'rin-arenas rinliminal', status: 'owner-rejected-disabled', banned: true,
    reason: 'flat procedural arena, owner 2026-12-25; never present as Liminal Chamber' },
  roundStates: [{ round: 1, door: 'closed' }, { round: 2, door: 'ajar' }, { round: 3, door: 'open-light' }],
  groundCircle: true, // owner liked circle here + underwater only
  // Source pull denominator — honest, nothing faked. Owner 2026-12-25:
  // actual Sparking! ZERO game arena from modding community, NOT Sketchfab.
  source: {
    game: 'Dragon Ball: Sparking! ZERO (UE5.1)',
    stageId: 'Map006', stageName: 'Hyperbolic Time Chamber',
    route: 'modding-community extracted/decoded actual-game arena (owner copy extract); Sketchfab CC-BY interim owner-approved 2026-12-25 until Map006 extract',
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
    builder: null, // DISABLED owner 2026-12-25: flat procedural rinliminal builder rejected/removed as arena
    extractOnly: false, // interim Sketchfab fieldable; Map006 extract still ultimate
    communityPackageSearch20261225: [
      'No standalone extracted Map006 package found (GameBanana/Nexus/web search 2026-12-25)',
      'GameBanana mods/704048 + mods/676849 + Nexus mods/1308 are mod paks overriding Map006 in an owned install, not a clean extract to wire',
      'Clean route: owner PC Sparking! ZERO install -> ZenTools/umodel UE5.1/FModel extract Content/Bg Map006 all 9 categories',
    ],
  },
};
export const ARENAS_VOID_GRID_LIMINAL = [VOID_GRID, LIMINAL_CHAMBER];
export function arenaById(id) { return ARENAS_VOID_GRID_LIMINAL.find(a => a.id === id) || null; }
export function assertArenaRename() {
  if (VOID_GRID.id === LIMINAL_CHAMBER.id) throw new Error('void-grid/liminal-chamber id collision');
  if (!VOID_GRID.practice) throw new Error('void-grid must be practice arena');
  if (LIMINAL_CHAMBER.source.extractedBytesHeld !== 0) throw new Error('extracted bytes claim without pull');
  if (!LIMINAL_CHAMBER.interimModel || !/Daisie/.test(LIMINAL_CHAMBER.interimModel.credit) || LIMINAL_CHAMBER.interimModel.license !== 'CC-BY')
    throw new Error('liminal interim must carry CC-BY Daisie credit');
  if (!/china-reskin\.glb$/.test(LIMINAL_CHAMBER.interimModel.path) || !/fine-china/.test(LIMINAL_CHAMBER.interimModel.reskin.owner)) throw new Error('liminal china-dragon dome reskin must stay wired');
  if (!LIMINAL_CHAMBER.fieldable || !LIMINAL_CHAMBER.selectable) throw new Error('liminal interim Sketchfab must be fieldable/selectable');
  if (!LIMINAL_CHAMBER.proceduralBuilder.banned || LIMINAL_CHAMBER.source.builder !== null)
    throw new Error('flat procedural liminal builder must stay disabled/banned');
  if (LIMINAL_CHAMBER.source.extractOnly) throw new Error('liminal interim wired, not extract-only');
  return true;
}
