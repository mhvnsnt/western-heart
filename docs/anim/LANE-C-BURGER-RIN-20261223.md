# Lane C — Burger all-Bob + Yokai/Kusaregedo forms + Rin Kunimitsu (2026-12-23)

Stacked on PR #2035 (`no-generic-fallback-20261223`: own banks, Burger t7_bob 20/20 generic
slots + Bob stance, pack 115/481; Rin Jin pack removed, Kunimitsu pack owed).
Proof sheet: `docs/proof/lane-c-burger-rin-20261223.png` (static audit, not in-engine capture).
Test: `game/tests/lane-c-burger-rin.test.mjs` (8/8 pass at landing).

## Denominators (rows / pack-wired exact-key / runtime-reachable by input+string+motion)

| kit | before | after | clips |
|---|---|---|---|
| burger | 481 / 115 / 250 | 485 / 140 / 283 | 112 |
| burger-speed-demon | 454 / 81* / 225* | 484 / 133 / 282 | 109 |
| burger-the-mouth | 454 / 81* / 226* | 485 / 134 / 285 | 110 |
| burger-demon | 466 / 81* / 233* | 495 / 132 / 288 | 108 |
| rin | 741 Jin rows / 0 / 0 | 248 Kunimitsu / 93 / 94 | 62 |

*forms before = shared base pack only, no own pack. Row growth = wire-added source/string
rows from the held graph commands (exact motbin damage + first-active), never invented.

By class after (reachable/rows): burger strike 120/161, string 138/231, special 23/79,
signature 2/8, throw 0/6 (grapples below). Rin strike 83/139, string 0/35 full-string rows
(step rows wired; dup-string runtime rule), special 9/64, signature 1/4, throw 1/6.

## What wired
- Resolver scope v4 `--contexts` (`tools/anim/t7_move_resolve.py`): FC/WS rows walk the crouch
  stance (`<code>_cKAM00_`) cancels, BAL walks the forward-roll stance (`_Froll00`, Bob ball
  stance; angle variants LP/LP2 share frame data, first cancel row wins), SS walks sidestep
  states. Same proof as v1-v3: input path + exact damage/first-active. Burger context
  21/25 mapped (WS.4, WS.2,1, FC.d/f+2,4,1+2 step, SS.1+2 no-match, honest).
  BT/KAT/SET stay unmapped: stance is a requirement flag, mirror candidates share frame data.
- Burger + each form wired with `t7_fighter_wire.py --graph --slot-free` (forms `--code bob`,
  own pack files `moves.burger-<form>.pack.json`; wire tool no longer overwrites the sole
  fighter's pack for form fighters). Runtime: `T7_MOVES` entries keyed by form moveset id,
  `fighter.js` looks up `_movesetId` first, `char.id` fallback; both packs preloaded at bind.
- Rin rebuilt (`tools/moveset-merge/rin_kunimitsu_rebuild.py`): `rin.json` from held
  `t7-kunimitsu.json` source (185 frame rows) + 4 WH signatures; Jin/T3/T8-Jin rows removed
  (741 -> 189, +59 wire-added = 248). `t7_codes.json`: knm wh=[rin], jin wh=[demonio] only.
  Pack `knm/moves.pack.json` 93 wired / 62 clips; `T7_MOVES.rin` = t7_kunimitsu/knm;
  moveset index + legacy MOVESET_MAP off Jin. Supersedes PR #2019 rin-split overlay approach
  for Rin (overlay selectable=false; this is the real moveset+pack).
- Stances: Burger/forms Bob stance + t7_bob generic 20/20 (PR #2035); Rin Kunimitsu stance
  (knm/) + t7_kunimitsu generic bank (PR #2035). Katon/SET stance attacks are rows in the
  kit; their clips are in the owed column below.

## Honest owed (not wired, counted)
- Yokai other-source = SamSho Kusaregedo rows: speed 12, mouth 12, demon 24
  (`samsho:kusaregedo/*` refs). NO held Kusaregedo clips in repo — ref-only, no donor clips
  substituted. Slotted today: speed 3/12, mouth 0/12, demon 7/24.
- Grapples: bob throws/pairs held 5 inputs / 28 clips, knm 8 inputs / 37 clips, wired in
  `wire.json`; runtime throw-pair system is still pantera-only (`T7_THROW_FIGHTERS`,
  gated on `T7_GRAPHS`) — registering Burger/Rin there needs charId + in-engine proof.
- Burger T8-only rows (50 base / 161 per form refs), UNMAPPED 25, WH signatures 8:
  no T7 clip exists to wire; they keep current clips.
- Rin KAT/SET/BT/SS-context rows and full-string rows: see by-class above.
- In-engine capture/proof for all five kits: owed (static audit only here).

Deletions in this change: none (files). rin.json content: Jin-era rows removed by design
(owner lock), replaced by Kunimitsu kit above.

— Muse Cape (lane C)
