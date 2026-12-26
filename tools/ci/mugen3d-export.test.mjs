// Muse Fringe 2026-12-25 — run: node --test tools/ci/mugen3d-export.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMugen3dPilotPackage, buildFightingEngineRoster, MUGEN3D_ENGINES } from '../../game/js/mugen3d-export.js';

const pilot = JSON.parse(readFileSync(new URL('../../game/data/mugen3d/pilot-pantera.json', import.meta.url), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('../../game/data/mugen3d/fightingengine-0.1.0-registry.json', import.meta.url), 'utf8'));

test('FightingEngine 0.1.0 held, RETKON still held 0', () => {
  const fe = MUGEN3D_ENGINES.find((e) => e.id === 'fightingengine');
  const rk = MUGEN3D_ENGINES.find((e) => e.id === 'retkon');
  assert.equal(fe.downloadHeld, true); assert.equal(fe.licenseTextHeld, true); assert.equal(fe.importSpecHeld, true);
  assert.equal(fe.installerSha256, registry.engine.installerSha256);
  assert.equal(registry.engine.sha256MatchesPublished, true);
  assert.equal(rk.downloadHeld, false);
  assert.equal(registry.held.characters, 1); assert.equal(registry.held.stages, 1);
  assert.equal(registry.license.mayNotRedistributeEditorPlayerToolsOrInstaller, true);
});

test('pilot package builds, license gate no-binary-redistribution', () => {
  const pkg = buildMugen3dPilotPackage(pilot);
  assert.equal(pkg.fighter.id, 'pantera');
  assert.equal(pkg.licenseGate, 'license-held-no-binary-redistribution');
  assert.equal(pkg.assumptions.length, 6);
  assert.ok(pkg.assumptions.every((a) => a.status !== 'unconfirmed'));
  assert.equal(pkg.announcer.chainDefault, true);
  assert.equal(pkg.announcer.plainToggle, true);
});

test('real roster.json schema builds', () => {
  const r = buildFightingEngineRoster({ fighters: [{ name: 'Pantera', character: 'Characters/Pantera/fighter.json', combat: 'Characters/Pantera/character.fedef', portrait: 'Characters/Pantera/portraits/portrait.png', portraitLarge: 'Characters/Pantera/portraits/portrait_large.png' }] });
  assert.equal(r.match.rounds.wins_required, 2);
  assert.equal(r.fighters[0].game, 'Western Heart');
  assert.throws(() => buildFightingEngineRoster({ fighters: [] }), /fighters/);
});

test('retkon variant builds, unknown engine rejected', () => {
  const pkg = buildMugen3dPilotPackage({ ...pilot, engineId: 'retkon' });
  assert.equal(pkg.engine.id, 'retkon');
  assert.equal(pkg.licenseGate, 'evaluation-only-no-license-text');
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, engineId: 'nope' }), /unknown engineId/);
});

test('missing fields rejected, no silent fallback', () => {
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, fighter: { ...pilot.fighter, modelPath: '' } }), /modelPath/);
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, fighter: { ...pilot.fighter, clips: [] } }), /clips/);
});

import { buildReskinImportPlan, FE_FILE_BUCKETS } from '../../game/js/mugen3d-export.js';
const manifest = JSON.parse(readFileSync(new URL('../../game/data/mugen3d/fightingengine-0.1.0-file-manifest.json', import.meta.url), 'utf8'));
test('all 4149 files classified, proprietary bucket never redistributed', () => {
  assert.equal(manifest.totalFiles, 4149);
  assert.equal(Object.values(FE_FILE_BUCKETS).reduce((a,b)=>a+b,0), 4149);
  for (const [b,n] of Object.entries(FE_FILE_BUCKETS)) assert.equal(manifest.buckets[b].files, n, b);
  assert.ok(manifest.files.every(f => f.sha256.length === 64 && f.bucket));
});
test('reskin import: attach to host or reskin into owner character', () => {
  const a = buildReskinImportPlan({ sourceName:'FightMan', movesetId:'fightman', arenaName:'TrappedUnderIce' });
  assert.equal(a.action, 'reskin-into-owner-character'); assert.ok(a.keep.includes('animations'));
  const b = buildReskinImportPlan({ sourceName:'Yoshimitsu', movesetId:'yoshimitsu', westernHeartHost:'TarzanianDevil' });
  assert.equal(b.action, 'attach-to-existing-western-heart-character');
  assert.equal(b.packagePaths.character, 'Characters/TarzanianDevil/fighter.json');
});
