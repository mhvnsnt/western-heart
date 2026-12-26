import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../js/mugen3d-export.js';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('held counts honest: FightingEngine 0.1.0 held, RETKON 0', () => {
  const fe = M.MUGEN3D_ENGINES.find((e) => e.id === 'fightingengine');
  const rk = M.MUGEN3D_ENGINES.find((e) => e.id === 'retkon');
  assert.equal(fe.downloadHeld, true); assert.equal(fe.version, '0.1.0');
  assert.equal(rk.downloadHeld, false); assert.equal(rk.licenseTextHeld, false);
  assert.equal(Object.values(M.FE_FILE_BUCKETS).reduce((a, b) => a + b, 0), 4149);
});
test('arena stage descriptor matches held stage.json shape, no fake model', () => {
  const a = M.buildFightingEngineArenaStage({ id: 'octagonal-shrine', displayName: 'Octagonal Shrine' });
  assert.equal(a.schema, 1); assert.equal(a.player_start.length, 2);
  assert.equal(a.modelHeld, false); assert.equal(a.model, null);
  assert.deepEqual(a.arena.edges, ['wall', 'wall', 'wall', 'wall']);
  assert.throws(() => M.buildFightingEngineArenaStage({ id: 'x', displayName: 'X', halfX: 0 }));
});
test('scene descriptor matches held scene.json schema 1', () => {
  const s = M.buildFightingEngineScene({
    characters: ['Characters/Pantera/fighter.json', 'Characters/Pantera/fighter.json'],
    combatPackages: ['Characters/Pantera/character.fedef', 'Characters/Pantera/character.fedef'],
    stageModel: 'Stages/Roster/OctagonalShrine/stage.json',
    arena: { half_x: 12, half_z: 12 } });
  assert.equal(s.schema, 1); assert.equal(s.actors.length, 2);
  assert.equal(s.rounds.wins_required, 2); assert.equal(s.rounds.intro_frames, 176);
  assert.throws(() => M.buildFightingEngineScene({ characters: ['a'], combatPackages: [], stageModel: 'x', arena: {} }));
});
test('story ladder honest: no FE story mode claimed', () => {
  const l = M.buildStoryLadder({ title: 't', rungs: [{ opponent: 'pantera-mirror', arena: 'octagonal-shrine' }] });
  assert.equal(l.engineStoryModeHeld, false); assert.equal(l.rungs[0].order, 1);
});
test('pilot pack on disk wired and honest', () => {
  const p = JSON.parse(readFileSync(join(ROOT, 'game/data/mugen3d/pilot-pack-dec26.json'), 'utf8'));
  assert.equal(p.engine.held, true); assert.equal(p.retkon.builds, 0);
  assert.equal(p.roster.fighters[0].name, 'Pantera');
  assert.equal(p.scene.stage_model, 'Stages/Roster/OctagonalShrine/stage.json');
  assert.equal(p.arenaStage.modelHeld, false);
  assert.ok(p.owed.some((o) => o.includes('in-engine pilot eye-check')));
});
