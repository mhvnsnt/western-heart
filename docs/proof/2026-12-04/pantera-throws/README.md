# Pantera King T7 throws — 1+3, 2+4, Giant Swing (2026-12-04)

Live build (https://western-heart.pages.dev) with branch overrides `game/js/fighter.js`, `game/js/t7-throw-clips.js`,
`game/assets/movesets/pantera.json`; real keys; Pantera vs Demonio (passive). Harness: `tools/promo-capture/pantera-throws.mjs`.
HUD off. Frames are 30 fps virtual frames after the connect (T7 frame = 2x).

| input | attacker clips | receiver clip | damage (T7) | correct break | wrong break |
|---|---|---|---|---|---|
| 1+3 | common_709 (ThrmvLB2_00) -> rotsm_574 (Kg_FLnage00_n) | rotsm_575 (_y) | 35 (35) | 1: escaped, Esc 576 (escaper) / 577 (attacker), 0 dmg | 1+2: not broken, 35 |
| 2+4 | rotsm_534 -> rotsm_578 (Kg_FRnage00_n) | rotsm_579 (_y) | 35 (35) | 1 and 2: escaped, Esc 582 / 583, 0 dmg (r4 + r5) | 1+2: not broken, 35 |
| f,n,b,d/b,d,f+1 (Giant Swing) | rotsm_546 (Thrmv_B0_00) -> rotsm_598 (Kg_gsw_00n) | rotsm_599 (Kg_gsw_00y) | 45+20 = 65 (65) | 1: escaped, Esc 600 / 601, 0 dmg | 2: not broken, 45+20 |

King's motbin accepts BOTH 1 and 2 (req 131/132, frames 1-15) as the break for 1+3 and 2+4 (same Esc pair); Giant Swing only 1.
Break pressed 3 virtual frames after connect (inside the window).

- `r4/` — angled camera (yaw 0.9): land + break runs, `*.throws.json` (verdicts, clip sets, hits), logs.
- `r5/` — closer-to-side camera (yaw 0.25) stills; `r5/2+4.throws.json` = 2+4 with breaks 1 AND 2 (both escape: Esc 582/583, 0 dmg) and wrong 1+2 (not broken, 35) — verdict all pass.
- `contact-sheet.png` — land +12/+30 and break stills for all three.

Known look limits: bodies overlap / clip during the grapple from these angles (pair positions come from the clips'
own root tracks at King scale); escape start offset is blended over 0.2 s.

## Parity (no regression)
`parity/REPORT.md`: **78/78 PASS** (60 neutral + 18 stance) on the live build with this branch's overrides
(`run-parity.sh <out> 3 <checkout>`, 3 shards, real keys, Pantera vs passive Zen). Rows: `parity/rows-*.jsonl`.
