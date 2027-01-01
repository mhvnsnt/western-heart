# Every-input proof — Dec 30 (SOFTWARE DRAFT, not in-engine)

Honest counts: clean 20/84 · assigned 77/84 (board) · every-input registry covers 18 fighters ·
clean AND in registry: 6 · **in-engine proof-pass 0/84 · perfected 0/84 · owner eye/device OWED 84/84.**

Closest fighters (clean + assigned, ranked by unmapped inputs):
| fighter | rows | inputs | clip-backed | T8 frame-only (not wired) | unmapped |
|---|---|---|---|---|---|
| retsu | 739 | 490 | 517 | 222 | 0 |
| yukihyo | 585 | 480 | 384 | 176 | 25 |
| pantera | 901 | 723 | 767 | 104 | 30 |
| okashii-gyoza | 166 | 161 | 105 | 0 | 61 |
| skull | 688 | 468 | 541 | 54 | 93 |
| phantom | 1019 | 780 | 721 | 185 | 113 |

Named check: Okashii is clean; Dorowani/Charger/Diablo/Dio/Onyx failed the Dec 28 dynamic gate,
Slice/Cipher are missing stance/walkFwd/light clips — none of those can proof-pass yet.
Locks untouched: Slice/Dio/Cipher/Deathfang eye/Charger/Diablo/Rin/Onyx.

## Blocker (exact)
Headed run was started (sparse fetch of main for game/) and stopped by an execution-risk
check on that fetch result; the checkout was not run. So no in-engine frames are claimed here.
Sheets in `sheets/` are software drafts from registry/gate data only, labelled as such.

## Run it (one command per fighter, headed, real keys, moving frames + mp4)
`harness.mjs` drives the real game in headed Chromium (Xvfb + WebGL), sends every notation
as real key events (A/D/W/S + 1/2/3/4), captures frames while each move plays, and passes a
row only if frames move and differ from idle. Owner-eye verdict stays separate/OWED.

    xvfb-run node harness.mjs --fighter retsu --inputs retsu-inputs.json --out out/retsu

— Muse Cape
