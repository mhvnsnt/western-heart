# Lane C — owner-approved picks wired (2026-12-27)

Owner V approved 2026-12-27 (PR #2224 picks): **Cipher = Leo Kliesen,
Stick-Up = Forest Law, Viper = Kazumi Mishima, Triple XXX = Claudio
Serafino.** Wired following the Onyx = Eliza pattern (PR #2210). Held
banks only; no generic fallback; UNMAPPED explicit.

| Fighter | Base (held bank) | Rows | Clip-wired | UNMAPPED | Own stance | Alt bank |
|---|---|---|---|---|---|---|
| Cipher | Leo Kliesen (`t7-leo.json`) | 167 | 79 | 88 (no-terminal 50 / multi 20 / dies 18) | `leo/stance.json` 175f | leo 107 primary |
| Stick-Up | Forest Law (`t3-forestlaw.json`, divmot20) | 102 | 102 | 0 | `forestlaw_on_law/t3_stance.json` 35f@30 | — (own T3 bank) |
| Viper | Kazumi Mishima (`t7-kazumi.json`) | 101 | 55 | 46 (29 / 14 / 3) | `kzm/stance.json` 118f | kzm 83 primary |
| Triple XXX | Claudio Serafino (`t7-claudio.json`) | 98 | 44 | 54 (23 / 22 / 9) | `ita/stance.json` 107f | ita 86 primary |

## Wired

- Each `bf-*.json` primary moveset = the base's held rows exact
  (name/input/damage/startup/hit-level/on-block/on-hit verbatim where
  held; named defaults where the overlay lacks them). Resolved rows
  carry `anim_ref` clip locators; the rest are explicit
  `clip_status:"UNMAPPED"` with the walk reason. No invented clips.
- Strings + rage specials registered (Cipher 70/2, Viper 33/2,
  Triple XXX 30/2, Stick-Up 13/0).
- Shared stub retired as primary, kept as `signature_moves`
  provenance (11 each). Old shared labels removed: Cipher/Stick-Up
  off xiaoyu, Viper off bryan (Skull sole Bryan), Triple XXX off
  yoshimitsu.
- Own stance wired: T7 kamae in `T7_STANCES` for Cipher/Viper/Triple
  XXX (bound-bank match key only, Onyx pattern); Stick-Up binds
  Forest Law's own `forestlaw` bank in `FIGHTER_BANK` (stance + row
  clips play from his own bank).
- Alt banks re-hosted primary: leo → bf-cipher, kzm → bf-viper
  (Kazumi alternate on Megami retired; Megami's Jun primary
  unchanged), ita → bf-triple-xxx — loader, `alt-bank.json` wire,
  registry and gate test updated together.
- Roster bases + moveset index updated.

## Honest limits / owed

- Perfected movesets stay **0/83**: 188 UNMAPPED T7 rows need clip
  resolution; every-input in-engine proof + owner eye verdict owed
  per fighter before bake.
- T7 three: locomotion/generic slots still ride the bound bank until
  own-slot generic states are baked; stance and moves are their own.
- Software/data proof only, not in-engine capture.

Proof: `docs/proof/lane-c-20261227/lane-c-sheet.png`
Registry: `game/data/lane-c-approved-picks-20261227.json`
Gate: `game/tests/lane-c-approved-picks.test.mjs`

— Muse Cape
