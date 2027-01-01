> **SUPERSEDED for Star (2026-12-14).** **Owner correction, 2026-12-14 (supersedes the 2026-10-20 bases.json line "Xisyous moveset gos to Star"):** "Okay, exactly. That means Zayu is supposed to go to Sakura. That's how it's supposed to be. That means when I said it, I was just confused. And then Christy goes to Star. So that's the correction." Xiaoyu's moves belong to SAKU RA only; Star is Christie Monteiro, and her Tekken rows are the capoeira kit Christie shares with Eddy (Christie is in no T3/T7/T8 data). Proof and file list: docs/proof/2026-12-14/star-christie/MANIFEST.md.

# Tekken 7 moves for 20 more fighters (2026-12-14)

Each of the 20 fighters below now plays its own Tekken 7 base's real move clips, cut from
the base character's decoded T7 graph (`game/assets/anim/t7/<code>/graph.json` +
`graph-clips/`), wired with

    python3 tools/moveset-merge/t7_fighter_wire.py --fighter <id> --code <code> --graph --slot-free

| Fighter | T7 base | moves wired | clips | rows added | slotted |
|---|---|---|---|---|---|
| rin | Jin (jin) | 73 | 52 | 31 | 29 |
| zui | Steve (ste) | 62 | 30 | 33 | 32 |
| tou | Paul (pau) | 75 | 49 | 36 | 34 |
| kai | Eddy (edd) | 265 | 75 | 206 | 203 |
| kingtyrant | Eddy (edd) | 264 | 75 | 205 | 202 |
| samura1 | Jack-7 (jac) | 109 | 67 | 54 | 54 |
| star (identity Christie; owner 2026-10-20: "Xiaoyu's moveset goes to Star") | Xiaoyu (xia) | 59 | 45 | 16 | 15 |
| kinpo | Asuka (ask) | 117 | 68 | 59 | 51 |
| waterfall | Kunimitsu (mut) | 86 | 61 | 30 | 29 |
| awapop | Nina (nin) | 143 | 72 | 64 | 62 |
| scimitar | Shaheen (arb) | 58 | 39 | 24 | 19 |
| cyborgx | Alisa (asa) | 96 | 72 | 34 | 29 |
| michiko | Lidia (ltn) | 95 | 54 | 50 | 47 |
| torch | Anna (ann) | 134 | 77 | 52 | 51 |
| bruno | Miguel (mig) | 82 | 60 | 27 | 25 |
| slice | Dragunov (dra) | 78 | 63 | 20 | 19 |
| mariposa-monarch | Zafina (zaf) | 69 | 56 | 19 | 19 |
| rave | Lei (lei) | 80 | 55 | 39 | 39 |
| buffalo-bill | Law (law) | 99 | 72 | 28 | 26 |
| silvertongue | Lili (lil) | 73 | 57 | 18 | 17 |

Burger (Bob) is not wired: Bob has no decoded T7 graph in the repo.

## Stance kept

`T7_STANCES` entries for these fighters carry `restOnly: true` (t3anims.js
`applyT7Stance`): the T7 rest pose is captured so the moves retarget, but the
fighter keeps the stance it already had. Owner decisions kept Zui's and
Cyborg X's stances; the others were never switched, and switching them is
the owner's call.

## Proof (clay renders through the game's own path, tools/anim/clay_render.mjs)

Each sheet is one row per clip, front and side view, every 4th frame.

- `sheet_kai.png`: stance, 1,2, 2 (Eddy)
- `sheet_cyborgx.png`: stance, 1, 1,1 (Alisa)
- `sheet_zui.png`: stance, (1),1, u/f+3+4 (Steve)
- `sheet_zaf.png`: stance, 2, (1),4, d+3 (Zafina)

Looked at: stances unchanged, moves play their own T7 motion, no stretching.
Mariposa-Monarch's d+3 and two (1),4 clips measure their lowest bone below the
floor (-0.33 m / -0.16 m); in the render d+3 is a floor-level crouch sweep and
(1),4 a handstand, with no sinking seen. Her model's head and hips bones are
not measurable by the probe (reads Infinity), so those two bones are unchecked.
