// Western Heart automatic content-conversion pipeline — 2026-12-25.
// — Muse Cape
//
// Direct answer encoded as a gate: the modding community has already solved
// most extraction/decoding and much rig/animation conversion. It has NOT
// published one legal, complete, already-converted roster pack for every
// retail game. The fast route is therefore:
//   owned/community source bytes -> maintained extractor/decoder ->
//   canonical skeleton + clip/moveset graph -> FightingEngine retarget /
//   character-pack tools -> Western Heart identity -> automated proof.
// Hand-tooled substitutes and generic fallback moves are banned. A missing
// source byte stays UNMAPPED; it is never silently replaced.

export const FIGHTINGENGINE_CONVERSION_TOOLS = Object.freeze([
  'Tools/Blender/fightingengine_rig-0.11.1.zip',
  'Runtime/bin/retarget_bridge.exe',
  'Runtime/bin/inspect_retarget.exe',
  'Runtime/engine/tools/prepare_blender_character_pack.pyc',
  'Runtime/engine/tools/glb_asset.pyc',
  'Runtime/engine/tools/godot_bone_mapping.pyc',
  'Runtime/engine/tools/bone_roles.pyc',
  'Runtime/engine/tools/author_reference_pose.pyc',
  'Runtime/engine/tools/reference_pose_presets.pyc',
  'Runtime/engine/tools/retarget_reference.pyc',
  'Runtime/engine/tools/motion_catalog.pyc',
  'Runtime/engine/tools/motion_library.pyc',
  'Runtime/engine/tools/collect_stage.pyc',
  'Runtime/engine/tools/stage_bundle.pyc',
  'Runtime/bin/check_game_roster.exe',
  'Runtime/bin/check_stage_bundle.exe',
  'Runtime/bin/check_match_playback.exe',
  'Runtime/bin/headless_match.exe',
]);

export const AUTOMATION_STAGES = Object.freeze([
  { id: 'source-bytes', automatic: false, rule: 'owned readable install or provenance-recorded community export; no bytes = explicit blocker' },
  { id: 'extract-decode', automatic: true, rule: 'maintained community extractor/decoder only; pin tool + version + hash' },
  { id: 'canonicalize', automatic: true, rule: 'mesh/material/skeleton/clip graph to glTF/FBX + JSON with source names preserved' },
  { id: 'bone-role-map', automatic: true, rule: 'source skeleton -> canonical roles -> Western Heart/FightingEngine skeleton; unmapped bones reported' },
  { id: 'retarget', automatic: true, rule: 'FightingEngine retarget_bridge first; Blender/Rokoko/Expy-style preset only as measured fallback' },
  { id: 'moveset-map', automatic: true, rule: 'exact input/name/graph join for states, cancels, reactions, throws, targeting and hit data; UNMAPPED stays explicit' },
  { id: 'arena-map', automatic: true, rule: 'geometry/materials/lighting/collision/bounds/spawns/camera converted as one stage bundle' },
  { id: 'identity-reskin', automatic: true, rule: 'Western Heart model/name/voice/portrait attached; source identity never shipped as the fighter' },
  { id: 'proof-gate', automatic: true, rule: 'check roster/stage/playback + headless every-input capture + owner eye verdict before lock/bake' },
]);

