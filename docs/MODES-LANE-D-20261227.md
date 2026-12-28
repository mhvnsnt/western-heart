# Lane D — modes/gameplay wiring + gate (2026-12-27) [skip netlify]

## Denominators (honest, unchanged where owed)
- Modes: **12/12** registered + routed: arcade, versus, wrestling,
  story, training, survival, timeattack, treasure, team, qombat,
  surge, trader (`MODE_LIST`, main.js `mode-*` router).
- Opening universal: **83/83** stance-idle basis; bespoke DONE
  **2/83** (Rin, Zui), next batch REGISTERED 13, bespoke owed
  after batch **68/83**. Timing/camera LOCK: 14.0s beats,
  166f/12fps proof = 13.833s — no silent change, owner only.
- Rin story: **25 fight slots / 22 cutscene slots / built 1/22**.
  Voice owed on every line, **never TTS**. Bespoke registry +
  cutscene runtime remain in the opening stack (PR #2176, base
  `opening-fight-scene-20261224`, not main) — not duplicated here.

## Real wiring gaps found on main and fixed
1. Versus-setup MATCH TYPE was dead: menu wrote `matchType`
   (`pin`/`submission`/`wrestling`) and nothing consumed it;
   `getMatchType('pin')` also missed canonical `pinfall` and fell
   back to Tekken. Now `_beginVersus` spreads `matchTypeOpts()`,
   alias `pin -> pinfall`, cage forces `nm-cage` + skip stage.
2. Finish layer was menu-only: `game.js` never passed
   pin/submission/countOut into `WrestlingMatch`, and
   `tickRingOut` ignored `countOutEnabled`. Pin-only now refuses
   submissions, submission-only refuses pins, cage/falls-anywhere
   never count out. Default versus stays pure Tekken.
3. `rematch()` silently no-oped for survival, timeattack, team,
   qombat, surge, trader (6/12 modes). All 12 (+ fightlab) now
   dispatch to their current-bout restart; timeattack clock re-arms.
4. Team Battle CPU winner healed to full: `cHp` was computed but
   never carried. `opts.hpCarryP2` wired modes -> game.js.
5. Opening lock was stack-only data: every mode fight now carries
   `opts.opening` (universal basis + locked timing/camera +
   denominators, skippable, voice owed/never TTS, no bespoke
   claim) via one seam in `ModeController`; a richer plan from
   the opening stack, if attached first, is preserved.
6. `clearState()` leaked team draft/elim, foe caches and the
   continue tick interval across modes. Cleared.

## Proof
`node --test game/tests/modes-lane-d.test.mjs` — 7/7 pass against
the real modules (mode list, match-type opts, versus opts +
opening, rematch x12, team HP carry, wrestling gates, lock
arithmetic + denominators). Not in-engine play proof; renderer
consumption of `opts.opening` and owner verdicts remain owed.

## Blockers / owed
- PR #2176 opening/story stack reconcile to main (green-only).
- Bespoke intros 68/83 after registered batch; in-engine acting.
- Rin cutscenes 21/22 unbuilt; owner lines + real voice, no TTS.
- In-engine capture of each mode + opening (owner eye).

— Muse Cape
