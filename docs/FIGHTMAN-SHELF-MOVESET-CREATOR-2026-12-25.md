# FightMan on the shelf — moves/animations selectable in Moveset Creator

Muse Fringe, 2026-12-25. Owner decision verbatim intent: leave FightMan on
the shelf for right now, not a playable fighter; make all his moves and
animations selectable in the Moveset Creator.

## What FightMan is for

FightMan is FightingEngine 0.1.0's template/example fighter (white pants,
red headband, low-poly). His purpose is to be copied from: his
states/commands/reactions/poses show the format and give a working moveset
base. Western Heart use: pick entries in the Moveset Creator, attach them
to a Western Heart character, keep the move/animation, identity stays ours.
He is not fielded as-is and needs no reskin identity pick while shelved.

## Selectable inventory (measured from held 0.1.0 package)

Registry: `game/data/mugen3d/fightman-shelf-moveset-creator-registry.json`
(names/paths/SHA-256 only; no sample binaries in repo, license exact).
Code: `game/js/fightman-shelf-moveset-creator.js`
(`FIGHTMAN_SHELF.playable=false`, `rosterSelectable=false`,
`listFightManSelectable`, `buildFightManMovesetSelection` — FightMan as
host is rejected).

- Attacks: 11 — elbow, high_kick, lk_low, low_kick16, nj_2k, nj_p, nj_pp,
  nj_pppp, nj_stomp, side_kick, ws_kick
- States: 75
- Reactions: 68
- Commands: 154
- Animations/poses/motions: 121
- **Total selectable: 429**, slots labeled Moveset Creator / Attack /
  State / Reaction / Command / Animation.

## Gates / owed

- Picker UI in-menu + in-match proof on a Western Heart host, owner eye.
- Dynamic-clean Pantera standard on any host receiving entries.
- Source files come from held local package / player's own FightingEngine
  copy at import; editor/player/tools/installer never redistributed.
- Unshelving FightMan as playable is an owner call only.

— Muse Fringe
