## 2026-12-09 (10:36 PM CST) Pantera STEP6: King T7 round intros, win poses and card photo (feat/t7-pantera-show-20261209)
Pantera's real King T7 show motions are in as SHOW clips of the t7_king bank. They are kg_s00..kg_s04 (round intros) and kg_w00 / kg_w01 (win poses), kinrotsm 1131..1137, copied frame for frame by tools/anim/t7_show_bank.py. The anim gate keeps them out of FIGHT. createT3ShowActions makes them INTRO_OUTRO actions through the new crossover slots intro_t7 / win_t7. Round 1 plays a random intro on each fighter, and FIGHT! waits for it. A round win plays kg_w00 or kg_w01 once and holds the last frame. The clip's own root travel moves the body's visual offset. Automated browsers skip intros unless window.__whSkipIntroPoses = false. New card photo: Pantera's own model on the kg_w00 last frame, rendered by the game and black/white matted, in game/assets/portraits/pantera.png and game/ui-wh/portraits/pantera_bust.png. Proof: docs/proof/2026-12-09/pantera-show/ (7 T7-vs-WH MP4s, still sheet, per-joint metrics: worst joint after the crossfade 0.14-0.15 m, rig proportion; round-flow timing; card renders). Handoff: docs/handoffs/PANTERA-SHOW-2026-12-09.md.

## 2026-12-04 (11:58 AM CST) Community T7 pipeline research + King head-to-head (docs + native harness, no game change)
docs/handoffs/COMMUNITY-T7-PIPELINE-2026-12-04.md: TKMovesets2 (Kiloutre, GPL-3.0, 1.3.1) is the community standard; the RE repo already holds all 57 T7 motbins + rotsm.arc it reads, so the full roster runs offline. New tools/anim/tkmovesets2/native/ (build.sh clones upstream and builds tkm_pose on Linux from TAnimUtils::ParseAnimation0x64 + AnimPreview::Pose; compare_bake.py). Head-to-head on King rotsm_574/575 (Kg_FLnage00_n/_y) and rotsm_315 (Kg_rp00): decoder identical (max 0.0001 deg) and mannequin pose identical (max 0.000012 m) to our bake. So the throw-pose mismatch is downstream, in the runtime rig retarget. Includes a roster source table and a one-command batch plan with a time estimate.

## 2026-12-04 CST — T7 throw reactions: import pass, receiver/escape bake, throw pair table (feat/t7-throw-reactions-20261204)
`tools/anim/t7_graph_import.py --reactions` writes `game/assets/anim/t7/king/graph.reactions.json` (wh-t7-graph-reactions/1) from the same King motbin: every throw-class move (43), its throw-hit connects (460), the throw motion each reaches, that motion's HitCondition -> ReactionList receiver, the receiver's escape cancels and their ReactionList partner, and the raw 0x821b/0x821c/0x821d damage properties. graph.json is byte-identical. `t7_graph_bake.py --reactions` bakes those moves through the same path (68 new clips, FK self-check <= 1e-6 m). New `tools/anim/t7_throw_pairs_export.py` ships the clips Pantera's neutral standing throws use as standalone files under `throws/` (51 clips, 5.5 MB; the 11 Lane 5 files verified identical and kept) plus `throws/pairs.json` (wh-t7-throw-pairs/1: 19 inputs, attempt + front/back/left/right motion, receiver, T7 damage events, escapes). No game code reads the new files yet.

## 2026-12-04 CST — Pantera grapples audit (docs only, no game change)
Audit + wiring plan for order step 2 (grapples with opponent reactions): docs/handoffs/PANTERA-GRAPPLES-AUDIT-2026-12-04.md, data/scripts in docs/proof/2026-12-04/pantera-grapples/. 28 King T7 throw entries (21 distinct throws); receivers resolved 28/28 from the real kinmot.bin Reaction List (_n throw motion -> _y receiver); 0 receiver clips baked; existing T7 pair swap for 1+3/2+4 has thrower/victim roles inverted. Pantera plays 0 real T7 throw pairs today.

