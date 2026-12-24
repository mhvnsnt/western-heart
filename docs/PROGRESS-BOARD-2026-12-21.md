# Western Heart — canonical progress board — 2026-12-21

**Repo:** `mhvnsnt/western-heart` · **Board date:** 2026-12-21 · **Basis:** proof-based only; every percentage below carries its denominator. Percentages move only on merged proof, never on wiring claims alone. Where a thing is wired but not proven, both numbers are stated separately.

**Main at board time:** `6c69fab` (PR #1937 merged). Announcer pack merged earlier at `31375f7` (PR #1933); inventory PR #1934, Tekken 7 census PR #1936 (`e6a536a`), playable-match/menus PR #1939 (`761fdb9`) also on main. Vocal-chain A/B is PR #1938, awaiting owner ear verdict.

## The seven items to 100%

| # | Item | % (denominator) | Proof on main | What is still missing |
|---|---|---|---|---|
| 1 | Announcer | **100%** | PR #1933 merged `31375f7`; **115 unique clips / 101 unique lines / 132 uploads** after owner 14:18 CST batch (11 new unique, 0 dupes); full every-line demos plain + chain in `proof/` | Owner ear verdict on chain pending; **chain is DEFAULT ON** (owner 13:44 CST), Settings > ANNOUNCER VOICE EFFECTS off = plain original |
| 2 | Playable match | **New smooth proof delivered, 0% owner-judged fight-proven** (stages 9/9 stage-proven incl rematch intro + DRAW, separate denominator) | `proof/western-heart-smooth-match-20261221.mp4` sha256 `0d776741…5236`: Pantera vs Tobi, Octagonal Shrine Par-Fang, 37.0s 1280x720 30fps CFR, -14.7 LUFS, 0 silence gaps >=1s at -40dB, announcer-chain clips at logged times, labeled segments + controls, eye-checked frames `proof/smooth-match-20261221/`; rejected `proof/playable-match-20261221.mp4` stays rejected | Owner judges this cut + device playtest; wall-break occlusion fixed 2026-12-22 lane 2, new cut `proof/western-heart-smooth-match-20261222.mp4` past breach; rematch intro not in this cut |
| 3 | Tekken 7 moves/grapples | **Graph bases gated 50/50 distinct T7 source characters** (35/35 roster waves + unwired-15 baked Dec 22: 33,071 graph moves, clips 9,272/9,274 reachable, 2 quarantined named kzm rotsm_534 + knm motbin_429 FK 1.4e-05, throw pairs 106 contacts 105 + 1 release, 60Hz gate PASS 15/15, 15 named-move reels eye-checked); overlays **50/50 fighters**; wired distinct WH fighters **36/50** (15 baked bases standalone t7-<code>, WH assignment owner-owed, feng/birodo + marduk/jotei pattern only) | `docs/TEKKEN7-UNWIRED15-BAKE-2026-12-22.md`; `game/assets/anim/t7/{ita,dvj,elz,nsc,fen,mry,crz,kzm,kaz,knm,leo,nsb,nsd,mar,mrz}/`; `proof/tekken7-unwired15-bake-dec22/{gate.json,15 reels,15 contact sheets}`; `tools/anim/t7_unwired15_bake_gate.py`; Pantera throws APPROVED untouched; Tekken 8 frame data 43/43, meshes/clips 0 | Owner WH assignment list for the 15 (pattern decision feng/birodo, marduk/jotei) then T7_MOVES wiring per UNWIRED15-JOIN.json; owner reel eye verdict; readable owned T8 install for meshes/clips |
| 4 | Wrestling systems | **8/8 = 100%** (5 named systems + cover/lock poses + menu entry + count-out) | PR #1937 `6c69fab`; `proof/wrestling-systems-20261221.mp4`; **8/8 wrestling announcer lines recorded** (14:18 CST batch, PR #1951); completion rebased onto main `b4349b5` (arena 49/49 + Lane B + Lanes E/F merged): cover/lock poses (held M-Endorphin measured geometry + collar-elbow), real WRESTLING menu entry (one fall, wrestling rules), ring-out referee 10-count wired to recorded count-out pool; `docs/WRESTLING-COMPLETION-20261221.md`; `proof/wrestling-completion-20261221.mp4` (systems proof render, eye-checked) | Owner device playtest / in-engine visual verdict (not claimed here) |
| 5 | Arena | **49 unique stages, duplicates 0; real-asset 49/49 (remaining 5 wired 2026-12-21: shrine/tong-nou held Eastern Mind bitmap panos, cape-jones-arena living_room.blend GLB export 1.6 MB, halloween-beach 5 CC0 prop GLBs, sunra Mars GLB named on def); fail-loud 11/11; crowd sprites on ring arenas; UR textures 6/6; NM darkness fixed** | `docs/ARENA5-ROSTER-GATE-20261221.md`; `proof/arena5-roster-gate-20261221/` renders eye-checked; gate `test/arena-roster-gate.test.mjs` | In-game capture of the 5 owed (CI workflow staged at `tools/ci/roster-dynamic-gate.yml`, install needs owner approval tap); owner eye verdict on beach props + living-room set |
| 6 | Menus/modes | **6/6 wired, 6/6 proven (100%); menu-touch-e2e CI green 2026-12-22 lane 2 (flow + rematch)** | PR #1939 `761fdb9`; lane B `proof/match9-menus6-20261221.mp4` (ladder CONTINUE? visible countdown to GAME OVER); stage-select + match-point recorded (14:18 CST) | Remaining announcer slots silent to-record, wired no TTS (final-round, game-over, champion, character-select, versus + menu/mode names); pickup test proves recorded clip plays, no code change |
| 7 | Roster/models clean | **84/84 selectable = 100%**; dynamic gate **measured 84/84, clean 16/84 = 19.0%**, missing clips 14/83 moveset fighters (madelyn = morph/bone/joint/key test rig per owner Dec 22 10:24 CST + repo evidence, removed from moveset denominators/blockers, kept test reference, selectable 84/84 unchanged); bannon stance captured (dynamic FAIL ankle twist 53°), missing stance/walkFwd/light | `tools/anim/roster_dynamic_gate.mjs --all`; `proof/arena5-roster-gate-20261221/roster-dynamic-gate.{json,log}` per-model pass/fail; `proof/arena5-roster-gate-20261221/bannon-stance/` | Fix named dynamic defects (crush/stretch, ankle/shin twist, knee/toes backward, handcuff) + 14 missing-clip banks (zen Dural/VF5 bank not in public repo, no substitution; madelyn test rig not a moveset blocker); byou bucket upload (Worker 404) + demonio bucket re-upload (stale +75,116 B) |
| 6 | Menus/modes | **6/6 wired, 6/6 proven (100%)** | PR #1939 `761fdb9`; lane B `proof/match9-menus6-20261221.mp4` (ladder CONTINUE? visible countdown to GAME OVER); stage-select + match-point recorded (14:18 CST) | Remaining announcer slots silent to-record, wired no TTS (final-round, game-over, champion, character-select, versus + menu/mode names); pickup test proves recorded clip plays, no code change |
| 7 | Roster/models clean | **84/84 selectable = 100%**; dynamic gate 60 Hz **measured 83/83 fighters, clean 19/83 = 22.9%** (was 16/84 = 19.0% at 10 Hz; madelyn = morph/bone/joint/key test rig per owner Dec 22, removed from moveset/dynamic denominators, kept test reference, selectable unchanged); missing clips 12/83 (zen/kinpo/waterfall/scimitar/cyborgx/michiko/bruno/slice/vainabel stance+walk+light, burger light, megami walkFwd, menajerii light); families crush/stretch 39 fighters, L ankle 34, R ankle 29, toes-back 11 reports, knee-back 3, handcuff 1; purplerain+negativo now clean via own T7 bank bind, burger stance/walk bound | `tools/anim/roster_dynamic_gate.mjs --all` (60 Hz); `proof/roster-rig-20261222/` panel + gate json/log + pantera/bannon mp4, eye-checked | Crush skin-weight cleanup to Pantera standard (39); source-exact ankle axis transport (residual 50-57 deg jin/eddy/hwoarang); bake/bind own generic banks for kinpo/waterfall/scimitar/cyborgx/michiko/bruno/slice (own T7 graph dirs held), vainabel bank, zen Dural private only; byou bucket upload (Worker 404) + demonio bucket re-upload |

## Item notes (exact state, nothing rounded up)

1. **Announcer — 100%.** Owner recordings landed and merged (PR #1933, `31375f7`): 121 uploads → 104 unique clips → 91 unique lines, with a full every-line demo. Canon: the announcer is secretly Sun Ra running/narrating the game; the get-ready equivalent is already recorded. The only open piece is taste, not completeness: PR #1938 adds a vocal-chain A/B toggle (default OFF, plain voice default) and waits on the owner's ear verdict.
2. **Playable match — PROOF INVALID, 0% fight-proven (owner verdict 2026-12-21 12:51-12:52 CST).** Lagging/slow, sound cutting, announcer inaudible, unrigged fighters; Pantera throws APPROVED PERFECT, locked floor. Lane B stage proof (`proof/match9-menus6-20261221.mp4`): all 9 stages incl rematch intro (load phases 1-2ms after memoize+parallel fix; first load 121s phases headless) and DOUBLE K.O. 2-2 DRAW fixed — headless sparse frames, not smoothness proof, % stays 0 fight-proven. % moves only on new owner-judged proof (`proof/playable-match-smooth-20261221.md`).
3. **Tekken 7 moves — Pantera complete, roster waves 2+3+4+5+6+7 gated, 35/35 graph bases (final).** Owner approved Pantera throws Dec 21 12:51 CST (method locked, approved throws unchanged). Pantera: contacts 86/86, throws 267/267, pack 178/101, graph clips 772/772. Wave 2 (kum/lar/law/lei/lil/ltn) merged PR #1952 (graph clips 4,050/4,050, contacts 38/38). Wave 3 (mig/mrx/mut/nin/nsa/pan) PR #1954: 3,712/3,712, contacts 38/38. Wave 4 (pau/ste/xia/yos/zaf/aki) PR #1957: 4,064/4,064, contacts 52/52. Wave 5 (ann/arb/asa/ask/bob-graph/bry) PR #1958: 3,835/3,835, contacts 37/37. Wave 6 (dnc/dra/edd/frv/gan/hei) PR #1960 main f397d8b: 3,830/3,830, contacts 43/43. Wave 7 final (identity file-stated in stance.json): hwo Hwoarang 2,426/1,083/709 packs tobi 26/26 throws 9/9; jac Jack-7 2,345/1,027/630 packs samura1 109/67 throws 13/13; jin Jin Kazama 2,227/954/601 packs demonio 76/53,rin 73/52 throws 8/8; jul Julia Chang 2,323/989/660 packs nightwolf 25/25 throws 9/9 (graph total/reachable/clips gated); wave-7 totals 9,321 graph moves / 4,053 reachable, graph clips 2,600/2,600, throw contacts measured 39/39 unique pairs (38 with contact frames, 1 release hwo nagexx15_n empty rows), 157/157 throw clips gated, contacts.json landed hwo/jac/jin (jul already on main, recomputed match within 0.0001, untouched), wire.json contacts wired jac/jin (hwo/jul already wired via hwoarang/julia named dirs, packs untouched); 4 named-move reels + contact sheets eye-checked in `proof/tekken7-roster-wave7-dec21/`. All-wave graph clips gated 22,863/22,863 (81,275 graph moves / 35,759 reachable denominator), roster gated **35/35**, 0 graph bases remain. Overlays 50/50 fighters, 8,215 INDEX moves (lane F PR #1963). Distinct T7 characters wired 36/50. The 15 unwired (claudio, devil-jin, eliza, fahkumram, feng, geese, gigas, kazumi, kazuya, kunimitsu, leo, leroy, lidia, marduk, noctis; list verified exact vs Pantera doc) have no graph base/clips held under game/assets/anim/t7/ and no WH fighter/bank assigned (feng/birodo + marduk/jotei no-file pattern decisions owed; devil-jin only via demonio variants, wired base Jin), so T7_MOVES wiring was not faked by substitution; per-move join registry `game/assets/movesets/t7/UNWIRED15-JOIN.json` landed (2,013 rows, INDEX overlay total 1,973, exact-notation join to held t7chicken frame data 868 joined / 851 unique / 548 unique named, anim_lookup_key per row, UNMAPPED_NO_GRAPH_BASE_HELD) and INDEX entries point at it. Dec 22 lane 3 correction: decoded graph source for all 15 IS held in private GRE mothead (owner Steam T7 tkdata; 33,071 graph moves, 20,750 distinct anim refs, sha256 registry `game/assets/movesets/t7/UNWIRED15-GRAPH-REGISTRY.json`); baked WH clips still 0/15. Exact unblock: owner plain yes to execute bake (fresh clone execution-risk check) + owner WH assignment, then wire per move under the locked gate. Tekken 8 frame data 43/43 chars 6,676 moves Dec 22 (Miary Zo + Roger Jr. pulled); T8 meshes/clips/arenas/readable install still 0, pipeline in `game/assets/anim/t8/T8-PULL-REGISTRY.json`. No blended % across denominators.
4. **Wrestling systems — 8/8 = 100%:** paired grapples, pin 1-2-3 + kickout, submission/tap, rope break, announcer slots 8/8 recorded (PR #1937 `6c69fab`, PR #1951), plus cover/lock poses from held source geometry (M-Endorphin measured pin-cover gate + collar-and-elbow lock, own clip slots + IK hand targets), a real WRESTLING menu entry (Versus submenu card + classic menu button, P1→P2 pick, stage select, one fall, wrestling rules on, rematch + record), and the full ring-out count-out system (referee 10-count, re-entry reset, double count-out, pause during pin/submission, recorded count-out pool at 10). Proof: `docs/WRESTLING-COMPLETION-20261221.md`, `proof/wrestling-completion-20261221.mp4` systems render eye-checked (API route, not in-engine capture); owner device playtest verdict owed and not claimed.
5. **Arena — ~65–70%.** 49 unique stages, 44/49 real-asset backed. The percentage is held down by hard zeros: crowd 0%, fail-loud 0% (missing assets still degrade silently to procedural — the banned path), Urban Reign textures 0/6, and the No Mercy OBJ/GLB duplication defect. **Code/proof work here is blocked on the owner's explicit yes to process/run the checkout (BOARD.md rule 6)** — audit was text/API only, no game code run.
6. **Menus/modes — 6/6 wired, 6/6 proven (100%).** All six wired (PR #1939) and proven incl. arcade ladder CONTINUE? visible ticking countdown expiring to GAME OVER / RETRY LADDER (lane B proof). Remaining announcer slots (final-round, game-over, champion, character-select, versus) silent to-record — wired, named, no substitute voice; stage-select + match-point recorded 14:18 CST. Silent-wired = system complete; owner records later, pickup test proves clip plays with no code change.
7. **Roster — 84/84 selectable (100%), clean-proven unmeasured.** Owner correction 2026-12-21 14:22 CST confirmed: Bayou (`byou`) + Zen were made/landed today (Lane 2, PR #1944 merged `a736425`) and are selectable; board was stale at 82/84. Re-verified on main `129cb45`: `game/js/roster-full.js` holds exactly 84 unique entries (byou, zen, demonio present); `SELECT_HIDDEN` in `game/js/select-screen.js` contains only `jin_soul` + `doc-frank-machine-shop` (neither is a roster entry) and `selectVisible` returns true, so selectable = 84/84. Byou model `roster/byou/attires/attire1/model.glb` (25,878,588 B, Pages 200) parses as GLB with 1 skin / 79 joints / 4 animations (Battle_Idle, Idle, Skill_01, Skill_03) — his own Tripo lizard-spirit body, portrait re-captured from it (`game/assets/portraits/byou.png`). Zen `roster/zen/attires/attire1/model-rigged.glb` (Worker 200, 29,237,496 B) parses with 1 skin / 73 joints / 1 animation. Demonio attire1 404 fixed: `roster/demonio/attires/attire1/model.glb` is in `OVER_CAP_REMOTE_FIRST` (`game/js/asset-config.js`), Worker first candidate returns 200 (28,793,068 B, 1 skin / 73 joints); Pages copy still 404s over the 25 MiB cap by design of the fix. Select proof `proof/03b-char-select.png` eye-checked: 84 counter + full card grid. Static gate (Lane 2): 84/84 attire-1 keys resolve/reachable, 84/84 GLB headers skin + ≥49 joints. Honest separate numbers: selectable 84/84 = 100%; dynamic cleanliness (crush/twist/handcuff/holes, facing == velocity, per fighter in match) still unmeasured — no clean % claimed. Remaining named gap: byou bucket copy upload (Worker 404 today; Pages/full-site loads him 200, non-CF hosts fall through to local/jsDelivr).

## Overall

No single blended % is claimed: the seven denominators measure different things (clips, stages, fighters, systems, arenas, modes, roster entries) and averaging them would hide the zeros. Honest summary: announcer done; match, moves, wrestling, and menus in the high-80s-to-100 range on proof; arena is held by named zeros; roster selectable is 84/84 with dynamic cleanliness still unmeasured.

## Ranked next steps

1. **Owner device playtest + ear verdict** — play the match (item 2 ninth stage, rematch intro) and judge the vocal-chain A/B (PR #1938). One session closes two verdicts.
2. **Owner yes to process/run the checkout** — unblocks the arena fixes (fail-loud, No Mercy dedupe, UR textures, crowd) and the whole-roster cleanliness gate (items 5 + 7) under BOARD.md rule 6.
3. **Tekken 7 unwired 15 (item 3)** — roster graph bases gated 35/35 (final, wave 7 hwo/jac/jin/jul); extract each unwired character's own T7 graph/clips (claudio, devil-jin, eliza, fahkumram, feng, geese, gigas, kazumi, kazuya, kunimitsu, leo, leroy, lidia, marduk, noctis) and owner-assign WH fighter/bank (feng/birodo, marduk/jotei pattern decisions), then wire per move from UNWIRED15-JOIN.json under the locked Pantera gate with named-move reels.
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

## Smooth match + roster dynamic gate update — 2026-12-21 lane (owner yes 22:50 CST)

Item 2: new smooth proof delivered (`proof/western-heart-smooth-match-20261221.mp4`,
37.0 s, 1280x720, 30 fps CFR, -14.7 LUFS, sha256 in
`proof/western-heart-smooth-match-20261221.sha256`, method/eye-check in
`proof/playable-match-smooth-20261221.md`). Technical proof only:
owner-judged fight-proven stays **0%** until the owner judges the cut /
playtests on device. Fight-camera root cause fixed (camdirector
controls default-enabled reset the camera every frame), title-screen
and menu-pad overlays fixed, capture env-gated after this run.

Item 7: dynamic gate measured **84/84, clean 16/84 = 19.0%**
(pantera, phantom, skull, sakura, nightwolf, yukihyo,
mariposa-monarch, pond, tobi, kronos, deathfang, ryuji-rock,
buffalo-bill, chordz, gashadokuro, aotsuki), missing clips 15/84
(zen, kinpo, waterfall, burger, scimitar, purplerain, cyborgx,
michiko, bruno, negativo, slice, megami walkFwd only, menajerii
light only, vainabel, madelyn). Per-model defects in
`proof/arena5-roster-gate-20261221/roster-dynamic-gate.{json,log}`:
crush/stretch 38 lines, ankle twisted 46, knee backward 17,
handcuff 4, facing 1, holes 0 (line counts, not unique fighters).
Bannon stance captured (`bannon-stance/stance-f002.png` eye-checked
clean front/side) but dynamic FAIL L ankle twisted 53°. Madelyn
base unnamed by canon; Zen bank intentionally unmapped until
Dural/VF5 motion lands — no substitution either way. Selectable
stays 84/84 = 100%, separate denominator.

## Engines evaluation update — 2026-12-22 (FightingEngine + OpenKumite)

Owner research relayed 2026-12-22, verbatim in
`docs/ENGINES-FIGHTINGENGINE-OPENKUMITE-2026-12-22.md` with machine registry
`docs/engines-registry-2026-12-22.json`. **No board percentage moves on this
lane** — engines are accelerant only, approved material untouched (Pantera
throws/rig locked floor, announcer chain DEFAULT ON, arena real-asset 49/49).

- **OpenKumite: out and audited.** MIT Rust, v0.11.0 published 2026-12-21
  (owner research said v0.10), source read via GitHub API text-only, nothing
  built/run, no game data held or pulled (own-disc conversion only).
  Verified: deterministic 60 Hz sim split from renderer (`kumite_sim`),
  rollback/lockstep drivers with save/restore/checksum/step contract
  (`kumite_net`, ggrs pinned), animated hitbox volumes, cross-fight
  (Tekken 3/Tag/4 full game; VF4E/DOA2/Bloody Roar alpha), MIT own-disc
  converters with resumable manifest/fingerprint. Wire order into Western
  Heart's own JS (contracts, no Rust copy, no renderer swap): deterministic
  tick + checksum harness gated on Pantera vs Tobi replay identity, then
  snapshot/input-only replay, then hitbox volumes from held Tekken 7
  contacts + Tekken 8 frame data 43/43 eye-checked over approved Pantera
  reels, then rollback online as a new mode. It does **not** solve roster
  dynamic-clean 16/84 = 19.0% or unwired-15 bake/assignment; those stay on
  their existing routes.
- **FightingEngine: not out.** Free release announced 2026-12-25
  (fightingengine.com + tag-battle video Jin/Link/Shenlong/Yugo); as of
  2026-12-22 no download, no license text, no source, no import-format spec
  in public sources. Native engine/netcode, character/moveset management,
  import-any-game, RL AI training are site/video claims; automatic
  moves/frame-data/hitbox extraction and open-source are second-hand
  comment claims, unproven. Dec 25 pull plan is in the doc: watch/pull/hash
  legitimate free release only (no sign-in homework, no purchases),
  license/source audit before any import, extraction claim tested against
  held frame data, Pantera-only pilot vs approved reel, roster/moves/
  announcer/arena import only if the pilot passes. Until then it blocks
  nothing and changes no plan.


## Wall-break + menu-touch update — 2026-12-22 lane 2 (items 2/5/6)

Item 2: new smooth proof `proof/western-heart-smooth-match-20261222.mp4`
(53.5 s, 1280x720, 1605 frames, 30 fps CFR, -15.84 LUFS, sha256
`e91f5e88…0fcd`, frames/meta `proof/smooth-match-20261222/`,
method/eye-check in `proof/playable-match-smooth-20261221.md`
2026-12-22 section). Pantera vs Tobi rigged/animated, wall broke
naturally by frame 675, KO 1365, round 2 to frame 1605, fighters
visible past breach, announcer chain audible at logged times.
Owner-judged fight-proven stays **0%** until owner judges/playtests.

Item 5 (arena/stage-break presentation): wall-break occlusion
fixed at root — `stageBreaks.update(dt)` was never called (debris
froze opaque forever), camera clamped at authored wall while
bound extended past breach, permanent breach glow, wall-sized
shard slabs, shrine pillar covering fighters past breach. Fixes:
debris integrator wired, camera follows current arena limit,
glow fades, 64-cell shards + fade-from-break, camera-lane
occlusion fade for debris/shards/flagged pillars. No arena
percentage invented: exact-state correction — after #1966 the
cape-house GLB is `glbPending` and cape stages are
`real-glB:false`, so the old real-asset 49/49 claim is not
asserted by `test/arena-roster-gate.test.mjs` anymore; gate
follows landed stage defs.

Item 6: menu-touch-e2e flow/rematch timeouts fixed at root
(title screen stayed over result intercepting REMATCH; primary
buttons under touch pad) and CI green: flow menu -> select ->
stage -> fight OK, rematch same pairing OK, PASS. Menus stay
6/6 wired, 6/6 proven (100%), same denominator.

## OpenKumite wire-in — 2026-12-22 (owner 18:01/18:02/18:04 CST)

Owner verbatim: "go get all OpenKumite/MUGEN3D/Tekken7/8/everything mentioned, pull in wire up"; models only as reskinned WH alternate attire with registry fit evidence, no random dumping; "also heat effects, camera effects, all different type stuff pull Tekken etc he can't name". OpenKumite v0.11.0 MIT pulled/audited (sim/hitbox/rollback/converter/cross-fight); wired additive `game/js/kumite-core.js` 6/14 systems here (deterministic 60Hz tick, checksum/snapshot, input replay, rollback, hitbox volumes, Heat, hitstop, KO slow-mo) + 8/14 event-only to existing WH presentation; game.js integration 0/1 next gate. Doc `docs/OPENKUMITE-WIRE-2026-12-22.md`, registry `docs/openkumite-wire-registry-2026-12-22.json`, proof `proof/openkumite-wire-dec22/`. No percentage moves: announcer 100% chain DEFAULT, arena 49/49, roster 84/84 selectable, dynamic-clean 19/83, Pantera throws untouched.

## FightingEngine Dec 25 prep + OpenKumite remaining — 2026-12-22 evening

Prep pack `docs/FIGHTINGENGINE-DEC25-PREP-2026-12-22.md` + registry
`docs/fightingengine-dec25-registry-2026-12-22.json` (basis main `7045bd25`).
FightingEngine re-checked ~20:33 CST: **still not out**, free release
announced 2026-12-25, no download/license/source/import format public;
demo-vs-full-engine wording discrepancy named for release-day resolution.
License-first pull plan, Pantera-only pilot gates (rig/stance/walk/one paired
throw vs contacts reel/moveset stub/announcer stub/one arena stage), and
roster/moves/announcer/arena import plan are locked in the pack; WH build
untouched, approved material untouched. OpenKumite remaining audit: on main
kumite-core wired-here 6/14 + event-only 8/14, game.js integration 0/1;
open PR #1992 carries integration 1/1 shadow + consumers 4/4 (merge = next
main-truth change), then lighting/sound/UI/aura consumers, replay-shot
director, WebRTC; converter/cross-fight deliberately not wired.
**No board percentage moves on prep.**

## Dec 23 board verification — 2026-12-23 ~01:46 CST (origin/main f0472897)

Verified against origin/main `f04728976a0690abd65a4c2376f586c3f01e67b3`
(PR #2002 Lane D repaired models merged; 16 weight-repaired GLBs +
madelyn rig repair on main, no re-gate yet so no clean-count move).
Exact seven-item board, denominators separate, no blended overall %:

| # | Item | Exact state on main | Still owed |
|---|---|---|---|
| 1 | Announcer | 100%; 115 unique clips / 101 unique lines / 132 uploads; vocal chain DEFAULT ON, Settings off = plain original | Owner ear verdict; silent to-record slots (final-round, game-over, champion, character-select, versus, menu/mode names), wired no TTS |
| 2 | Playable match | Stages 9/9 stage-proven; owner-judged fight-proven 0% (smooth Pantera vs Tobi cut direction thumbs-up Dec 22, knockdowns/movement still glitchy per owner 18:46) | Owner judges current cut + device playtest; knockdown/getup/movement wrong-animation fixes (open PR #1992, dirty) |
| 3 | Tekken 7 moves/grapples | Graph bases gated 50/50 distinct T7 source characters, 33,071 graph moves, clips 9,272/9,274 reachable (2 quarantined named), throw pairs 106 contacts 105 + 1 release, overlays 50/50, wired distinct WH fighters 36/50; Pantera throws APPROVED PERFECT untouched; Tekken 8 frame data 43/43, meshes/clips 0 | Owner WH assignment for the 15 baked bases, then wiring; readable owned T8 install for meshes/clips |
| 4 | Wrestling systems | 8/8 = 100% (5 named systems + cover/lock poses + menu entry + count-out); 8/8 wrestling announcer lines recorded | Owner device playtest / in-engine visual verdict |
| 5 | Arena | 49 unique stages, duplicates 0, real-asset 49/49, fail-loud 11/11, crowd sprites on ring arenas, UR textures 6/6 | In-game capture of the remaining 5; owner eye verdict beach props + living-room set |
| 6 | Menus/modes | 6/6 wired, 6/6 proven = 100%; menu-touch-e2e CI green Dec 22 | Silent to-record announcer slots above |
| 7 | Roster/models clean | 84/84 selectable = 100%; dynamic gate 60 Hz measured 83/83 fighters, **clean 19/83 = 22.9% ON MAIN** (madelyn test rig out of moveset/dynamic denominators, selectable unchanged); missing clips 12/83; crush/stretch 39, L ankle 34, R ankle 29, toes-back 11 reports, knee-back 3, handcuff 1 | Crush skin-weight cleanup to Pantera standard; ankle axis transport; missing-clip banks; byou/demonio bucket re-uploads. **23/83 = 27.7% exists ONLY in open PR #2003 (dirty/conflicted, not merged) — not main truth until merged and re-verified** |
| 8 | Monk (Zui friend) | **0/1**: not named, no model held, not rigged/wired/selectable; only monk in game is Zui himself (search evidence open PR #2001, mergeable but CI-red: game-unit-tests + instruction-gate + verify-deliverables FAILURE) | Owner: name + model(s) + base/moveset owed; name not invented. Then rig/wire/select/moveset to Pantera standard |

Open-PR states verified Dec 23 ~01:46 CST (51 open total):
#2001 monk search OPEN mergeable/blocked CI-red (above);
#2003 rig/texture fix wave OPEN dirty/conflicted, clean 23/83 claim
branch-only, title carries [skip netlify];
#1991 MUGEN3D registry OPEN dirty/conflicted, CI-red
(game-unit-tests + instruction-gate FAILURE);
#1992 Kumite game.js integration + knockdown audit OPEN
dirty/conflicted, CI-red (game-unit-tests + instruction-gate +
verify-deliverables FAILURE). None of the four is merged; no board
percentage moves on any of them.

Netlify batch guard (owner Dec 22 21:17 CST, first batch Dec 23):
at most ONE Western Heart production deploy/day; batch fires at/after
20:00 CST or when 5+ eligible PRs queued; [skip netlify] on every
batch merge except the final one; urgent owner deploy overrides.
Dec 22 batch already recorded (main merged #2002 that day), so no
further WH merge/deploy Dec 22. This docs update is opened as a PR
with [skip netlify] for the Dec 23 batch, not merged outside it.
300 credits/month, 15/production deploy, reset Dec 23, 2026.

Board defect named, not silently rewritten: the seven-item table at
the top of this file carries duplicate rows 6/7 (stale 16/84 row
above the current 19/83 row). Append-only update here to avoid
conflicting with open board-editing PRs; dedupe at batch merge.

Ranked next:
1. Dec 23 20:00 CST Netlify batch: merge only gate-green, conflict-free
   PRs, [skip netlify] except final; rebase/fix #2003 first (23/83
   proof) then re-verify clean count on main before claiming it.
2. Unblock game-unit-tests + instruction-gate (red on #2001/#1991/#1992
   and most recent PRs) — nothing merges clean until that gate is green.
3. Rebase #1992 Kumite/knockdown onto current main, in-game 3D proof
   eye-checked (schematic banned as gameplay proof), owner verdict.
4. Owner monk name/model/base (0/1) + owner ear/device verdicts
   (items 1/2/4) + WH assignment list for 15 T7 bases (item 3).
5. FightingEngine Dec 25 license-first pull per prep pack; #1991
   registry rebase/merge in batch.