// availability meanings:
// - held: bytes/data already in Western Heart custody
// - downloadable: community package/data can be pulled now
// - tool-only: converter exists, but source bytes still come from an owned
//   readable install or a provenance-recorded community export
// - data-only: frame/graph data exists without clip/rig bytes
export const COMMUNITY_CONVERSION_ROUTES = Object.freeze([
  {
    id: 'tekken8', game: 'Tekken 8', availability: 'tool-only',
    held: 'frame data 43/43 chars / 6,676 moves; community moveset exports for a subset; meshes/clips/rigs/arenas/facial/voice bytes 0',
    extractors: ['FModel (pak/utoc/ucas + AES JSON)', 'umodel T8 glTF all-weights', 'TKMovesets2', 'Polaris TKDataModLoader/Editor'],
    converts: ['mesh/material/skeleton', 'AnimSequence clips', 'tkdata moveset graph', 'reactions/cancels/targeting', 'stage assets'],
    blocker: 'readable owned PC install or provenance-recorded community clip/rig export',
  },
  {
    id: 'tekken7', game: 'Tekken 7 / TTT2 / T3', availability: 'held',
    held: 'T7 graph 51/51 codes and large clip banks already wired in Western Heart; exact-name joins close most wrong-move fallbacks',
    extractors: ['motbin graph decode', 'umodel/FModel', 'TekkenMovesetExtractor/TKMovesets2'],
    converts: ['skeleton/clips', 'moveset graph', 'throws/chains', 'reactions/targeting'],
    blocker: 'remaining UNMAPPED rows need exact clip bytes or T8 export; no generic fallback',
  },
  {
    id: 'street-fighter-6', game: 'Street Fighter 6', availability: 'tool-only',
    held: 'frame/name data partial; Blanka/Charger/Kronos clip bytes 0',
    extractors: ['REE.PAK.Tool/RETool + file list', 'RE Mesh Editor / RE Asset Library (Blender)', 'REFramework MMDK'],
    converts: ['mesh/skeleton/material', 'motion lists', 'moveset/behaviour data', 'stage assets'],
    blocker: 'readable owned PC install extract',
  },
  {
    id: 'kof-xv', game: 'The King of Fighters XV', availability: 'tool-only',
    held: 'Deathfang/Iori clip bytes 0',
    extractors: ['FModel/umodel Unreal route', 'community pak/moveset tools'],
    converts: ['mesh/skeleton/clips', 'moveset graph', 'stage assets'],
    blocker: 'readable owned PC install extract',
  },
  {
    id: 'vf5-revo', game: 'Virtua Fighter 5 R.E.V.O.', availability: 'tool-only',
    held: 'Bannon/Jeffry clip bytes 0; frame/stance data route known',
    extractors: ['Dragon Engine .par tools', 'community VF data tools'],
    converts: ['frame/throw data first', 'mesh/clips where decoder supports them'],
    blocker: 'readable owned PC install + clip decoder proof',
  },
  {
    id: 'naruto-storm', game: 'Naruto Storm series', availability: 'tool-only',
    held: 'Koreshi/Kakashi clip bytes 0',
    extractors: ['Unreal pak/FModel route', 'community Storm mod tools'],
    converts: ['mesh/skeleton/clips', 'moveset data', 'stage assets'],
    blocker: 'readable owned PC install extract',
  },
  {
    id: 'doa', game: 'Dead or Alive 5/6', availability: 'held',
    held: 'DOA6 bank 12,816 clips held; number->move map still missing',
    extractors: ['Project-G1M/G1Viewer/Noesis G1M-G1A'],
    converts: ['mesh/skeleton/clips', 'holds/stun/danger-zone systems'],
    blocker: 'clip number-to-move-name map',
  },
  {
    id: 'urban-reign', game: 'Urban Reign', availability: 'held',
    held: '944 motions; 529 inputs wired at last board; 461 blocked-unproven',
    extractors: ['held motdat decode', 'PCSX2 capture for name-only remainder'],
    converts: ['clips/inputs', 'bf-* fighter kits'],
    blocker: 'type-14 root name proof for blocked motions',
  },
  {
    id: 'aki-wrestling', game: 'AKI No Mercy / VPW2', availability: 'held',
    held: 'decoded grapple/clip banks held and converter built',
    extractors: ['AKI Anvil decode'],
    converts: ['grapple grammar', 'clips/reactions'],
    blocker: 'retarget + every-input proof per host',
  },
  {
    id: 'def-jam', game: 'Def Jam FFNY', availability: 'held',
    held: '10,734 files and style-kit rows held; playable motion bytes still blocked',
    extractors: ['held WAZA/EAGL converter work'],
    converts: ['style kits/combo chains', 'models'],
    blocker: '.orl bone-track + .ord decode for playable clips',
  },
  {
    id: 'cc0-motion', game: 'KayKit / Quaternius / CMU', availability: 'downloadable',
    held: 'ship-safe stance/locomotion/reaction filler; not a substitute for a named retail moveset',
    extractors: ['direct glTF/FBX/BVH download'],
    converts: ['canonical clips retargeted once to WH skeleton'],
    blocker: 'none for generic motion; never label as source-game moves',
  },
  {
    id: 'mixamo', game: 'Mixamo', availability: 'downloadable',
    held: 'auto-rigger + fighting catalogue; packed-only shipping rule',
    extractors: ['Mixamo auto-rig/FBX export'],
    converts: ['humanoid rig', 'clips'],
    blocker: 'account/export batch; never loose raw files in public repo',
  },
  {
    id: 'arena-community', game: 'Community arena extracts', availability: 'downloadable',
    held: 'case-by-case: e.g. Xenoverse/SDBH Time Chamber FBX and BT3 complete extract are downloadable; Sparking! ZERO Map006 standalone extract not found',
    extractors: ['game-specific stage extractor', 'FModel/umodel/ZenTools for UE stages'],
    converts: ['geometry/materials/lighting', 'collision/bounds/spawns/camera', 'stage bundle'],
    blocker: 'highest-quality recent-game stage usually needs owned PC install bytes',
  },
]);

