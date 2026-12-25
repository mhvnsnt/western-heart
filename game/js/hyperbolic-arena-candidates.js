// Hyperbolic Time Chamber arena candidates — straight-from-game modding
// community search, owner 2026-12-25. Ranked by quality + actual-game
// provenance + downloadable extract. Bytes held honest 0 until pulled/wired.
// Sketchfab CC-BY is owner-approved INTERIM only (separate lane); the
// Liminal Chamber final is an actual-game arena, never flat procedural.
// — Muse Cape
export const HYPERBOLIC_ARENA_CANDIDATES = [
  { rank: 1, id: 'sparking-zero-map006', game: 'Dragon Ball: Sparking! ZERO (UE5.1, 2024)',
    kind: 'native-stage', stage: 'Map006 Hyperbolic Time Chamber',
    quality: 'highest — most recent game, native battle stage',
    extract: 'none standalone found; GameBanana 704048 BT3 Remastered + 676849 Juju H.V.P are mod paks overriding Map006 in an owned install',
    route: 'owner PC install -> ZenTools/umodel UE5.1/FModel Content/Bg Map006, all 9 categories',
    downloadableNow: false, bytesHeld: 0 },
  { rank: 2, id: 'dbxv2-sdbh-world-mission-fbx', game: 'Dragon Ball Xenoverse 2 / Super Dragon Ball Heroes: World Mission',
    kind: 'extracted-stage-model', stage: 'Time Chamber (Normal/Hyperbolic)',
    quality: 'high — actual Bandai Namco stage model + textures, modern game',
    extract: 'DeviantArt HiGuys920 SDBH:WM Time Chamber Stage XPS & FBX (2021-07-19), credit uploader + owners',
    url: 'https://www.deviantart.com/higuys920/art/SDBH-WM-Time-Chamber-Stage-XPS-886237589',
    route: 'download FBX+XPS, convert FBX->glTF (Blender/assimp), wire as Liminal Chamber candidate, eye verdict',
    downloadableNow: true, bytesHeld: 0 },
  { rank: 3, id: 'kakarot-native', game: 'Dragon Ball Z: Kakarot (UE4, 2020)',
    kind: 'native-map', stage: 'Hyperbolic Time Chamber (Kami Lookout region)',
    quality: 'high — native explorable map, cinematic grade',
    extract: 'no standalone extract package found; Versus Mode mod route proves map loadable via pak ~mods',
    route: 'owner PC install -> FModel UE4 pak extract',
    downloadableNow: false, bytesHeld: 0 },
  { rank: 4, id: 'fighterz-mod', game: 'Dragon Ball FighterZ (UE4, 2018)',
    kind: 'custom-stage-mod', stage: 'Time Chamber mod replaces Space stage; NO native HTC battle stage (arcade course name only)',
    quality: 'medium — fan stage in UE4, GameBanana 325007 Switch rar + PC mod listings',
    extract: 'mod pak only, not a native-game extract',
    route: 'reference only; native-extract candidates outrank it',
    downloadableNow: true, bytesHeld: 0 },
  { rank: 5, id: 'bt3-models-resource', game: 'Dragon Ball Z: Budokai Tenkaichi 3 (PS2)',
    kind: 'extracted-stage-model', stage: 'Hyperbolic Time Chamber',
    quality: 'low-medium — PS2 era, but complete: 4.51MB, 217 files, glTF/DAE/OBJ + PNG textures',
    extract: 'The Models Resource asset 627509 by InvisGhost',
    url: 'https://models.spriters-resource.com/playstation_2/dragonballzbudokaitenkaichi3/asset/627509/',
    route: 'direct ZIP download, glTF ready to wire as fallback/reference scale',
    downloadableNow: true, bytesHeld: 0 },
  { rank: 6, id: 'budokai2-models-resource', game: 'Dragon Ball Z: Budokai 2 (GameCube)',
    kind: 'extracted-stage-model', stage: 'Hyperbolic Time Chamber',
    quality: 'low — 339KB OBJ + 15 textures by Roxas358; same mesh reused in Dragon Ball VR + Demon Slayer stage mod',
    extract: 'The Models Resource asset 287210',
    url: 'https://models.spriters-resource.com/gamecube/dragonballzbudokai2/asset/287210/',
    route: 'direct ZIP; reference only, too low-res for final',
    downloadableNow: true, bytesHeld: 0 },
  { rank: 7, id: 'ports-and-fan-maps', game: 'DOA5 (Nexus 680) / Tekken 7 pak mod / SSBU (GameBanana 416549) / GTA V + Garry\'s Mod DBZ Maps Pack',
    kind: 'port-or-fan-map', stage: 'Hyperbolic Time Chamber ports/fan builds',
    quality: 'varies — fan-made, not straight from a Dragon Ball game',
    extract: 'downloadable stage mods, provenance fan/port',
    route: 'last resort reference; owner wants straight-from-game',
    downloadableNow: true, bytesHeld: 0 },
];
export const HYPERBOLIC_SEARCH_DENOMINATOR = {
  gamesChecked: ['Sparking! ZERO','Xenoverse 2','SDBH World Mission','FighterZ','Kakarot','Budokai Tenkaichi 3','Budokai 2','DOA5','Tekken 7','SSBU','Demon Slayer Hinokami','GTA V','Garry\'s Mod'],
  nativeStageGames: 4, // Sparking, Xenoverse2/SDBH, Kakarot, BT3/Budokai2 era
  extractedDownloadableActualGame: 3, // DBXV2/SDBH FBX, BT3 glTF, Budokai2 OBJ
  bytesHeld: 0,
  wireCandidateNow: 'dbxv2-sdbh-world-mission-fbx',
  ultimateCandidate: 'sparking-zero-map006',
  interim: 'Sketchfab CC-BY Daisie owner-approved for now (separate sign-in lane), not final',
};
export function assertHyperbolicCandidates() {
  if (HYPERBOLIC_ARENA_CANDIDATES.length !== 7) throw new Error('candidate denominator drift');
  if (HYPERBOLIC_ARENA_CANDIDATES.some(c => c.bytesHeld !== 0)) throw new Error('bytes claim without pull');
  const now = HYPERBOLIC_ARENA_CANDIDATES.find(c => c.id === HYPERBOLIC_SEARCH_DENOMINATOR.wireCandidateNow);
  if (!now || !now.downloadableNow) throw new Error('wire candidate must be downloadable now');
  return true;
}
// — Muse Cape
