// Western Heart -> 3D MUGEN (FightingEngine / RETKON) export adapter.
// Muse Fringe, 2026-12-25.
//
// UPDATE 2026-12-25 10:14 CST owner yes: FightingEngine 0.1.0 pulled from
// official GitHub release, SHA-256 matches published hash, NSIS extracted
// sandboxed (installer never run), license + formats audited. Registry:
// game/data/mugen3d/fightingengine-0.1.0-registry.json. License allows
// commercial games + templates/sample scripts, forbids redistributing
// editor/player/tools/installer - never commit those binaries. RETKON
// still held 0. Reskin rule: external characters become owner characters
// with movesets kept; if a Western Heart character already carries that
// moveset, everything attaches to that character.

export const MUGEN3D_ASSUMPTIONS = Object.freeze([
  { id: 'A1', text: 'Character package is a folder/zip per fighter (MUGEN/EF-12 convention)', status: 'confirmed' },
  { id: 'A2', text: 'Model format is fighter.json skeleton-node JSON (not glTF/FBX in sample)', status: 'refuted-as-guessed' },
  { id: 'A3', text: 'Animations are clip files carrying root motion', status: 'confirmed' },
  { id: 'A4', text: 'Moveset/frame-data/hitbox data is a readable table (JSON/spreadsheet class)', status: 'confirmed' },
  { id: 'A5', text: 'Stage format carries floor/walls/lighting/music hooks', status: 'confirmed' },
  { id: 'A6', text: 'Round calls + audio banks exist; announcer hook proof in-engine owed', status: 'partial' },
]);

export const MUGEN3D_ENGINES = Object.freeze([
  {
    id: 'fightingengine',
    name: 'FightingEngine (Hanmin Cho / Min / Yasa1)',
    site: 'https://fightingengine.com',
    announcedRelease: '2026-12-25',
    version: '0.1.0',
    downloadHeld: true,
    licenseTextHeld: true,
    importSpecHeld: true,
    installerSha256: '4bbee70d4ee75dc33542341038dd8494479d905e7eb07951a0ed27c51319bd42',
    license: 'FightingEngine Software License 1.0: commercial games allowed, templates/sample scripts includable, editor/player/tools/installer NOT redistributable',
  },
  {
    id: 'retkon',
    name: 'RETKON (Yung Bart Simpson channel)',
    site: 'https://www.youtube.com/watch?v=q-d2WGyepTw',
    announcedRelease: null,
    downloadHeld: false,
    licenseTextHeld: false,
    importSpecHeld: false,
    siteWording20261225: 'a beta of this will be out there; ALPHA BUILD IS COMING SOON (creator descriptions)',
  },
]);

function requireField(obj, field, label) {
  if (!obj || typeof obj[field] !== 'string' || obj[field].length === 0) {
    throw new Error(`mugen3d-export: ${label}.${field} must be a non-empty string`);
  }
  return obj[field];
}

// Build one pilot package manifest. Pure function: no I/O, no engine calls.
// fighter: { id, displayName, modelPath, movesetId, stanceClip, clips[] }
// announcer: { manifestPath, chainDefault, plainToggle }
// arena: { id, displayName, assetPath }
export function buildMugen3dPilotPackage({ fighter, announcer, arena, engineId = 'fightingengine' } = {}) {
  const engine = MUGEN3D_ENGINES.find((e) => e.id === engineId);
  if (!engine) throw new Error(`mugen3d-export: unknown engineId ${engineId}`);
  if (!Array.isArray(fighter?.clips) || fighter.clips.length === 0) {
    throw new Error('mugen3d-export: fighter.clips must be a non-empty array');
  }
  return {
    schema: 'western-heart/mugen3d-pilot-package@1',
    generatedBy: 'Muse Fringe',
    engine: { ...engine },
    // License gate: free-to-use wording is not a license. Until the release
    // ships license text, packages are evaluation-only and must not be
    // redistributed as engine content.
    licenseGate: engine.licenseTextHeld ? 'license-held-no-binary-redistribution' : 'evaluation-only-no-license-text',
    assumptions: MUGEN3D_ASSUMPTIONS.map((a) => ({ ...a })),
    fighter: {
      id: requireField(fighter, 'id', 'fighter'),
      displayName: requireField(fighter, 'displayName', 'fighter'),
      modelPath: requireField(fighter, 'modelPath', 'fighter'),
      movesetId: requireField(fighter, 'movesetId', 'fighter'),
      stanceClip: requireField(fighter, 'stanceClip', 'fighter'),
      clips: [...fighter.clips],
      reskinRule: 'Western Heart identity stays; external models only as reskinned alternate attire with fit evidence',
    },
    announcer: {
      manifestPath: requireField(announcer, 'manifestPath', 'announcer'),
      chainDefault: announcer.chainDefault === true,
      plainToggle: announcer.plainToggle === true,
      canon: 'Announcer secretly Sun Ra (internal canon, not a public reveal)',
    },
    arena: {
      id: requireField(arena, 'id', 'arena'),
      displayName: requireField(arena, 'displayName', 'arena'),
      assetPath: requireField(arena, 'assetPath', 'arena'),
    },
    gates: [
      'license held: no editor/player/installer binaries in repo or release',
      'assumptions A1-A6 audited vs 0.1.0 (A2 refuted, A6 partial)',
      'in-engine pilot eye-checked vs approved reel (Windows build; Linux coming soon)',
      'dynamic-clean gate at Pantera standard before roster rollout',
      'FightMan reskin identity owner choice; moveset kept',
    ],
  };
}

