# Pantera = King T7 Reverse Arm Slam chain — proof (harness 2026-12-04, stills + side-by-side 2026-12-09)

Branch `feat/t7-chain-ras-20261204`. d/f+1+3 -> Kg_hadoh02B lunge, state-cancel at f20 into Thrmv_B2_04 (T7 32F,
geppopotamus King T7: Reverse Arm Slam 22), then the chain from Kg_Wgyak_n as exported into `throws/pairs.json` 'chains'.

## Harness: 14/14 PASS (`results.json`, cases `cases.json`)
Live keys on the live build with this branch served over it (`tools/promo-capture/pantera-chain-throws.mjs`), Pantera vs Demonio.

| case | path | damage | T7 (geppo) |
|---|---|---|---|
| ras-starter | RAS | 22 | 22 |
| ras-backdrop | RAS > Backdrop | 37 | 22+15 |
| ras-german-powerbomb-giantswing | RAS > Backdrop > German > Power Bomb > Giant Swing | 99 | 22+15+15+22+25 |
| ras-german-powerbomb-musclebuster | ... > Power Bomb > Muscle Buster | 104 | 22+15+15+22+30 |
| ras-cannonball-manhattan-victory-giantswing | RAS > Backdrop > Cannonball > Manhattan > Victory Bomb > Giant Swing | 110 | 22+15+15+15+18+25 |
| ras-cannonball-manhattan-victory-musclebuster | ... > Victory Bomb > Muscle Buster | 115 | 22+15+15+15+18+30 |
| ras-cannonball-powerbomb-giantswing | RAS > Backdrop > Cannonball > Power Bomb > Giant Swing | 99 | 22+15+15+22+25 |
| ras-cannonball-powerbomb-musclebuster | ... > Power Bomb > Muscle Buster | 104 | 22+15+15+22+30 |
| ras-wrong-input | wrong link input stays on RAS | 22 | 22 |
| ras-late-input | late link input (f70) stays on RAS | 22 | 22 |
| ras-escape-1 | break 1 escapes | 0 | escape |
| ras-wrong-break-2 | wrong break keeps the throw | 22 | 22 |
| ras-backdrop-escape-1 | Backdrop broken with 1 | 22 | escape after RAS |
| ras-backdrop-wrong-break-2 | wrong break on Backdrop | 37 | 22+15 |

(ras-wrong-input first failed in run2 because the harness dropped the starter key under box load; it passed on the solo
retry in run3 — the table above is the latest run of each case.)

## HUD-off stills + T7-vs-WH side-by-side (2026-12-09)
`tools/promo-capture/pantera-chain-pose-probe.mjs` (every virtual frame: both skeletons + HUD-off side camera) +
`tools/promo-capture/throw-pose/make_chain_video.py` (LEFT: King T7 FK of the clip frames each fighter is playing,
solid orange thrower / blue receiver, WH joints dashed; RIGHT: the live WH frame).
- `stills-ras-german-powerbomb-giantswing.jpg` (9 stills, one per link start, damage so far in the caption)
- `stills-ras-cannonball-manhattan-victory-musclebuster.jpg` (13 stills)
- `pantera-ras-german-powerbomb-giantswing-t7-vs-wh.mp4` (1280x432, 30 fps, 14.13 s, path total 99)
- `pantera-ras-cannonball-manhattan-victory-musclebuster-t7-vs-wh.mp4` (1280x432, 30 fps, path total 115)

These side-by-sides show the pose on the #1881 pose path (receiver lift + hand IK only): the dashed lines are NOT yet on
the T7 lines. The full-body pose match (feat/t7-throw-fbik-20261209) regenerates them; this PR is the chain wiring.