## 2026-12-04 CST — Pantera: last two King T7 misses (b+2,4 slot + jump-dir harness)
`tools/moveset-merge/t7_throw_slot_fix.py` now also catches a T8 row whose throw/isGrab flags were already cleared but slam-class knock (>= 6) remains (`leftover_t8_throw_knock`). A second `--write` appends to an existing `t7_throw_slot_fix` block instead of refusing. Ran `--only pantera --write`. Only Pantera `b+2,4` matched: slot → `b+2,4~t7.king` (Kg_AmericaRK / `kgkb_s3_raprk`, knock 5.0). The Olympia Slam row stays in the file under its own key. Prior reslots (d/f+3+4, u/f+1+2) are kept. No other Pantera slot had leftover T8 throw knock>=6 with a T7 pack strike alt (other knock>=6 T8 rows are real throws with no pack strike, left for the later grapple lane). A full-roster dry run also flagged some T8 *strike* rows with knock>=6 on other fighters; those were not written. `tools/promo-capture/pantera-parity.mjs`: jump directions (u / u/f / u/b) are pressed with the buttons on the same frame, the way T7 writes u/f+1+2. A dir-only lead frame starts a forward jump, so Capital Punishment (mid TJ, i35) could come out mid-jump and miss. Grounded dirs still get the one-frame lead. Live-build result with branch overrides (real keys, Pantera vs passive Zen): **60/60 neutral PASS**, **18/18 stance PASS** (78/78). `b+2,4` deals exactly `[12, 18]`; `u/f+1+2` deals exactly `[25]`. Three mid-shard flakes (empty `d+1,2` / `d/f+2,1` after a closed browser, and a `t3_king_win` leftover on `b+2,4`) passed when retried individually.


## 2026-11-27 CST — Pantera: d/f+3+4 and u/f+1+2 slot fix, floor-break slam, stance parity (fix/pantera-parity-clips-stances-20261127)
`tools/moveset-merge/t7_throw_slot_fix.py` now also catches T8 throws tagged `t8_source` / `t8_id` (not only `merge_source`). Ran `--only pantera --write`. Slots: d/f+3+4 → Kg_frank00 / rotsm_424, u/f+1+2 → Kg_sjplrp / k_sjprl00_DVD. Clips were already in the imported King T7 pack; no GRE re-import and no hand-edited slots. Throw rows stay in the file. Executioner Drop remains on u+1+2; close Frankensteiner stays for the later grapple lane. `game/js/stagebreaks.js` floor-break slam now matches receiveHit (knock>=6 / launch / KO / counter+knockdown), so standing 4 (Kg_rk00) no longer gets the 12 HP FLOOR_BREAK_BONUS from the shrine center panel. Parity harness (`tools/promo-capture`) covers the 18 damaging BT/FC/SS/WS pack rows with the same set-ups as the moveset sweep, clears the string buffer between tests, and serves `pantera.json` + `stagebreaks.js` from the checkout when proving a branch on the live build. Live-build result with branch overrides: **58/60 neutral PASS**, **18/18 stance PASS** (76/78). Remaining: u/f+1+2 plays k_sjprl00_DVD (Kg_sjplrp) but records no hit (T7 25); b+2,4 plays the King clips but the second hit deals 30 vs T7 18.

## 2026-11-27 CST — Pantera: King T7 clip fills + exact T7 damage (fix/pantera-king-t7-parity-20261127)
tools/anim/t7_pack_graph_fill.py fills King's moves.pack.json from the imported graph (graph.json + graph.commands.json + graph-clips), so nothing is set by hand per move. It puts `damage`/`first_active` on all 166 pack moves and adds pack moves for f+1 (Kg_lp00F, which drops the T3 stand-in), u/b+3 (Kg_jplk00B), d+1,2 (Kg_t_slp01) and u/f+1,2 (Kg_sjplrp). Chords are reported and never filled, because stance-row precedence isn't proven. fighter.js T7_EXACT_DAMAGE = {pantera}: a hit from a real T7 pack clip deals that motbin move's damage, not row damage × power/defense. No other fighter changes. The live hit test showed b+4/d+1/d+2/d+4/b+1,4/d/f+3,4 already played King's own clips (named rotsm_<clip> by bank index); the earlier report called them mismatches by mistake. Parity harness: tools/promo-capture/{parity_tests.py,pantera-parity.mjs,run-parity.sh,parity_report.py}.

## 2026-11-10 14:55 CST — T7 graph heading trace (PR #1737, no code change)
Move-entry yaw rules decoded (flip on extradata bit15; turn -u_0x56 gated by u_0x98 bit27 and 0x3C00 != 0x1C00). Per-frame yaw = base + undecoded term T (writer untraced) → facing after first source move stays unknown (fail closed). Continuous neutral→jab→string→return→dash→run→return NOT achieved; not merged, not deployed; Pages not retried. Proof: `docs/proof/2026-11-10/t7-heading/README.md`.

