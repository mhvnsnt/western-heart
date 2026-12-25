// Muse Fringe 2026-12-25 — run: node --test tools/ci/mugen3d-export.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMugen3dPilotPackage, MUGEN3D_ENGINES } from '../../game/js/mugen3d-export.js';

const pilot = JSON.parse(readFileSync(new URL('../../game/data/mugen3d/pilot-pantera.json', import.meta.url), 'utf8'));

test('both engines honestly held 0 on 2026-12-25', () => {
  for (const e of MUGEN3D_ENGINES) {
    assert.equal(e.downloadHeld, false, e.id);
    assert.equal(e.licenseTextHeld, false, e.id);
    assert.equal(e.importSpecHeld, false, e.id);
  }
});

test('pilot package builds with license gate closed', () => {
  const pkg = buildMugen3dPilotPackage(pilot);
  assert.equal(pkg.fighter.id, 'pantera');
  assert.equal(pkg.licenseGate, 'evaluation-only-no-license-text');
  assert.equal(pkg.assumptions.length, 6);
  assert.ok(pkg.assumptions.every((a) => a.status === 'unconfirmed'));
  assert.equal(pkg.announcer.chainDefault, true);
  assert.equal(pkg.announcer.plainToggle, true);
});

test('retkon variant builds, unknown engine rejected', () => {
  const pkg = buildMugen3dPilotPackage({ ...pilot, engineId: 'retkon' });
  assert.equal(pkg.engine.id, 'retkon');
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, engineId: 'nope' }), /unknown engineId/);
});

test('missing fields rejected, no silent fallback', () => {
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, fighter: { ...pilot.fighter, modelPath: '' } }), /modelPath/);
  assert.throws(() => buildMugen3dPilotPackage({ ...pilot, fighter: { ...pilot.fighter, clips: [] } }), /clips/);
});