export const CONVERSION_LAW = Object.freeze({
  handTooledSubstitute: 'banned',
  genericFallbackMove: 'banned',
  missingSourceByte: 'UNMAPPED-explicit',
  fightingEngineRole: 'retarget + character/stage packaging + validators + headless proof; not a retail-game extractor',
  communityRole: 'maintained extractors/decoders + some converted data/packages; not one complete legal roster pack for every game',
  shippingRule: 'retail rips are internal reference/provenance; ship Western Heart identity/clean-room systems and licensed/CC0 material only',
});

export function summarizeConversionRoutes(routes = COMMUNITY_CONVERSION_ROUTES) {
  const byAvailability = {};
  for (const route of routes) byAvailability[route.availability] = (byAvailability[route.availability] ?? 0) + 1;
  return {
    total: routes.length,
    byAvailability,
    automaticStages: AUTOMATION_STAGES.filter((s) => s.automatic).length,
    totalStages: AUTOMATION_STAGES.length,
    fightingEngineTools: FIGHTINGENGINE_CONVERSION_TOOLS.length,
  };
}

export function buildConversionPlan({ routeId, westernHeartHost, sourceName } = {}) {
  const route = COMMUNITY_CONVERSION_ROUTES.find((r) => r.id === routeId);
  if (!route) throw new Error(`community-conversion: unknown routeId ${routeId}`);
  if (!westernHeartHost || !sourceName) {
    throw new Error('community-conversion: westernHeartHost and sourceName are required');
  }
  return {
    schema: 'western-heart/community-conversion-plan@1',
    generatedBy: 'Muse Cape',
    route: { ...route, extractors: [...route.extractors], converts: [...route.converts] },
    westernHeartHost,
    sourceName,
    stages: AUTOMATION_STAGES.map((s) => ({ ...s })),
    fightingEngineTools: [...FIGHTINGENGINE_CONVERSION_TOOLS],
    law: { ...CONVERSION_LAW },
    readyToConvert: route.availability === 'held' || route.availability === 'downloadable',
    blocker: route.blocker,
  };
}

export function assertConversionPlan(plan) {
  if (!plan || plan.schema !== 'western-heart/community-conversion-plan@1') {
    throw new Error('community-conversion: invalid plan schema');
  }
  if (plan.law.handTooledSubstitute !== 'banned' || plan.law.genericFallbackMove !== 'banned') {
    throw new Error('community-conversion: hand-tooled/generic fallback must stay banned');
  }
  if (!plan.fightingEngineTools.includes('Runtime/bin/retarget_bridge.exe')) {
    throw new Error('community-conversion: FightingEngine retarget_bridge missing from plan');
  }
  if (plan.stages.length !== AUTOMATION_STAGES.length) {
    throw new Error('community-conversion: stage denominator changed');
  }
  return true;
}
