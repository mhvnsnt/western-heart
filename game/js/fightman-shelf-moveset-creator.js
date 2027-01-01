// FightMan shelf — owner decision 2026-12-25 (Muse Fringe).
// FightMan is NOT a playable Western Heart fighter right now. He stays on
// the shelf as the FightingEngine 0.1.0 template/example. All of his moves
// and animations are selectable in the Moveset Creator instead: pick an
// entry, attach it to a Western Heart character, keep the move/animation,
// identity stays Western Heart. Registry (names/paths/hashes only, no
// sample binaries): game/data/mugen3d/fightman-shelf-moveset-creator-registry.json

export const FIGHTMAN_SHELF = Object.freeze({
  id: 'fightman',
  name: 'FightMan',
  playable: false,
  shelf: true,
  rosterSelectable: false,
  purpose: 'Template/example fighter. Copy states/commands/reactions/poses into a Western Heart character via Moveset Creator; do not field him as-is.',
  registryPath: 'game/data/mugen3d/fightman-shelf-moveset-creator-registry.json',
});

export const FIGHTMAN_SELECTABLE_KINDS = Object.freeze(['attack', 'state', 'reaction', 'command', 'animation']);

export function listFightManSelectable(registry, kind = null) {
  if (!registry || !Array.isArray(registry.entries)) throw new Error('fightman-shelf: registry.entries required');
  if (registry.character?.playable !== false || registry.character?.shelf !== true) {
    throw new Error('fightman-shelf: registry must keep FightMan shelved and not playable');
  }
  return registry.entries.filter((e) => e.selectable === true && e.playableCharacter === false && (!kind || e.kind === kind));
}

// Build a Moveset Creator selection: chosen FightMan entries attached to a
// Western Heart host character. Rejects unknown ids and any attempt to make
// FightMan himself the playable host.
export function buildFightManMovesetSelection({ registry, westernHeartHost, entryIds } = {}) {
  if (!westernHeartHost || typeof westernHeartHost !== 'string') throw new Error('fightman-shelf: westernHeartHost required');
  if (westernHeartHost.toLowerCase() === 'fightman') throw new Error('fightman-shelf: FightMan is shelved, not playable; pick a Western Heart host');
  if (!Array.isArray(entryIds) || entryIds.length === 0) throw new Error('fightman-shelf: entryIds must be a non-empty array');
  const byId = new Map(listFightManSelectable(registry).map((e) => [e.id, e]));
  const picked = entryIds.map((id) => {
    const e = byId.get(id);
    if (!e) throw new Error(`fightman-shelf: unknown or non-selectable entry ${id}`);
    return { id: e.id, label: e.label, kind: e.kind, slot: e.slot, sourcePath: e.sourcePath };
  });
  return {
    schema: 'western-heart/fightman-moveset-creator-selection@1',
    generatedBy: 'Muse Fringe',
    host: westernHeartHost,
    sourceCharacter: { ...FIGHTMAN_SHELF },
    keep: ['move/animation', 'state/command/reaction logic', 'hitboxes/frame data where present'],
    replace: ['model/skin/identity stays Western Heart host'],
    entries: picked,
    gates: ['dynamic-clean Pantera standard on host', 'owner eye-check', 'lock-fix-unused'],
  };
}
