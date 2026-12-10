# Pantera: King T7 chain throws, Arm Breaker chain (2026-12-04)

Harness: `tools/promo-capture/pantera-chain-throws.mjs` (live keys, Pantera vs Demonio, passive AI, HUD off,
branch files served over the live build with `WH_OVERRIDE_ROOT` / `WH_OVERRIDE_FILES`). Link presses are 8 T7
frames apart (closer presses join one chord in `input.js`, as they would for a player). Damage is read from the
opponent's HP each frame. Expected values: `docs/handoffs/PANTERA-CHAIN-THROWS-2026-12-04.md` (King T7 motbin,
cross-checked against geppopotamus King T7 frame data Ver.5.01).

| case | inputs | path (thrower motions) | damage per event | total | expected | result |
|---|---|---|---|---|---|---|
| Arm Breaker (starter) | CD (f,n,d,d/f) + 1+4 | Kg_com01_n | 20 | 20 | 20 | PASS |
| Triple Arm Breaker | starter, then 1+2, 1+2 | com01 > com02 | 20, 12, 18 (30 = 40% at f33 + remainder at f100) | 50 | 50 | PASS |
| Head Jammer > Struggle Combination | starter, 1+2, 4, 2+4, then 4, 3, 4, 3+4, 1+2 | com01 > com03 > com04 | 20, 20, 25 | 65 | 65 | PASS |
| Chicken Wing Face Lock > Dragon Sleeper Finish | starter, 2, 1, 1+2+3, then 2, 1, 3, 1+2+4, 1+2+4 | com01 > com05 > com06 | 20, 20, 30 | 70 | 70 | PASS |
| Chicken Wing Face Lock > Rolling Death Cradle | starter, 2, 1, 1+2+3, then 1+3, 3+4, 2+4, 1+2, 1+2+3 | com01 > com05 > com07 > com08 (end link) | 20, 20, then RDC: 26 in partials on com07 (0.78, 0.78, 1.82 x3, 2.86 x5, 4.68) + 44 on com08 (3.96 x10, 4.4) | 110 | 110 (RDC 26 + 44 = 70) | PASS |
| Wrong input | starter, then 1+2, 2 | com01 only | 20 | 20 | 20 (no link) | PASS |
| Late input | starter, then 1+2, 1+2 at parent f70 (window f1-67) | com01 only | 20 | 20 | 20 (no link) | PASS |
| Triple Arm Breaker, opponent breaks with 1 | starter, 1+2, 1+2; opponent 1 at link f1 | com01 > com02 > escape pair | 20 | 20 | escaped, link deals 0 | PASS |
| Triple Arm Breaker, opponent presses 2 (wrong) | same; opponent 2 | com01 > com02 | 20, 12, 18 | 50 | not escaped, 50 | PASS |

Files:
- `chains.json`: every case with inputs, expected values, the path reached, the HP drops, the verdict and the run it came from.
- HUD-off stills, one per reached link (`<case>-<n>-<motion>.png`) and the escape (`triple-arm-breaker-escape-1-escape.png`).
- `contact-sheet.png`: all stills with the per-case totals.

Notes:
- The coloured squares in some stills are the arena's confetti close to the camera, not HUD.
- Runs: starter re-run with the 8-frame press spacing (run6); Triple Arm Breaker and the two break cases
  (single 1+2 chords, unaffected by the spacing fix) come from the first runs on the same game files.
- Honest Hold stays on 1+4 / P+K; the starter is the crouch-dash slot `f,n,d,D/F+1+4` only. No T3 King data on
  Pantera, no arena, lighting, model or bone changes.
