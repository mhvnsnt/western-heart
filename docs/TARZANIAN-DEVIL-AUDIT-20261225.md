# Tarzanian Devil — Western Heart audit (2026-12-25)

Answer: YES, already in Western Heart and selectable on main; also in BANNON and Brutal Fist.

## Western Heart (main)
- Roster/selectable: `bf-tarzanian-devil` TARZANIAN DEVIL, Wildman Luchador / Hardcore High Flyer (`game/js/roster-full.js`), no `selectable:false`.
- Model/rig wired: `game/js/assets.js` -> `roster/bf-tarzanian-devil/attires/attire1/model-rigged-realigned.glb` (780,428 B, sha256 1d922edd...1664e; 1 mesh, 12,383 verts, 1 skin, 58 joints incl. fingers, 3 images, 0 baked animations — animation from bank/clips).
- Card: `game/assets/portraits/bf-tarzanian-devil.png` (124,817 B).
- Moves: `game/assets/movesets/bf-tarzanian-devil.json` — 11 moves (Dragon Chop, Cross, Spinning Kick, Low Kick, Mars Counter, Clinch, Optimization Drive, Hurricanrana, Shining Wizard, Rush Combo, Jungle Bomb finisher). Existing assignment, NOT invented here: tekken_base yoshimitsu, Urban Reign donor ur-char041 / pmot041.ppk, proxy:true.
- Bank: `game/js/fighter.js` bf-tarzanian-devil -> yoshimitsu (note: Phantom is Yoshimitsu primary per owner lock — duplicate-bank question for owner).
- Opening Fight Scene: in PR #2141 registry universal stance-idle 83/83 incl. bf-tarzanian-devil; bespoke intro owed (81/83), no line/action invented.

## BANNON (Bannon-game)
- `assets/models/TARZANIAN_DEVIL_dec.glb` 3,960,100 B; `_dec_rig28.glb` 742,696 B; `_skinned.glb` 776,940 B; `assets/characters/tarzanian_devil/tarzanian_devil_attire01_2k26rig.glb` 10,013,648 B; guest-star canon `src/data/guest_stars/tarzanian_devil_guest.json` (realName Tarzan Duran, Agents of Chaos).

## Brutal Fist
- `Brutal-Fist/public/models/TARZANIAN_DEVIL_{dec,dec_rig28,skinned}.glb` + select/concept/likeness portraits. WH canon_note: model TARZANIAN_DEVIL_skinned.glb, Brutal Fist pull-in 2026-11-08.

## Owner questions (not invented)
1. Moveset: keep Yoshimitsu bank + UR ur-char041 donor (11 moves), or assign a different/full base?
2. Bespoke Opening Fight Scene intro action/line for him?
3. Colors: roster notes neutral placeholders, picks owed.

— Muse Cape
