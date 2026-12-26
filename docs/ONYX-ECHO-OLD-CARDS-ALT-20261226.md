# Onyx + Echo old cards saved exact as alternates (2026-12-26)

Owner: keep/approve the Onyx head-tilt and Echo stretched-mouth cards, fix
their bodies with heads/positioning kept, and "save their old cards just in
case the new ones drift too much."

| Card | Alternate (exact old card) | Bytes | SHA-256 |
|---|---|---:|---|
| Onyx (`bf-onyx`) | `game/assets/portraits/bf-onyx-alt-old.png` | 127078 | `e8925fbe4b500a3456d575ed68dbe4f8ad86de0f1bede66ce78cd68930fb5124` |
| Echo (`bf-echo`) | `game/assets/portraits/bf-echo-alt-old.png` | 133783 | `b27cc0e939b67b641675eb85e0577a2b3d951db4c779b5879bd9a9468db43bb2` |

Both alternates are byte-identical copies of the current approved main
portraits — no resample, recolor, crop, head straighten, or mouth fix.
Wired as `alternates` in `game/js/select-cards.js` (`getCardConfig` returns
them); defaults unchanged in this lane. Proof copies in
`docs/proof/onyx-echo-old-cards-alt/`. Registry
`game/data/onyx-echo-old-cards-alt-20261226.json`; gate
`game/tests/onyx-echo-old-cards-alt.test.mjs` FAILS on any alternate byte
change or unwiring. If a body-fixed new card drifts too much, the alternate
is the restore point.

— Muse Cape
