# Western Heart — characters done checklist — 2026-12-30

— Muse Cape

## Direct answer

**Fully done: 0/84 fighters.** Nobody yet has every stage proven: dynamic-clean model, distinct primary moveset with every row clip-wired and no UNMAPPED, in-engine every-input proof, and final owner eye/device verdict.

That does **not** mean nothing moved. The checklist looked stuck because the final number is all-or-nothing and the living board itself was stale.

## Checklist that must increase as pieces land

| Stage | Now | Proof / source |
|---|---:|---|
| Fighters in denominator | **84** | 85 selectable including Madelyn test rig, excluded |
| Actual default models measured | **84/84** | Dec 28 re-gate on actual main models, #2246 |
| Dynamic-clean stance/walk/light | **20/84** | #2246; was 19/84, Okashii passed first gate |
| Dynamic failed / fix owed | **64/84** | ankle twist 38, crush/stretch 29, toes-back 9, handcuff 5, knee-back 4, shin twist 2 |
| Primary moveset owner-locked/assigned | **77/84** | 12 distinct-base picks merged; Onyx=Eliza owner-locked but PR #2210 open/conflicting |
| Primary not locked | **7/84** | Cody, Echo, Hall Nighter, Jager, Stan Combs, Static, Wreck Patterson |
| Distinct-base 12 rows clip-wired | **1,012/1,794** | #2239 + #2243; was stale-board 913/1,794 |
| Distinct-base 12 rows UNMAPPED | **782/1,794** | exact remaining denominator |
| Onyx Eliza rows in open PR | **35/87 anim-wired, 52 UNMAPPED** | PR #2210, not main |
| Every-input in-engine + owner eye/device | **0/84** | final proof stage owed for everyone |
| **Fully done** | **0/84** | all stages above together |

Dynamic-clean 20: retsu, pantera, phantom, skull, sakura, okashii-gyoza, purplerain, nightwolf, negativo, yukihyo, mariposa-monarch, pond, tobi, kronos, deathfang, ryuji-rock, buffalo-bill, chordz, gashadokuro, aotsuki.

## Why the checklist was not increasing

1. **All-or-nothing final bar:** partial wins cannot move fully-done 0/84 until the last stage lands, so the stages above must be reported every time.
2. **Stale living board:** `docs/BOARD-100-2026-12-27.md` and `game/data/board/board-100.json` still said clean 19/84 and rows 913 wired / 881 UNMAPPED after Dec 28 merges proved **20/84** and **1,012 wired / 782 UNMAPPED**. This lane updates both.
3. **Open PRs do not count as main:** model-stack fixes in #2238/#2242/#2244, Onyx attires/Eliza in #2206/#2210, and rig-six in #2187 may be real work, but they do not move main counts until merged green and re-gated.
4. **Approvals were not fed back:** owner approvals/staged acceptance must enter the movement log immediately, labelled approval vs gate-clean vs lock. Dorowani Dec 29 is staged acceptance — “a lot cleaner… improvements going forward” — not perfect/locked.
5. **No automatic merge update:** movement log depended on an agent remembering. Rule from here: every merged character PR updates this checklist/board in the same lane or the next lane before quoting a number.

## Movement that should have been on the board

- #2246: clean **19/84 → 20/84**.
- #2239: distinct-base rows **913/881 → 961 wired / 833 UNMAPPED**.
- #2243: distinct-base rows **961/833 → 1,012 wired / 782 UNMAPPED**.
- #2249: cage weapon-select UI merged; in-engine cage video owed.
- #2252: Dorowani weights cleaned merged; owner staged acceptance, improvements tracked.
- #2250: fight systems complete **0/21**, proof visible 7 / partial 3 / none 11, owner eye/device 0/21.

Per-fighter stage registry: `game/data/characters-done-checklist-20261230.json`. Gate: `game/tests/characters-done-checklist-20261230.test.mjs`.

— Muse Cape
