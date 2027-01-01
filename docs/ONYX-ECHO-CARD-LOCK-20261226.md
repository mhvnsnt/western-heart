# Onyx + Echo select cards — owner-approved keep / locked (2026-12-26)

Owner verdict: keep both cards exactly like that and approve them. Onyx's
**head tilt** and Echo's **stretched mouth** work with how they look; do not
straighten, recapture, replace, or "fix" either trait. Change only on explicit
owner instruction.

| Card | Portrait | Bytes | SHA-256 |
|---|---|---:|---|
| Onyx (`bf-onyx`) | `game/assets/portraits/bf-onyx.png` | 127078 | `e8925fbe4b500a3456d575ed68dbe4f8ad86de0f1bede66ce78cd68930fb5124` |
| Echo (`bf-echo`) | `game/assets/portraits/bf-echo.png` | 133783 | `b27cc0e939b67b641675eb85e0577a2b3d951db4c779b5879bd9a9468db43bb2` |

Proof copies are byte-identical to the main portraits (no resample):
`docs/proof/onyx-echo-card-lock/bf-onyx-approved.png`,
`docs/proof/onyx-echo-card-lock/bf-echo-approved.png`.

Denominator: owner-named broken 43; Dio fixed/approved awaiting merge in
PR #2187; Onyx + Echo approved-keep here; **40 remain** after Dio lands.
Gate `game/tests/onyx-echo-card-lock.test.mjs` FAILS on any byte change to
either portrait or if either returns to the remaining list.

— Muse Cape