// Real FightingEngine 0.1.0 roster.json package builder (schema audited
// 2026-12-25 from held build). fighters: [{name, character, combat,
// portrait, portraitLarge, forms}] with paths like
// Characters/<Name>/fighter.json. Pure function, no engine calls.
export function buildFightingEngineRoster({ fighters, stages = [], spawnDistance = 1.5 } = {}) {
  if (!Array.isArray(fighters) || fighters.length === 0) {
    throw new Error('mugen3d-export: fighters must be a non-empty array');
  }
  return {
    match: {
      spawn_distance: spawnDistance,
      rounds: { wins_required: 2, ready_frames: 60, time_limit_frames: 3600, result_frames: 300, result_motion: true, intro_frames: 176 },
    },
    fighters: fighters.map((f) => ({
      name: requireField(f, 'name', 'fighter'),
      game: 'Western Heart',
      character: requireField(f, 'character', 'fighter'),
      combat: requireField(f, 'combat', 'fighter'),
      portrait: requireField(f, 'portrait', 'fighter'),
      portrait_large: requireField(f, 'portraitLarge', 'fighter'),
      forms: f.forms ?? {},
    })),
    stages: [...stages],
  };
}

// Owner rule 2026-12-25: Western Heart is 3D MUGEN with owner characters.
// Every imported base (character/moveset/arena) is reskinned to a Western
// Heart identity with animations/moves kept; if a WH character already
// carries that moveset, everything attaches to that character instead.
// License exact: templates/sample scripts + own reskins includable/sellable;
// editor/player/Runtime/installer never copied into repo/release (sec.3).
export const FE_FILE_BUCKETS = Object.freeze({
  'proprietary-no-redistribute': 3355,
  'sample-character-reskin-base': 545,
  'sample-stage-reskin-base': 25,
  'sample-screenpack-per-asset': 36,
  'template-sample-includable': 61,
  'sdk-docs-reference': 43,
  'per-asset-licensed': 64,
  'license-attribution': 14,
  'manual-reference': 2,
  'root-config-template': 3,
  'gpl-addon': 1,
}); // total 4149, manifest game/data/mugen3d/fightingengine-0.1.0-file-manifest.json

export function buildReskinImportPlan({ sourceName, sourceGame, movesetId, westernHeartHost = null, arenaName = null } = {}) {
  const src = requireField({ sourceName }, 'sourceName', 'import');
  const move = requireField({ movesetId }, 'movesetId', 'import');
  return {
    schema: 'western-heart/fightingengine-reskin-import@1',
    generatedBy: 'Muse Fringe',
    source: { name: src, game: sourceGame ?? null, movesetId: move },
    action: westernHeartHost ? 'attach-to-existing-western-heart-character' : 'reskin-into-owner-character',
    westernHeartHost,
    keep: ['animations', 'moveset/states/commands', 'reactions', 'hitboxes/frame data'],
    replace: ['model/skin/textures', 'name/identity/portraits', 'voice (WH announcer/character voice)'],
    arena: arenaName ? { source: arenaName, action: 'reskin-rebuild-as-western-heart-arena' } : null,
    packagePaths: {
      character: `Characters/${westernHeartHost ?? src}/fighter.json`,
      combat: `Characters/${westernHeartHost ?? src}/character.fedef`,
    },
    licenseGate: 'own-reskin-includable; no FE editor/player/Runtime/installer or original sample assets as-is',
    gates: ['dynamic-clean Pantera standard', 'owner eye-check', 'lock-fix-unused'],
  };
}
