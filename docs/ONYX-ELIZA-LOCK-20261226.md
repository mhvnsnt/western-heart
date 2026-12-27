# Onyx — Eliza owner-locked and wired (2026-12-26)

Owner V locked **Eliza** for Onyx on 2026-12-26. Skull stays sole Bryan;
the Marduk proposal (PR #2211) is superseded.

## Wired

- `game/assets/movesets/bf-onyx.json`: primary base **Eliza**, all
  **87** held Tekken 7 Eliza rows (`t7-eliza.json`) as Onyx's moveset —
  name/input/damage/startup/hit-level/on-block/on-hit verbatim where held.
  - **35/87** rows carry a resolved `anim_ref` clip locator.
  - **52/87** rows are explicit **UNMAPPED** (`clip_status:"UNMAPPED"` +
    reason: walk-no-terminal 35 / walk-multi-terminal 12 / walk-dies 5).
    No generic fallback, no invented clips.
  - 24 string inputs registered; rage rows registered as specials with
    drain reskin note (blood/sleep -> Onyx dark-clown identity).
  - The old Urban Reign Power Brawler 11-move stub is retired as primary
    and kept as `signature_moves` provenance. Bryan label removed.
- Moveset index: `bf-onyx` tekken_base Eliza, 87 moves/inputs, anim_bank elz.
- Roster: Onyx base Eliza.
- Stance: Eliza's own T7 kamae `assets/anim/t7/elz/stance.json` (80f loop)
  wired in `T7_STANCES['bf-onyx']`, swapping over the bound locomotion
  bank (bound-bank match key only, same pattern as Thor/Ganryu).
- Alt bank: `elz` host `t7-elz` standalone-template -> **`bf-onyx` primary**
  (55 graph moves wired in `alt-bank.json`, throws table held).
- Attires: one moveset/stance applies to **all attires** — 1 SPIKED,
  2 CORSET, 3 STRAIGHTJACKET (main attires, PR #2206 stacked) and
  4 STREET (unused, arms-down, pending owner verdict). Same 58-joint rig
  family; no per-attire moveset fork.

## Honest limits / owed

- Perfected movesets stay **0/83**: 52 UNMAPPED rows need clip resolution,
  every-input in-engine proof + owner eye verdict per attire owed.
- Locomotion/generic slots still ride the bound bank until Eliza own-slot
  generic states are baked; stance and moves are Eliza's own.
- Attire GLBs 1-3 land via PR #2206 (stacked on body-fix), not this PR;
  this PR wires moves/stance/bank that apply to them once merged.
- Software/data proof only, not in-engine capture.

Proof: `docs/proof/onyx-eliza-lock/onyx-eliza-lock-sheet.png`
Gate: `game/tests/onyx-eliza-lock.test.mjs`
PASS `base=eliza rows=87 wired=35 unmapped=52 attires=all`

— Muse Cape
