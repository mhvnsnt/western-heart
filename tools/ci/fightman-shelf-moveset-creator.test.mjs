// Muse Fringe 2026-12-25 — FightMan shelf / Moveset Creator selectable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIGHTMAN_SHELF, listFightManSelectable, buildFightManMovesetSelection } from '../../game/js/fightman-shelf-moveset-creator.js';

const registry = JSON.parse(readFileSync(new URL('../../game/data/mugen3d/fightman-shelf-moveset-creator-registry.json', import.meta.url), 'utf8'));

test('FightMan shelved, not playable, not roster selectable', () => {
  assert.equal(FIGHTMAN_SHELF.playable, false);
  assert.equal(FIGHTMAN_SHELF.shelf, true);
  assert.equal(FIGHTMAN_SHELF.rosterSelectable, false);
  assert.equal(registry.character.playable, false);
  assert.equal(registry.character.rosterSelectable, false);
});

test('all moves/animations selectable with exact counts', () => {
  assert.deepEqual(registry.counts, { attack: 11, state: 75, reaction: 68, command: 154, animation: 121 });
  assert.equal(registry.totalSelectable, 429);
  assert.equal(listFightManSelectable(registry).length, 429);
  assert.equal(listFightManSelectable(registry, 'attack').length, 11);
  assert.ok(registry.entries.every((e) => e.selectable && !e.playableCharacter && e.sha256.length === 64 && e.slot.startsWith('Moveset Creator')));
  assert.ok(registry.entries.some((e) => e.id === 'fightman:attack:elbow'));
  assert.ok(registry.entries.some((e) => e.id === 'fightman:attack:high_kick'));
});

test('selection attaches to Western Heart host, FightMan host rejected', () => {
  const s = buildFightManMovesetSelection({ registry, westernHeartHost: 'Pantera', entryIds: ['fightman:attack:elbow', 'fightman:attack:ws_kick'] });
  assert.equal(s.host, 'Pantera'); assert.equal(s.entries.length, 2); assert.equal(s.sourceCharacter.playable, false);
  assert.throws(() => buildFightManMovesetSelection({ registry, westernHeartHost: 'FightMan', entryIds: ['fightman:attack:elbow'] }), /shelved/);
  assert.throws(() => buildFightManMovesetSelection({ registry, westernHeartHost: 'Pantera', entryIds: ['fightman:attack:nope'] }), /unknown/);
});
