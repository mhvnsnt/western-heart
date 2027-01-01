# Western Heart — movesets held-data batch (2026-12-25)

Base main `736e24a`. Moveset files only. Law: community-extracted first,
no generic fallback, no handtool, UNMAPPED explicit, merge green-only.
Perfected still **0/83** — no every-input in-engine owner-verdicted proof.

## Wired this batch (exact-name / exact-input joins, held data only)

| Fighter/bank | Before | After | Method |
|---|---|---|---|
| Okashii Gyōza (Feng Wei) `okashii-gyoza.json` | 161 rows (overlay claimed 166), 103 resolved / 58 UNRESOLVED, 57 named | **166 rows, 105 resolved / 61 UNMAPPED-explicit, 161+ named** | +104 names exact-input from `t7-feng-wei.json`; +5 missing duplicate-notation rows (`f+3+4__2`, `f+3__2`, `WS+3__2`, `u+2__2`, `SS+2__2`) exact from Feng bank, 2 wired / 3 UNMAPPED |
| Feng Wei source bank `t7-feng-wei.json` | 166 rows, 60 wired / 106 unresolved | **166 rows, 113 wired / 53 UNMAPPED-explicit** | +53 exact-input joins from Gyōza overlay; each graph move verified in held `game/assets/anim/t7/fen/graph.json` (2,293 moves), `anim_ref == t7:fen:rotsm_<clip>` |
| Index `index.json` | Gyōza 161 moves, no inputs/bytes | Gyōza 166 moves / 161 inputs, bytes updated | recount |

## Every-input registry + gate

`game/data/moveset-every-input-registry-20261225.json` +
`game/tests/moveset-every-input.test.mjs` (headless validator):
canon-lock fighters (Rin Kunimitsu, Zui Steve sole, Demonio Jin sole,
Phantom Yoshimitsu, Kai Noctis, Tou Geese, Star Christie, King Tyrant
Eddy, Retsu Gigas, Skull Bryan sole, Scimitar Shaheen, Gyōza Feng,
Yukihyō Armor King, Pantera King, Burger Bob+forms) with rows/inputs,
anim_ref prefixes, UNMAPPED-explicit lists. Gate bans generic fallback;
`t8:` anim_refs are frame-only (T8 clip bytes 0) and never count wired.

## Not duplicated (already in open PRs, merge green-only in order)

Kai Noctis #2057 (source 55/106 wired, **51 unresolved**), Tou Geese
#2059 (31/106, **75 unresolved**), Star Christie slots 12/20 #2061
(row rebuild owed: 374 Christie rows held, 28/218 mapped), no-generic
#2035, UR bf-* #2042/#2060 (529/944), Null8 #2053/#2055, Pantera
11 fixed / 8 UNMAPPED #2172/#2173. Kai/Tou unresolved were NOT
guess-wired: damage+first_active discrimination calibrated poorly on
already-wired rows (Noctis dmg-eq 30/55, Geese 16/31).

## Exact blockers (bytes/installs)

- Tekken 8: frame 43/43 held; meshes/clips/rigs **0 bytes held**.
- Null-8: clip bytes **0** — owned readable PC installs owed
  (SF6/KOF XV/Storm/VF5).
- Burger Demon Kusaregedo onto Burger body: `samsho:` clip bytes
  **0 in repo tree** (24 Demon / 12+12 form rows frame-only); cannot wire.
- Star/Kai/Tou/Gyōza remaining rows need graph-walk discrimination
  proof or installs, not substitutes.

Proof: `node game/tests/moveset-every-input.test.mjs` PASS
(feng=113/166, gyoza=105/166, kai-unresolved=51, tou-unresolved=75).

— Muse Cape
