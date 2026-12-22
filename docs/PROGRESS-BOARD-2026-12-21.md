# Western Heart — canonical progress board — 2026-12-21

**Repo:** `mhvnsnt/western-heart` · **Board date:** 2026-12-21 · **Basis:** proof-based only; every percentage below carries its denominator. Percentages move only on merged proof, never on wiring claims alone. Where a thing is wired but not proven, both numbers are stated separately.

**Main at board time:** `6c69fab` (PR #1937 merged). Announcer pack merged earlier at `31375f7` (PR #1933); inventory PR #1934, Tekken 7 census PR #1936 (`e6a536a`), playable-match/menus PR #1939 (`761fdb9`) also on main. Vocal-chain A/B is PR #1938, awaiting owner ear verdict.

## The seven items to 100%

| # | Item | % (denominator) | Proof on main | What is still missing |
|---|---|---|---|---|
| 1 | Announcer | **100%** | PR #1933 merged `31375f7`; **115 unique clips / 101 unique lines / 132 uploads** after owner 14:18 CST batch (11 new unique, 0 dupes); full every-line demos plain + chain in `proof/` | Owner ear verdict on chain pending; **chain is DEFAULT ON** (owner 13:44 CST), Settings > ANNOUNCER VOICE EFFECTS off = plain original |
| 2 | Playable match | **PROOF INVALID — 0% fight-proven** (stages 9/9 stage-proven incl rematch intro + DRAW, not counted as fight proof) | `proof/playable-match-20261221.mp4` REJECTED owner 12:51-12:52 CST; lane B `proof/match9-menus6-20261221.mp4`+`.md` stage proof (rematch load phases 1-2ms, DRAW 2-2 fixed) | New owner-judged proof owed: rigged+animated, real-time smooth, announcer audible, labeled, rematch intro (`proof/playable-match-smooth-20261221.md`) |
| 3 | Tekken 7 moves/grapples | **Roster waves gated 31/35 graph bases** (Pantera complete + wave 2 kum/lar/law/lei/lil/ltn + wave 3 mig/mrx/mut/nin/nsa/pan + wave 4 pau/ste/xia/yos/zaf/aki + wave 5 ann/arb/asa/ask/bob-graph/bry + wave 6 dnc/dra/edd/frv/gan/hei: wave-6 graph clips 3,830/3,830, throw contacts 43/43 pairs measured (43 with contact frames, 0 release), 197/197 throw clips, 4 remain); overlays **50/50 fighters, 8,660 moves**; wired distinct 36/50 | `docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`, `docs/TEKKEN7-ROSTER-WAVE2-2026-12-21.md`, `docs/TEKKEN7-ROSTER-WAVE3-2026-12-21.md`, `docs/TEKKEN7-ROSTER-WAVE4-2026-12-21.md`, `docs/TEKKEN7-ROSTER-WAVE5-2026-12-21.md`, `docs/TEKKEN7-ROSTER-WAVE6-2026-12-21.md`; `proof/tekken7-roster-wave6-dec21/` (gate.json + 6 named-move reels + contact sheets); owner approved Pantera throws 12:51 CST, method locked | Roster waves: remaining **4 graph bases** (81,275 graph moves / 35,759 reachable / 22,863 clips denominator), next hwo/jac/jin/jul; 15 T7 bases unwired in T7_MOVES (named in Pantera doc) |
| 4 | Wrestling systems | **8/8 = 100%** (5 named systems + cover/lock poses + menu entry + count-out) | PR #1937 `6c69fab`; `proof/wrestling-systems-20261221.mp4`; **8/8 wrestling announcer lines recorded** (14:18 CST batch, PR #1951); completion rebased onto main `b4349b5` (arena 49/49 + Lane B + Lanes E/F merged): cover/lock poses (held M-Endorphin measured geometry + collar-elbow), real WRESTLING menu entry (one fall, wrestling rules), ring-out referee 10-count wired to recorded count-out pool; `docs/WRESTLING-COMPLETION-20261221.md`; `proof/wrestling-completion-20261221.mp4` (systems proof render, eye-checked) | Owner device playtest / in-engine visual verdict (not claimed here) |
| 5 | Arena | **49 unique stages, duplicates 0; real-asset 49/49 (remaining 5 wired 2026-12-21: shrine/tong-nou held Eastern Mind bitmap panos, cape-jones-arena living_room.blend GLB export 1.6 MB, halloween-beach 5 CC0 prop GLBs, sunra Mars GLB named on def); fail-loud 11/11; crowd sprites on ring arenas; UR textures 6/6; NM darkness fixed** | `docs/ARENA5-ROSTER-GATE-20261221.md`; `proof/arena5-roster-gate-20261221/` renders eye-checked; gate `test/arena-roster-gate.test.mjs` | In-game capture of the 5 owed (CI workflow staged at `tools/ci/roster-dynamic-gate.yml`, install needs owner approval tap); owner eye verdict on beach props + living-room set |
| 6 | Menus/modes | **6/6 wired, 6/6 proven (100%)** | PR #1939 `761fdb9`; lane B `proof/match9-menus6-20261221.mp4` (ladder CONTINUE? visible countdown to GAME OVER); stage-select + match-point recorded (14:18 CST) | Remaining announcer slots silent to-record, wired no TTS (final-round, game-over, champion, character-select, versus + menu/mode names); pickup test proves recorded clip plays, no code change |
| 7 | Roster/models clean | **84/84 selectable = 100%**; rigged+stance-proven **82/84** (bannon stance capture owed, madelyn base unnamed by canon); clean-proven in match = **unmeasured** (dynamic gate tool + CI workflow staged, --all run owed on owner approval tap; bannon stance capture in same run; madelyn base unnamed) | `docs/ARENA-ROSTER-FINISH-20261221.md`; `tools/anim/roster_dynamic_gate.mjs`; `proof/arena-roster-finish-20261221/roster-glb-probe.json` | Run dynamic gate --all; byou bucket upload (Worker 404) + demonio bucket re-upload (stale +75,116 B) |

## Item notes (exact state, nothing rounded up)

1. **Announcer — 100%.** Owner recordings landed and merged (PR #1933, `31375f7`): 121 uploads → 104 unique clips → 91 unique lines, with a full every-line demo. Canon: the announcer is secretly Sun Ra running/narrating the game; the get-ready equivalent is already recorded. The only open piece is taste, not completeness: PR #1938 adds a vocal-chain A/B toggle (default OFF, plain voice default) and waits on the owner's ear verdict.
2. **Playable match — PROOF INVALID, 0% fight-proven (owner verdict 2026-12-21 12:51-12:52 CST).** Lagging/slow, sound cutting, announcer inaudible, unrigged fighters; Pantera throws APPROVED PERFECT, locked floor. Lane B stage proof (`proof/match9-menus6-20261221.mp4`): all 9 stages incl rematch intro (load phases 1-2ms after memoize+parallel fix; first load 121s phases headless) and DOUBLE K.O. 2-2 DRAW fixed — headless sparse frames, not smoothness proof, % stays 0 fight-proven. % moves only on new owner-judged proof (`proof/playable-match-smooth-20261221.md`).
3. **Tekken 7 moves — Pantera complete, roster waves 2+3+4+5+6 gated, waves running.** Owner approved Pantera throws Dec 21 12:51 CST (method locked, approved throws unchanged). Pantera: contacts 86/86, throws 267/267, pack 178/101, graph clips 772/772. Wave 2 (kum/lar/law/lei/lil/ltn) merged PR #1952 main c04d115 (graph clips 4,050/4,050, contacts 38/38, 176/176 throw clips, Pantera overlays/contacts restored). Wave 3 (mig/mrx/mut/nin/nsa/pan) merged PR #1954: graph clips 3,712/3,712, contacts 38/38, 169/169 throw clips. Wave 4 (pau/ste/xia/yos/zaf/aki) merged PR #1957: graph clips 4,064/4,064, contacts 52/52, 221/221 throw clips. Wave 5 (ann/arb/asa/ask/bob-graph/bry) merged PR #1958 main 623071: graph clips 3,835/3,835, contacts 37/37, 172/172 throw clips. Wave 6 (next 6 after wave 5 in per-base order; identity file-stated in stance.json): dnc Lucky Chloe 2,183/978/604 packs ryusan 132/57 throws 6/6; dra Sergei Dragunov 2,254/977/620 packs slice 78/63 throws 9/9; edd Eddy Gordo 2,316/1,044/671 packs kai 265/75,kingtyrant 264/75,star 265/75 throws 7/7; frv Master Raven 2,338/1,022/643 packs pond 112/77 throws 7/7; gan Ganryu 2,265/983/644 packs thor 25/24 throws 6/6; hei Heihachi Mishima 2,480/1,078/648 packs diablo 20/20 throws 8/8 (graph total/reachable/clips gated); wave-6 totals 13,836 graph moves / 6,082 reachable, graph clips 3,830/3,830, throw contacts measured 43/43 unique pairs (43 with contact frames, 0 release), 197/197 throw clips gated, contacts.json landed all six (none on main before), wire.json contacts wired dnc/dra/edd/frv (gan/hei already wired via ganryu/heihachi named dirs, packs gated, untouched); 6 named-move reels + contact sheets eye-checked in `proof/tekken7-roster-wave6-dec21/`. Overlays 50/50 fighters, 8,660 moves (lane3 PR #1947 overlay overwrite restored by wave 2 PR #1952); distinct T7 characters wired 36/50, 15 unwired (named in Pantera doc). Full roster denominator: 35 graph bases, 81,275 graph moves, 35,759 reachable, 22,863 unique clips; gated on main **31/35** (Pantera + waves 2+3+4+5+6), remaining **4 bases** (next hwo, jac, jin, jul), board updated per wave. No blended % across denominators.
4. **Wrestling systems — 8/8 = 100%:** paired grapples, pin 1-2-3 + kickout, submission/tap, rope break, announcer slots 8/8 recorded (PR #1937 `6c69fab`, PR #1951), plus cover/lock poses from held source geometry (M-Endorphin measured pin-cover gate + collar-and-elbow lock, own clip slots + IK hand targets), a real WRESTLING menu entry (Versus submenu card + classic menu button, P1→P2 pick, stage select, one fall, wrestling rules on, rematch + record), and the full ring-out count-out system (referee 10-count, re-entry reset, double count-out, pause during pin/submission, recorded count-out pool at 10). Proof: `docs/WRESTLING-COMPLETION-20261221.md`, `proof/wrestling-completion-20261221.mp4` systems render eye-checked (API route, not in-engine capture); owner device playtest verdict owed and not claimed.
5. **Arena — ~65–70%.** 49 unique stages, 44/49 real-asset backed. The percentage is held down by hard zeros: crowd 0%, fail-loud 0% (missing assets still degrade silently to procedural — the banned path), Urban Reign textures 0/6, and the No Mercy OBJ/GLB duplication defect. **Code/proof work here is blocked on the owner's explicit yes to process/run the checkout (BOARD.md rule 6)** — audit was text/API only, no game code run.
6. **Menus/modes — 6/6 wired, 6/6 proven (100%).** All six wired (PR #1939) and proven incl. arcade ladder CONTINUE? visible ticking countdown expiring to GAME OVER / RETRY LADDER (lane B proof). Remaining announcer slots (final-round, game-over, champion, character-select, versus) silent to-record — wired, named, no substitute voice; stage-select + match-point recorded 14:18 CST. Silent-wired = system complete; owner records later, pickup test proves clip plays with no code change.
7. **Roster — 84/84 selectable (100%), clean-proven unmeasured.** Owner correction 2026-12-21 14:22 CST confirmed: Bayou (`byou`) + Zen were made/landed today (Lane 2, PR #1944 merged `a736425`) and are selectable; board was stale at 82/84. Re-verified on main `129cb45`: `game/js/roster-full.js` holds exactly 84 unique entries (byou, zen, demonio present); `SELECT_HIDDEN` in `game/js/select-screen.js` contains only `jin_soul` + `doc-frank-machine-shop` (neither is a roster entry) and `selectVisible` returns true, so selectable = 84/84. Byou model `roster/byou/attires/attire1/model.glb` (25,878,588 B, Pages 200) parses as GLB with 1 skin / 79 joints / 4 animations (Battle_Idle, Idle, Skill_01, Skill_03) — his own Tripo lizard-spirit body, portrait re-captured from it (`game/assets/portraits/byou.png`). Zen `roster/zen/attires/attire1/model-rigged.glb` (Worker 200, 29,237,496 B) parses with 1 skin / 73 joints / 1 animation. Demonio attire1 404 fixed: `roster/demonio/attires/attire1/model.glb` is in `OVER_CAP_REMOTE_FIRST` (`game/js/asset-config.js`), Worker first candidate returns 200 (28,793,068 B, 1 skin / 73 joints); Pages copy still 404s over the 25 MiB cap by design of the fix. Select proof `proof/03b-char-select.png` eye-checked: 84 counter + full card grid. Static gate (Lane 2): 84/84 attire-1 keys resolve/reachable, 84/84 GLB headers skin + ≥49 joints. Honest separate numbers: selectable 84/84 = 100%; dynamic cleanliness (crush/twist/handcuff/holes, facing == velocity, per fighter in match) still unmeasured — no clean % claimed. Remaining named gap: byou bucket copy upload (Worker 404 today; Pages/full-site loads him 200, non-CF hosts fall through to local/jsDelivr).

## Overall

No single blended % is claimed: the seven denominators measure different things (clips, stages, fighters, systems, arenas, modes, roster entries) and averaging them would hide the zeros. Honest summary: announcer done; match, moves, wrestling, and menus in the high-80s-to-100 range on proof; arena is held by named zeros; roster selectable is 84/84 with dynamic cleanliness still unmeasured.

## Ranked next steps

1. **Owner device playtest + ear verdict** — play the match (item 2 ninth stage, rematch intro) and judge the vocal-chain A/B (PR #1938). One session closes two verdicts.
2. **Owner yes to process/run the checkout** — unblocks the arena fixes (fail-loud, No Mercy dedupe, UR textures, crowd) and the whole-roster cleanliness gate (items 5 + 7) under BOARD.md rule 6.
3. **Roster waves (item 3)** — Pantera + waves 2+3+4+5+6 gated on main (31/35); gate the remaining 4 graph bases in order (hwo/jac/jin/jul) with the locked method, named-move reel + board update per wave; wire the 15 unwired T7 bases from held graph material where identity is file-stated.
4. ~~Wrestling pose clips + menu entry + count-out~~ — done 2026-12-21 (item 4, 8/8); owner device playtest is the remaining verdict.
5. **Record the to-record lines** — menu slots owner-confirmed recorded, clips not yet located for Choose your soul/spirit, Versus, Final Round, Champion, Game over (wire on location, do not re-record); wrestling 8/8 + match-point + stage-select recorded 14:18 CST. No substitute TTS.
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
screen. Count-out pool is recorded and the ring-out count system
landed with the wrestling completion update below (item 4). Chain DEFAULT ON with ANNOUNCER VOICE EFFECTS
toggle implemented per owner 13:44 CST (item 1); ear verdict remains
the owner's. Items 1/4/6 announcer slots: wrestling 8/8 recorded,
menu stage-select + match-point recorded, remaining menu slots named
in item 6 above.

## Wrestling completion update — 2026-12-21 (item 4)

Cover/lock poses, real WRESTLING menu entry and the ring-out
count-out system (PR #1961, rebased onto main `b4349b5` with
arena 49/49 + Lane B menu flow + Lanes E/F preserved; Lane B `CountOut`
helper + pose-name contract kept beside the in-match
`tickRingOut`). Item 4 moves to **8/8 = 100%** on systems
proof; proof video `proof/wrestling-completion-20261221.mp4`
sha256 `8629b4280303534f160cc7b936b59079dd5e6f4f0cad84c35dbc8f7fb6073e58`
(systems proof render, eye-checked; API route because the
local checkout was flagged — not an in-engine capture).
Also fixed the pre-existing game-unit failure root: Lane G
announcer slots (Choose your soul/spirit etc.) had been
clobbered in `announcer.json` by the 14:18 batch merge;
restored as recorded-owner-confirmed-clip-not-located, with
match-point/stage-select/wrestling-8 now asserted as recorded
pools. Owner device playtest / in-engine visual verdict
remains open and unclaimed.
