# Western Heart — lane A held-partial 7 routes batch (2026-12-26)

— Muse Cape

Base main `050c880b`. Context: PR #2189 (18-route denominator, open),
#2188 (T8 universal, open), #2170 (community pipeline, merged).
Law: generic fallback banned, UNMAPPED explicit, no hand-tool
substitutes, exact joins only, merge green-only.

## Coded-id map (full source names live in docs only)

`game/data/held-batch-20261226.json` and its test use coded ids only
(canon-names gate, PR #2191); this doc is the sole name key:

- `src-a` = Tekken 7 / Tekken Tag Tournament 2 / Tekken 3 exact joins
- `src-b` = Dead or Alive 6 number->move map (held named moves:
  Bass/Tina/Ayane/Kasumi/Jann Lee)
- `src-c` = Urban Reign 461 name-proof (PCSX2 capture/name table owed)
- `src-d` = AKI batch retarget registry
- `src-e` = Def Jam .orl/.ord decode (WAZA decoder owed)
- `src-f` = Fire Pro / King of Colosseum II CPU logic/priority
- `src-g` = Samurai Shodown Kusaregedo timing onto Burger

## Honest result: audit + registry landed; 0 newly proven

Verified on main today: registry 18 fighters, T7 refs 5,012, T3 refs
2,726, T3 bank 4,648 moves, UNMAPPED 391 + UNRESOLVED 58 + none 844
(unmapped lists 1,293); DOA bank 146 named moves only; Burger-form
SamSho timing refs 48 (24/12/12), 3D clip bytes 0; Def Jam
`.orl/.ord` files on main **0** — decode attempt stops there, bytes
must land first. Urban Reign 461, AKI 5,762, Fire Pro/KOC2 and DOA6
12,816 claimed banks are **not countable on main** — marked
UNVERIFIED/UNMAPPED in the registry, not invented, not generic-filled.

Machine registry: `game/data/held-batch-20261226.json`
Gate: `game/tests/held-batch-20261226.test.mjs`
Perfected stays 0/83; proven in-engine 0/7 routes this batch.
Unlock per route is in the registry `blocker` field: land the held
bytes/tables in-repo, then the #2170 pipeline batch-joins/retargets.

— Muse Cape
