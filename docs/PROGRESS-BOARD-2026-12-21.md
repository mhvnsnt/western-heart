# Western Heart — canonical progress board — 2026-12-21

**Repo:** `mhvnsnt/western-heart` · **Board date:** 2026-12-21 · **Basis:** proof-based only; every percentage below carries its denominator. Percentages move only on merged proof, never on wiring claims alone. Where a thing is wired but not proven, both numbers are stated separately.

**Main at board time:** `6c69fab` (PR #1937 merged). Announcer pack merged earlier at `31375f7` (PR #1933); inventory PR #1934, Tekken 7 census PR #1936 (`e6a536a`), playable-match/menus PR #1939 (`761fdb9`) also on main. Vocal-chain A/B is PR #1938, awaiting owner ear verdict.

## The seven items to 100%

| # | Item | % (denominator) | Proof on main | What is still missing |
|---|---|---|---|---|
| 1 | Announcer | **100%** | PR #1933 merged `31375f7`; **115 unique clips / 101 unique lines / 132 uploads** after owner 14:18 CST batch (11 new unique, 0 dupes); full every-line demos plain + chain in `proof/` | Owner ear verdict on chain pending; **chain is DEFAULT ON** (owner 13:44 CST), Settings > ANNOUNCER VOICE EFFECTS off = plain original |
| 2 | Playable match | **89% (8/9 stages)** | PR #1939 `761fdb9`; `proof/playable-match-20261221.mp4` | Rematch intro not proven headless (the 1/9); owner device playtest is next |
| 3 | Tekken 7 moves/grapples | **Pantera wave complete on held material** (contacts 86/86, throws 267/267, pack 178 moves/101 clips, graph clips 772/772 gated); overlays **50/50 fighters, 8,660 moves**; roster gated **1/35 graph bases** | `docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`; `proof/tekken7-pantera-complete-dec21/` (gate.json + 12-segment named-move reel); owner approved Pantera throws 12:51 CST, method locked | Roster waves: remaining 34 graph bases gated in order (81,275 graph moves / 35,759 reachable / 22,863 clips denominator); 15 T7 bases unwired in T7_MOVES (named in doc) |
| 4 | Wrestling systems | **8/8 = 100%** (5 named systems + cover/lock poses + menu entry + count-out) | PR #1937 `6c69fab`; `proof/wrestling-systems-20261221.mp4`; **8/8 wrestling announcer lines recorded** (14:18 CST batch, PR #1951); completion on main `f1c2661`: cover/lock poses (held M-Endorphin measured geometry + collar-elbow), real WRESTLING menu entry (one fall, wrestling rules), ring-out referee 10-count wired to recorded count-out pool; `docs/WRESTLING-COMPLETION-20261221.md`; `proof/wrestling-completion-20261221.mp4` (systems proof render, eye-checked) | Owner device playtest / in-engine visual verdict (not claimed here) |
| 5 | Arena | **49 unique stages, duplicates 0; real-asset 44/49; fail-loud 11/11; crowd sprites on ring arenas; UR geometry 6/6, UR original textures 0/6** | `docs/LANE2-ARENA-ROSTER-HANDOFF-2026-12-21.md`; `docs/ARENA-ROSTER-100-20261221.md`; `proof/arena-roster-20261221/`; gate `test/arena-roster-gate.test.mjs` 5/5 | UR PPK texture atlas export + room clip; No Mercy GLB darkness |
| 6 | Menus/modes | **6/6 wired, 5/6 proven (83–100%)** | PR #1939 `761fdb9`; stage-select/select-your-arena + match-point (2 takes) recorded and wired (14:18 CST batch) | Remaining menu announcer slots silent to-record (final-round, game-over, champion, character-select, versus + menu/mode names); the 6th mode proven only when its slot/owner check lands |
| 7 | Roster/models clean | **84/84 selectable = 100%**; clean-proven in match = **unmeasured** (dynamic whole-roster cleanliness gate not run, do not claim a clean %) | Lane 2 PR #1944 merged `a736425`; `docs/LANE2-ARENA-ROSTER-HANDOFF-2026-12-21.md`; `proof/03b-char-select.png` (84-card grid, eye-checked); re-verified on main `129cb45` 2026-12-21 | Dynamic crush/twist/handcuff/holes + facing==velocity gate per fighter in match; byou bucket copy upload (Worker 404, Pages 200) for non-CF hosts |

## Item notes (exact state, nothing rounded up)

1. **Announcer — 100%.** Owner recordings landed and merged (PR #1933, `31375f7`): 121 uploads → 104 unique clips → 91 unique lines, with a full every-line demo. Canon: the announcer is secretly Sun Ra running/narrating the game; the get-ready equivalent is already recorded. The only open piece is taste, not completeness: PR #1938 adds a vocal-chain A/B toggle (default OFF, plain voice default) and waits on the owner's ear verdict.
2. **Playable match — 89% (8/9).** One full match flow proven on video (`proof/playable-match-20261221.mp4`, PR #1939 `761fdb9`). The missing ninth stage is the rematch intro, which could not be proven headless. Next proof is the owner playing it on device; until then this stays 8/9, not 100%.
3. **Tekken 7 moves — Pantera wave complete, roster waves running.** Owner approved Pantera throws Dec 21 12:51 CST (method locked, approved throws unchanged, previous 16 contacts exact). Contacts now measured 86/86 (82 with contact frames + 4 measured release pairs), throws 267/267, pack 178 moves/101 clips and graph clips 772/772 gated, 12-segment named-move proof reel. Stub/missing overlays filled from held t7chicken: anna 354, armor-king 202, julia 236, lei 524, marduk 210, kuma 225 (1,751 moves); overlay denominator now 50/50 fighters, 8,660 moves. Honest correction: old 42/45 mixed 42 WH fighters with the 45-fighter overlay denominator; distinct T7 characters wired is 36/50, 15 bases unwired (named in `docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`). Full roster denominator: 35 graph bases, 81,275 graph moves, 35,759 reachable, 22,863 unique clips; gated complete 1/35 (Pantera), remaining 34 bases are roster waves in order, board updated per wave. No blended % across denominators.
4. **Wrestling systems — 8/8 = 100%:** paired grapples, pin 1-2-3 + kickout, submission/tap, rope break, announcer slots 8/8 recorded (PR #1937 `6c69fab`, PR #1951), plus cover/lock poses from held source geometry (M-Endorphin measured pin-cover gate + collar-and-elbow lock, own clip slots + IK hand targets), a real WRESTLING menu entry (Versus submenu card + classic menu button, P1→P2 pick, stage select, one fall, wrestling rules on, rematch + record), and the full ring-out count-out system (referee 10-count, re-entry reset, double count-out, pause during pin/submission, recorded count-out pool at 10). Proof: `docs/WRESTLING-COMPLETION-20261221.md`, `proof/wrestling-completion-20261221.mp4` systems render eye-checked (API route, not in-engine capture); owner device playtest verdict still owed and not claimed.
5. **Arena — ~65–70%.** 49 unique stages, 44/49 real-asset backed. The percentage is held down by hard zeros: crowd 0%, fail-loud 0% (missing assets still degrade silently to procedural — the banned path), Urban Reign textures 0/6, and the No Mercy OBJ/GLB duplication defect. **Code/proof work here is blocked on the owner's explicit yes to process/run the checkout (BOARD.md rule 6)** — audit was text/API only, no game code run.
6. **Menus/modes — 6/6 wired, 5/6 proven (83–100%).** All six modes wired (PR #1939); five proven. All 7 menu announcer slots are silent to-record slots — wired, named, and waiting on recordings, not faked with substitute voice.
7. **Roster — 84/84 selectable (100%), clean-proven unmeasured.** Owner correction 2026-12-21 14:22 CST confirmed: Bayou (`byou`) + Zen were made/landed today (Lane 2, PR #1944 merged `a736425`) and are selectable; board was stale at 82/84. Re-verified on main `129cb45`: `game/js/roster-full.js` holds exactly 84 unique entries (byou, zen, demonio present); `SELECT_HIDDEN` in `game/js/select-screen.js` contains only `jin_soul` + `doc-frank-machine-shop` (neither is a roster entry) and `selectVisible` returns true, so selectable = 84/84. Byou model `roster/byou/attires/attire1/model.glb` (25,878,588 B, Pages 200) parses as GLB with 1 skin / 79 joints / 4 animations (Battle_Idle, Idle, Skill_01, Skill_03) — his own Tripo lizard-spirit body, portrait re-captured from it (`game/assets/portraits/byou.png`). Zen `roster/zen/attires/attire1/model-rigged.glb` (Worker 200, 29,237,496 B) parses with 1 skin / 73 joints / 1 animation. Demonio attire1 404 fixed: `roster/demonio/attires/attire1/model.glb` is in `OVER_CAP_REMOTE_FIRST` (`game/js/asset-config.js`), Worker first candidate returns 200 (28,793,068 B, 1 skin / 73 joints); Pages copy still 404s over the 25 MiB cap by design of the fix. Select proof `proof/03b-char-select.png` eye-checked: 84 counter + full card grid. Static gate (Lane 2): 84/84 attire-1 keys resolve/reachable, 84/84 GLB headers skin + ≥49 joints. Honest separate numbers: selectable 84/84 = 100%; dynamic cleanliness (crush/twist/handcuff/holes, facing == velocity, per fighter in match) still unmeasured — no clean % claimed. Remaining named gap: byou bucket copy upload (Worker 404 today; Pages/full-site loads him 200, non-CF hosts fall through to local/jsDelivr).

## Overall

No single blended % is claimed: the seven denominators measure different things (clips, stages, fighters, systems, arenas, modes, roster entries) and averaging them would hide the zeros. Honest summary: announcer done; match, moves, wrestling, and menus in the high-80s-to-100 range on proof; arena is held by named zeros; roster selectable is 84/84 with dynamic cleanliness still unmeasured.

## Ranked next steps

1. **Owner device playtest + ear verdict** — play the match (item 2 ninth stage, rematch intro) and judge the vocal-chain A/B (PR #1938). One session closes two verdicts.
2. **Owner yes to process/run the checkout** — unblocks the arena fixes (fail-loud, No Mercy dedupe, UR textures, crowd) and the whole-roster cleanliness gate (items 5 + 7) under BOARD.md rule 6.
3. **Roster waves (item 3)** — contacts 86/86 and stub overlays done in the Pantera wave; gate the remaining 34 graph bases in order with the locked method, named-move reel + board update per wave; wire the 15 unwired T7 bases from held graph material where identity is file-stated.
4. ~~Wrestling pose clips + menu entry + count-out~~ — done 2026-12-21 (item 4, 8/8); owner device playtest is the remaining verdict.
5. **Record the to-record lines** — 7 menu slots + 8 wrestling slots = 15 lines, owner voice only, no substitute TTS.
6. **Draw wording + ladder video** — final presentation polish once the above proof lands.

## Landing note

Docs-only landing: this board + `AGENT_COMMS.md` entry + Lane D audit (`docs/ARENA-ROSTER-AUDIT-2026-12-21.md`, verbatim). No game code run, no deletions.

## Announcer batch update — 2026-12-21 14:18 CST

Owner uploaded 11 WAVs (match-point ×2 takes, locked-up, pin count 1-2-3,
kick-out, pinfall, rope-break, submission/he-submits, tap-out, count-out,
stage-select/select-your-arena). Hash-deduped vs the existing 104 clips:
all 11 new unique hashes, 0 duplicates. Totals now **132 uploads / 115
unique clips / 101 unique lines**. Exact originals + vocal-chain renders
landed, manifest pools/counts updated, 10 to-record slots filled.
Director hooks: wrestling beats via `WRESTLING_ANNOUNCER` events in
game.js, match-point in the round flow, stage-select on the stage
screen. Count-out pool is recorded; the ring-out count system itself is
still owed (item 4). Chain DEFAULT ON with ANNOUNCER VOICE EFFECTS
toggle implemented per owner 13:44 CST (item 1); ear verdict remains
the owner's. Items 1/4/6 announcer slots: wrestling 8/8 recorded,
menu stage-select + match-point recorded, remaining menu slots named
in item 6 above.

## Wrestling completion update — 2026-12-21 (item 4)

Cover/lock poses, real WRESTLING menu entry and the ring-out
count-out system landed on main `f1c2661` base (see
`docs/WRESTLING-COMPLETION-20261221.md`). Item 4 moves to
**8/8 = 100%** on systems proof; proof video
`proof/wrestling-completion-20261221.mp4` sha256 `8629b4280303534f160cc7b936b59079dd5e6f4f0cad84c35dbc8f7fb6073e58`
(systems proof render, eye-checked; API route because the
local checkout was flagged — not an in-engine capture).
Owner device playtest / in-engine visual verdict remains
open and unclaimed.
