import { test } from 'node:test';
import assert from 'node:assert';
import * as T from '../game/js/t8-systems.js';

test('heat burst 600f / engager 900f, once per round', () => {
  const a = T.newFighterT8(180);
  assert.equal(T.activateHeat(a, 'burst')[0].frames, 600);
  assert.equal(T.activateHeat(a, 'engager')[0].type, 'heat-denied');
  const b = T.newFighterT8(180);
  assert.equal(T.activateHeat(b, 'engager')[0].frames, 900);
});
test('engager restores 30 recoverable at T8 scale, chip non-fatal', () => {
  const f = T.newFighterT8(180); f.hp = 100; f.recoverable = 50;
  T.activateHeat(f, 'engager'); assert.equal(f.hp, 130); assert.equal(f.recoverable, 20);
  T.applyDamage(f, 999, { chip: true }); assert.equal(f.hp, 1);
});
test('S2 heat chip 20%, own-chip moves unchanged', () => {
  const a = T.newFighterT8(); T.activateHeat(a, 'burst');
  assert.equal(T.blockedChip(a, 20), 4);
  assert.equal(T.blockedChip(a, 20, true), 0);
});
test('heat drains when hit, smash spends all', () => {
  const f = T.newFighterT8(180); T.activateHeat(f, 'engager');
  T.applyDamage(f, 10); assert.equal(f.heatFrames, 880);
  assert.equal(T.spendHeat(f, 'smash')[0].type, 'heat-end');
  assert.equal(f.heat, 'spent');
});
test('tornado once per combo; rage art once at <=25%', () => {
  const f = T.newFighterT8();
  assert.equal(T.tornado(f)[0].type, 'tornado');
  assert.equal(T.tornado(f)[0].type, 'tornado-denied');
  T.endCombo(f); assert.equal(T.tornado(f)[0].type, 'tornado');
  assert.equal(T.rageArt(f)[0].type, 'rage-denied');
  f.hp = 25; assert.equal(T.rageArt(f)[0].type, 'rage-art');
  assert.equal(T.rageArt(f)[0].type, 'rage-denied');
});
test('hard floor: crack then break; heat smash breaks instantly', () => {
  const s = {};
  assert.equal(T.stageGimmick(s, 'hard-floor-break')[0].type, 'gimmick-cracked');
  assert.equal(T.stageGimmick(s, 'hard-floor-break')[0].type, 'gimmick-trigger');
  const s2 = {};
  assert.equal(T.stageGimmick(s2, 'hard-wall-break', { heatSmash: true })[0].type, 'gimmick-trigger');
  assert.equal(T.stageGimmick(s2, 'wall-blast')[0].type, 'gimmick-trigger');
  assert.equal(T.stageGimmick(s2, 'wall-blast')[0].type, 'gimmick-spent');
});