## 2026-11-27 CST — Pantera: all six attires rigged, wired and checked in poselab
A5/A6 were static and lying on their side; they are now rigged from the A3 parts (rig_multipart_from_donor.py). A4 had exploding arms from a stale skin and is reweighted from A3. A3's weights were re-smoothed against the T7 King poses the fight actually plays (game_pose_seam_smooth.py, layer coupling), which removes the shin shards and trouser tears. A2 was packed to 18.7 MB so Cloudflare Pages hosts it. Originals are kept beside the new files. Limits: A3-A6 trouser stretch is still p99.9 up to 19, feet joints carry no weight, and the tail is rigid. Proof: `docs/proof/2026-11-27/pantera-attires/README.md`.

## 2026-12-04 CST — Pantera: King T7 throws wired (1+3, 2+4, Giant Swing) with opponent receiver + escape pairs
`t7-throw-clips.js` rewritten on the Reaction List table (throws/pairs.json, PR #1873): the attacker plays the attempt clip, then King's throw motion (`*_n`); the opponent plays the receiver (`*_y`); T7 damage events (Giant Swing 45+20 = 65); break buttons from the motbin, the matching escape pair (`Esc_*_n`/`Esc_*_y`) plays with no damage, a wrong button leaves the throw intact. `fighter.js` takes the T7 pair path only for a row carrying a `t7_throw` block (new passthrough in the attack builder) and never falls back to a T3 King pair; if the opponent has no T3 bank (public Zen), the throw keeps the legacy lock. `t7_throw_slot_fix.py --throws` re-pointed 1+3, 2+4 and `f,n,b,d/b,d,f+1` to `<input>~t7.throw` rows (old rows kept, nothing removed). Honest Hold stays on 1+4. Proof: `tools/promo-capture/pantera-throws.mjs` (opponent via THROW_OPP, default demonio). Escape fix: `_t7ThrowEscape` retargets the Esc pair through the attacker's King base (the receiver has no T7 graph) with a fitted escape frame (`t7EscapeFrame`) and a 0.2 s start blend. Live-build harness (real keys, Pantera vs passive Demonio): 1+3 35, 2+4 35, Giant Swing 45+20 = 65; break 1 (and 2 for 1+3/2+4) plays the Esc pair with 0 damage; a wrong button lands full damage. Parity 78/78 PASS. Proof: `docs/proof/2026-12-04/pantera-throws/README.md`. Known look limit: bodies close/overlapping in the clinch frames (follow-up).

## 2026-12-04 (8:30 AM CST) Pantera T7 throws part 2, PR A: b+1+2, d/f+2+3, d/b+2+3
`t7_graph_import.py --reactions`: a receiver cancel gated on 131/132/133 ('Pressed ONLY ...') is now an escape too, so King's command throws pick up their real breaks (shared nuke30/nuke36 escape) and side throws their SideEscL/R. graph.json byte-identical; reactions 607 -> 709 escapes; 25 clips baked (FK 0), 7 shipped. pairs.json re-exported (1+3 / 2+4 / Giant Swing unchanged). `t7_throw_slot_fix.py --throws` re-points b+1+2 (rope, 0 dmg in T7 without follow-ups, break 1+2), d/f+2+3 (Coconut Crush 40, break 2), d/b+2+3 (leg lock 15, break 1+2). Harness proof: docs/proof/2026-12-04/pantera-throws-2/ (all pass).

## 2026-12-04 (9:00 AM CST) Pantera grapples step 3 prep: King T7 chain-throw inventory (docs only, nothing wired)
New read-only `tools/anim/t7_chain_throw_inventory.py` lists every King T7 chain-throw link from the imported graph (input sequences, windows, link frames, per-link damage, breaks) -> `docs/handoffs/PANTERA-CHAIN-THROWS-2026-12-04.md`. Checked against geppopotamus King T7 Ver.5.01: Arm Breaker chain (20 / 30 / 20 / 25 / 20 / 30 / Rolling Death Cradle 70), Reverse Arm Slam chain (22 / 15 / 15 / 22 / Giant Swing 25 / Muscle Buster 30), Ultimate Tackle links all match. Finding: a 0x821c/0x821d row with value 0 deals the REMAINDER of the 0x821b amount (fixed in the inventory tool; the pairs exporter fix ships with PR-B). Rope throw b+1+2 (Throw Away) is 0 damage in T7 open stage (wall 5 / 3), so the wired 0 is correct. Two trees flagged for in-game check before wiring (Pile Driver Face Buster path, JGS / Standing Heel Hold tree).

## 2026-12-04 (9:50 AM CST) Pantera T7 throws part 2, PR B: u/b+1+2, u+1+2, b,n,f+1+2 + throw damage remainder fix
`t7_throw_slot_fix.py --throws` re-points u/b+1+2 and u+1+2 to Thrmv_B3_00 (King's neck throw Kg_neck, 30, break 1+2) and b,n,f+1+2 to Thrmv_B0_01, which the motbin gates on req 99 'Opponent facing Backwards' (back connect Kg_BCnage 75, unbreakable). `fighter.js` T7 throw state gate: a T7 throw row whose requirement does not hold plays the last press's own row (b,n,f+1+2 vs a facing opponent -> f+1+2 Shadow Lariat), and a T7 throw row never takes a T3 pair. Damage fix: a 0x821c/0x821d row with value 0 deals the REMAINDER of the 0x821b amount (checked against published King T7 data); `t7_throw_pairs_export.py` skipped those rows, so the left-side throw Kg_Lnage_n (Argentina Backbreaker, all 17 throw inputs) dealt 20 instead of 40 and Kg_Dbuster_n (Muscle Buster, not wired yet) 15 instead of 50. pairs.json damage events recomputed; nothing else changed. Tests: t7 throw tests 18/18 incl. new `test/t7-throw-damage-remainder.test.mjs`. Harness (live keys, Pantera vs Demonio): u/b+1+2 30, u+1+2 30, break 1+2 escapes, wrong 1 lands; b,n,f+1+2 vs back-turned 75, vs facing -> f+1+2 strike, no pair. Parity 78/78 PASS on this tree. Proof: `docs/proof/2026-12-04/pantera-throws-2/` (contact sheet). Left-side 40 is proven at table + runtime-event level (harness has no side placement yet).

## 2026-12-04 (10:00 AM CST) Merges + live deploy check (Pantera T7 throws)
- #1875 (T7 throws part 2 PR A: b+1+2, d/f+2+3, d/b+2+3) merged as a670e0048b3430c428597474efec16c41c64609b; https://western-heart.pages.dev/deploy-manifest.json ref = a670e0048b3430c428597474efec16c41c64609b (verified). Parity before merge: 78/78 PASS (parity-throws-2, 3 shards).
- #1876 (chain-throw inventory, docs only) merged as 0bfbcb7491bb5ea222a2d28acced1c4ab73aa6bb.

## 2026-12-04 (1:28 PM CST) T7 roster wiring pilot: Yukihyo (Armor King), Demonio (Jin)
- New `tools/moveset-merge/t7_fighter_wire.py` generalizes the Pantera <- King wiring for any code in `tools/anim/t7_codes.json`. It adds the base's missing neutral presses and motbin-walked strings as rows with exact T7 damage and first active frame (existing rows and canon extras unchanged, appended as text so every old byte stays). It resolves with `t7_move_resolve.py --strings --motions`, packs clips from the roster batch `graph-clips/` (no rebake), and writes `<dir>/wire.json`.
- Yukihyo: +25 rows, 68 moves wired, 47 clips (`aki/moves.pack.json`). Demonio: +34 rows, 76 moves, 53 clips (`jin/moves.demonio.pack.json`).
- Runtime (generic tables only): T7_STANCES and T7_MOVES entries, T7_EXACT_DAMAGE ids. Throws stay on the existing path until the King-only `t7-throw-clips.js` table is made per fighter (after #1881 and #1878, Pantera lane).
## 2026-12-04 (12:45 PM CST) Pantera T7 throw pose fix (receiver lift + hand contact)
- Cause (measured, docs/proof/2026-12-04/pantera-throw-pose-fix/README.md): the retarget scales each clip's hips-height track by that rig's own hip ratio, so a receiver lifted by Pantera sat 0.4-0.5 m under the T7 lift and Pantera's hands missed the receiver (Giant Swing gap 0.28 vs T7 0.15 m). Decoder/pose layer ruled out (TKMovesets2 head-to-head identical).
- Fix (UE5 Contextual Animation / Motion Warping method + Two Bone IK contact): `fighter.js _applyT7PairWarp` drives the receiver's hips height in the thrower's space at the thrower's scale while the T7 receiver hips are above standing (smoothstep over 0.15 m), own scale when grounded; thrower hands pulled to the receiver's T7-relative grab joint on T7 contact frames, capped 0.15 m (`throws/contacts.json` from `tools/anim/t7_throw_contacts.py`). No model/bone/arena change.
- Before -> after: 2+4 lift receiver hips median 0.41 -> 0.14 m, head 0.44 -> 0.19; Giant Swing lift hips 0.39 -> 0.19, hand gap |WH-T7| 0.145 -> 0.052; 1+3 hand gap |WH-T7| 0.048 -> 0.016. Side-by-side MP4s + reel in the proof dir.
## 2026-12-04 (11:00 AM CST) Pantera grapples step 3: King T7 chain throws, Arm Breaker chain (feat/t7-chain-arm-breaker-20261204)
- #1877 (T7 throws part 2 PR B + damage remainder fix) merged as f098b6a4c2413893ef05eb9b3a37d7b207391bd4; https://western-heart.pages.dev/deploy-manifest.json ref = f098b6a4c2413893ef05eb9b3a37d7b207391bd4.
- `t7_graph_import.py --reactions` 'chains' (100 links), 154 clips baked (0 failed), `t7_throw_pairs_export.py --via Kg_shoryu01=*+1+4 --chain-roots Kg_com01_n` -> pairs.json 'chains'; runtime link matcher in `t7-throw-clips.js` / `fighter.js`; `t7_throw_slot_fix.py --throws --inputs 'f,n,d,D/F+1+4'`.
- Harness (live keys): CD+1+4 Arm Breaker 20; Triple Arm Breaker 50; Head Jammer > Struggle 65; Chicken Wing > Dragon Sleeper 70; Chicken Wing > Rolling Death Cradle 110 (RDC 26 partials + 44 end link = 70); wrong input and late input (f70 > f67) stay on Arm Breaker (20); break 1 escapes, wrong break 2 lands 50. Proof: docs/proof/2026-12-04/pantera-chain-throws/.
- Throw tests 44/44 (t3 8, chain 5, clips 9, remainder 3, default 6, throw-chain 9, victim-pair 4). Honest Hold stays on 1+4 / P+K; no T3 King on Pantera; no arena, lighting, model or bone changes.

## 2026-12-09 (4:00 PM CST) Pantera grapples step 3: King T7 Reverse Arm Slam chain (feat/t7-chain-ras-20261204)
- d/f+1+3 = T7 Reverse Arm Slam (Kg_hadoh02B lunge, f20 state-cancel into Thrmv_B2_04, T7 32F, 22 dmg) via `t7_throw_pairs_export.py --hop`; 11 chain links from Kg_Wgyak_n (Backdrop / German Suplex / Power Bomb / Cannonball Buster / Manhattan Drop / Victory Bomb / Giant Swing / Muscle Buster).
- Harness 14/14 PASS (damage paths 22/37/99/104/110/115/99/104 = geppopotamus; wrong + late input stay on RAS; break 1 escapes, wrong break keeps it). Proof: docs/proof/2026-12-04/pantera-chain-ras/ (results.json, 2 HUD-off stills sheets, 2 T7-vs-WH MP4s, SHA256SUMS). Tools: tools/promo-capture/pantera-chain-pose-probe.mjs, tools/promo-capture/throw-pose/make_chain_video.py.
- Side-by-sides are on the #1881 pose path; the full-body pose match is the next PR (feat/t7-throw-fbik-20261209). No arena, lighting, model or bone changes; no T3 King on Pantera.

## 2026-12-09 (5:30 PM CST) T7 throws: full-body pose match (UE5 IK Retargeter global chains + Full Body IK, Contextual Animation pairing) (feat/t7-throw-fbik-20261209)
- **New solver:** game/js/t7-fbik.js. solveT7FullBody(bones, t7World, { hips }) is a generic per-rig solve that any
  fighter can call. The reference per rig is King's T7 FK in the shared pair scene at the thrower's scale, with each
  bone at the WH rig's own length. Pelvis and chest groups are carried by the T7 group frame. The receiver's hips use
  its own scale while grounded and the thrower's while lifted.
- **Wiring:** fighter.js runs the solve after every fighter update. An earlier once-per-pair gate drifted out of
  phase on chain links, which left the receiver 0.2-0.5 m off; this is fixed. Roots are driven at the thrower scale
  (t7PairPos(..., s)). Toggles: window.__whT7Fbik = false gives the old path; window.__whT7Contact = true applies
  the hand IK, which by default is measure-only.
- **Gate:** every joint of both fighters ≤ 0.03 m on every pair frame. Worst joint is 0.0001 m on 1+3, 2+4, d/f+2+3,
  d/b+2+3, u/b+1+2, u+1+2, Giant Swing, b,n,f+1+2, the Arm Breaker > Chicken Wing > RDC chain and the RAS > Backdrop >
  German > Power Bomb > Giant Swing chain. The #1881 path measured 1.33-2.66 m max and 0.36-0.51 m median on the
  same reference.
- **Proof:** docs/proof/2026-12-09/pantera-throw-fbik/ (README, summary.json, per-joint metrics JSON, overlays,
  T7-vs-WH MP4s, SHA256SUMS). Tools: tools/promo-capture/throw-pose/fbik_compare.py, plus FBIK and fb support in both
  pose probes. Tests: test/t7-fbik.test.mjs (6/6).
- **Caveats:**
  - The receiver's worst joint is 0.39-0.62 m off against the raw T7 scene, because of rig proportions.
  - The thrower's hands miss the grab points by about 0.3 m on 2+4.
  - There is no floor fix-up yet.
- No model, bone, arena, lighting or color changes, and no T3 King on Pantera.


## 2026-12-09 (7:40 PM CST) Pantera grapples step 4: the remaining King T7 chain throws (feat/t7-chain-rest-20261209)
- **Wired from the T7 data:** RSSB d/f+2+4 and its tree (Power Bomb > Giant Swing 87 / Muscle Buster 92, Manhattan >
  Victory Bomb > Giant Swing 98, crouching starters); Jaguar Step 3+4,1+4 / 3+4,2+3 with the TTT trees; Pile Driver
  n,d,d/f,f+1 (Boston Crab 45); crouch throws (Knuckle Bomb); air throws (Double Heel Hold d+1+3 / d+2+4 > Flapjack /
  Giant Swing). The Pile Driver and 3+4,1+4 slots moved off their T3-style rows.
- **Fixes:** the air throws whiffed because runtime moves carry tekkenInput, not input, so `_t7AirThrowable` now reads
  t7_throw.situations. The JGS harness starters needed a startGap, because the second chord merged into 3+4.
- **Harness:** 17/18 PASS. **FBIK:** 12 cases, worst joint 0.0001 m (gate 0.03 m). Proof:
  docs/proof/2026-12-09/pantera-chain-rest/. Doc: docs/handoffs/PANTERA-CHAIN-REST-2026-12-09.md.
- **Open:** Pile Driver > Face Buster deals 35 in game, against 70 in the inventory and 65 on geppo. It is flagged for
  a T7 in-game check and left unchanged. Ultimate Tackle is not done (it needs an exporter button-cancel chain walk).
  Release separation is up to 0.71 m. Tests: t7-chain-rest 6/6, T7 throw tests 27/27.
- No model, bone, arena, lighting or color changes, and no T3 King on Pantera.

## 2026-12-09 (9:55 PM CST) Pantera turnaround: King T7 back-turned moves and throws (feat/t7-turnaround-20261209)
- **From the motbin:** every back-turned row of Kg_sKAM00_ evaluated with t7graph.js (tools/anim/t7_bt_inventory.mjs
  -> bt.inventory.json); clips, damage and reaction lists filled by tools/anim/t7_bt_fill.py. 8 BT strikes added
  (BT.d+1 / d+2 / d+1+2, BT.d+3, BT.d+3+4, BT.u+1 / u/b+1 / u/f+1); reactions on all 15 BT strikes (BT.1+2 and
  BT.4 knock down, BT.d+4 knocks down on counter hit, the rest hitstun, from T7's unconditional hit condition).
- **Fixes:** back-turned throws use the self-backturned T7 attempts (ThrmvBB2_L0 / R0) via `_selfBT()`; BT chords with
  the stick held resolve to their own rows; crouching back-turned keeps BT.
- **Proof:** strikes 15/15 (clip, T7 damage, reaction), throws 4/4, FBIK worst joint 0.0001 m on both BT throws,
  King T7 vs WH side-by-side MP4 per strike. docs/proof/2026-12-09/pantera-turnaround/. Doc:
  docs/handoffs/PANTERA-TURNAROUND-2026-12-09.md.
- **Open:** requirement 614 (conditional reactions) undecoded; T7 reaction clips not played on the defender; the
  arena floor break adds 12 on the first centre knockdown (stage event).
- No model, bone, arena, lighting or color changes, and no T3 King on Pantera.
