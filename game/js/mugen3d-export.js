// Western Heart -> 3D MUGEN (FightingEngine / RETKON) export adapter.
// Muse Fringe, 2026-12-25.
//
// Honest state: as of 2026-12-25 01:08 CST neither Hanmin Cho's
// FightingEngine nor RETKON has a public downloadable build, license text,
// or import-format spec (see docs/FIGHTINGENGINE-RETKON-DEC25-2026.md).
// This adapter therefore does NOT claim engine compatibility. It builds a
// validated, self-describing pilot package manifest from Western Heart's
// own held data (fighter / moveset / announcer / arena references) so the
// day a real release drops, the import audit is a format diff against
// assumptions A1-A6 instead of a from-scratch scramble. Approved material
// is referenced by repo path only; nothing is copied, reskinned, or
// regressed here. Reskin rule: external models enter only as reskinned
// alternate attires for a named Western Heart character with fit evidence.

export const MUGEN3D_ASSUMPTIONS = Object.freeze([
  { id: 'A1', text: 'Character package is a folder/zip per fighter (MUGEN/EF-12 convention)', status: 'unconfirmed' },
  { id: 'A2', text: 'Model format is glTF/FBX-class with a named humanoid skeleton', status: 'unconfirmed' },
  { id: 'A3', text: 'Animations are clip files carrying root motion', status: 'unconfirmed' },
  { id: 'A4', text: 'Moveset/frame-data/hitbox data is a readable table (JSON/spreadsheet class)', status: 'unconfirmed' },
  { id: 'A5', text: 'Stage format carries floor/walls/lighting/music hooks', status: 'unconfirmed' },
  { id: 'A6', text: 'Announcer/audio trigger hooks exist', status: 'unconfirmed' },
]);

export const MUGEN3D_ENGINES = Object.freeze([
  {
    id: 'fightingengine',
    name: 'FightingEngine (Hanmin Cho / Min / Yasa1)',
    site: 'https://fightingengine.com',
    announcedRelease: '2026-12-25',
    downloadHeld: false,
    licenseTextHeld: false,
    importSpecHeld: false,
    siteWording20261225: 'This will be released for free soon. Just like MUGEN, it is yours to use however you want.',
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
    licenseGate: engine.licenseTextHeld ? 'license-held' : 'evaluation-only-no-license-text',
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
      'license text read verbatim before import',
      'assumptions A1-A6 confirmed/refuted from the release itself',
      'extraction claims tested number-for-number vs held frame data',
      'pilot eye-checked vs approved reel; Western Heart build unchanged',
      'dynamic-clean gate at Pantera standard before roster rollout',
    ],
  };
}
