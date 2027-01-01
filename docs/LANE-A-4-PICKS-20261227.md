# Lane A — four owner-approved picks wired (2026-12-27)

Owner V approved 2026-12-27: **Edwin Kennedy = Kazuya, Titan = Jinpachi,
Brutus = Fahkumram, Hollow = Unknown** (from the best-fit 12 held proposal,
PR #2224; the other 8 picks stay proposal, not wired here). Pattern:
Onyx = Eliza (PR #2210). Branch `lane-a-4-picks-20261227` off main
`ccf6e95`, not stacked on the #2224 proposal. Held banks only, rows exact,
clip locators resolved or explicit UNMAPPED, no generic fallback. Each
fighter's shared 11-move stub is retired as primary and kept as
`signature_moves` provenance. Roster + moveset index updated. Perfected
stays **0/83** — software/data proof only, in-engine every-input proof +
owner eye verdict owed per fighter.

## Denominators (rows / clip-wired / UNMAPPED / stance)

| Fighter | Base | Rows | Wired | UNMAPPED | Inputs mapped | Stance |
|---|---|---|---|---|---|---|
| Edwin Kennedy | Kazuya Mishima | 125 | 55 | 70 | 125/125 | own T7 kamae `kaz/stance.json` 88f, wired |
| Titan | Jinpachi Mishima | 322 | 304 | 18 | 0/322 | own TTT2 `jinpachi/t3_neutral.json` 97f, wired |
| Brutus | Fahkumram | 137 | 0 | 137 | 137/137 | **UNMAPPED** — not held |
| Hollow | Unknown | 175 | 159 | 16 | 0/175 | own TTT2 `unknown/t3_neutral.json` 97f, wired |

## Per fighter

- **Edwin = Kazuya**: all 125 held `t7-kazuya.json` rows exact
  (name/input/damage/startup/hit-level/on-block/on-hit verbatim where
  held); 55 carry a resolved `anim_ref` clip locator, 70 explicit
  UNMAPPED (walk-no-terminal 33 / walk-multi-terminal 26 / walk-dies 11).
  Kazuya's own T7 kamae (88f) wired in `T7_STANCES['bf-edwin-kennedy']`
  over the bound heihachi locomotion bank. Alt bank `kaz` host moves
  diablo (alternate) → `bf-edwin-kennedy` (primary, 103 graph moves);
  Diablo keeps Heihachi primary. Heihachi proxy label removed.
- **Titan = Jinpachi**: held TTT2 bank exact — 304 `rows.pack.json` clip
  rows resolved (`t3:jinpachi:row:<i>` locators + hit_frames + join
  names), 18 withheld rows explicit UNMAPPED with their pack reasons.
  Own bank bound primary (`T3_BANKS.jinpachi` + `FIGHTER_BANK`), own
  stance `t3_neutral.json` (J8_sKAM00_, 97f). King shared proxy retired.
  **Honest limit:** no Jinpachi input/name/damage move table is held in
  repo, so inputs are explicit UNMAPPED (0/322) — clip rows are exact,
  inputs were not invented.
- **Brutus = Fahkumram**: all 137 held T7 frame rows exact from
  `t7-fahkumram-lp-rp-lk-rk.json` (input/damage/speed/on-block/on-hit
  verbatim; source carries no move names, none invented). **Honest
  limit:** no Fahkumram clip bank or stance is held in repo (source
  `anim_status: UNMAPPED`), so all 137 clips + stance are explicit
  UNMAPPED, no generic substitute; bound locomotion bank stays king
  until Fahkumram clips land. King proxy label removed.
- **Hollow = Unknown**: held TTT2 bank exact — 159 clip rows resolved,
  16 withheld explicit UNMAPPED with pack reasons. Own bank bound
  primary, own stance `t3_neutral.json` (Uj_sKAM00_, 97f). Yoshimitsu
  shared proxy retired. Same honest limit as Titan: input table not
  held, inputs explicit UNMAPPED (0/175).

## Owed

Every-input in-engine proof + owner eye verdict per fighter; Edwin 70
UNMAPPED clip resolutions; Brutus Fahkumram clip bank + stance + name
join; Titan/Hollow input + damage tables; own-slot locomotion for
Edwin/Brutus when baked.

Registry: `game/data/lane-a-4-picks-20261227.json`
Gate: `game/tests/lane-a-4-picks-20261227.test.mjs`
PASS `edwin=125/55/70 titan=322/304/18 brutus=137/0/137 hollow=175/159/16`
Proof: `docs/proof/lane-a-4-picks/lane-a-4-picks-sheet.png`

— Muse Cape
