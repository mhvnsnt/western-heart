# Lane B — 4 owner-approved picks wired (2026-12-27)

Owner V approved 2026-12-27 (PR #2224 picks): **Aaron Ruben = Craig Marduk,
Maime = Lidia Sobieska, Tyneshia = Michelle Chang, Kobra = Bruce Irvin.**
Wired following the Onyx = Eliza pattern (PR #2210): held banks only, move
rows exact, clip locators resolved by exact join or explicit **UNMAPPED**
(no generic fallback), own stance wired where the held bank carries it,
shared stub retired as primary and kept as `signature_moves` provenance,
roster/index updated. Perfected movesets stay **0/83**.

## Denominators (rows / clip-wired / UNMAPPED / stance)

| Fighter | Base | Rows | Clip-wired | UNMAPPED | Stance |
|---|---|---:|---:|---:|---|
| Aaron Ruben | Craig Marduk (T7, mar) | 210 | 54 | 156 | own T7 kamae `mar/stance.json` 80f `vtkb_kamae`, wired in `T7_STANCES` over bound bank (match key `king`) |
| Maime | Lidia Sobieska (T7, nsd) | 157 | 61 | 96 | own T7 kamae `nsd/stance.json` 100f `ndto_kamae`, wired in `T7_STANCES` over bound bank (match key `jin`) |
| Tyneshia | Michelle Chang (TTT2, mic) | 102 | 0 | 102 | own TTT2 kamae `anim/t3/michelle/t3_neutral.json` 60f `ygjz_kamae00`, own bank bound (`FIGHTER_BANK bf-tyneshia -> michelle`) |
| Kobra | Bruce Irvin (TTT2, bru) | 98 | 0 | 98 | **UNMAPPED explicit** — own kamae `amba_kamae_500` (join `Ba_sKAM00_` i=1396 / `Ba_KAM` i=2138, bank1 idx149) is not baked in the held bank (no `t3_neutral.json`, not in `rows.pack.json`); own bank bound (`bf-kobra -> bruce`), no shared/generic stance substituted |

## Wired

- `bf-aaron-ruben.json`: all **210** held T7 Marduk overlay rows
  (`t7/t7-marduk-lp-rp-lk-rk.json`) verbatim (name/input/damage/startup/
  hit-level/on-block/on-hit where held; 84 rows name-null in source, kept
  notation-named, never invented). **54/210** exact-input join to held
  `mar` alt-bank graph clips (`anim_ref t7:mar:<clip>:shard<n>`); **156**
  explicit UNMAPPED (`no-exact-input-clip-join-in-held-alt-bank`).
  Alt bank `mar`: `jotei` template-host-claim -> **`bf-aaron-ruben`
  primary** (96 graph moves / 64 clips, throws table held).
  Old king-label + UR `ur-char002` 11-move stub retired, kept signature.
- `bf-maime.json`: all **157** held T7 Lidia rows verbatim (names
  name-null in source for all 157, notation-named). **61/157** exact-input
  join to held `nsd` alt-bank clips; **96** explicit UNMAPPED.
  Alt bank `nsd`: standalone-template -> **`bf-maime` primary**
  (111 graph moves / 77 clips). Rage rows registered as specials.
  Old jin-label + UR `ur-char020` stub retired, kept signature.
- `bf-tyneshia.json`: all **102** held TTT2 Michelle MVLT move rows
  verbatim (name/input/condition; 7 sample combos counted separately,
  not move rows). Per-row MVLT locator `ttt2:mic:row:<n>` retained;
  clip **UNMAPPED** on all 102 — no exact MVLT->motbin clip join on main
  (held bank: `rows.pack.json` 359 rows, `hit_frames.json` 361 rows).
  Frame/damage table not held for Michelle: defaults named, not faked.
  Bank registered in `T3_BANKS` + `SOURCE_TO_BANK`; own stance/walks/
  light/heavy play from her own bank. Old jin + UR `ur-char057` stub kept
  signature only.
- `bf-kobra.json`: all **98** held TTT2 Bruce MVLT move rows verbatim
  (7 sample combos + 1 separator excluded from move rows). Locator
  `ttt2:bru:row:<n>` retained; clip UNMAPPED on all 98, same reason
  (held bank pack 328 rows / hit 336 rows). Own bank bound; stance
  UNMAPPED as above. Old bryan + UR `ur-char043` stub kept signature only.
- Duplicate-input rows (Marduk 3 inputs x2, Michelle 8, Bruce 3) are all
  preserved: first keeps the plain input key, later rows key
  `<input>~<code>row<n>` with exact `input` + condition retained.
- Roster bases + moveset index updated for all four (rows/inputs/bytes,
  `anim_bank`, `t7_code` where T7).

## Honest limits / owed

- Perfected **0/83**: UNMAPPED rows above need clip joins/bakes,
  every-input in-engine proof + owner eye verdict owed per fighter.
- Kobra stance bake owed (`amba_kamae_500` -> `bruce/t3_neutral.json`);
  until then he has no stance clip rather than a borrowed one.
- Tyneshia/Kobra frame+damage tables not held; MVLT->motbin join owed.
- Aaron/Maime locomotion/generic slots still ride the bound bank until
  own-slot generic banks (`t7_mar`/`t7_nsd`) are baked — explicitly exempted as owed in
  `test/t7-generic-banks.test.mjs` (lane C pattern), not silently skipped; stance and moves are their own.
- Software/data proof only, not in-engine capture.

Proof: `docs/proof/lane-b-4picks/lane-b-4picks-sheet.png`
Registry: `game/data/lane-b-4picks-20261227.json`
Gate: `game/tests/lane-b-4picks.test.mjs`
PASS `aaron rows=210 wired=54 unmapped=156 stance=mar-80f maime rows=157 wired=61 unmapped=96 stance=nsd-100f tyneshia rows=102 wired=0 unmapped=102 stance=michelle-60f kobra rows=98 wired=0 unmapped=98 stance=UNMAPPED`

— Muse Cape
