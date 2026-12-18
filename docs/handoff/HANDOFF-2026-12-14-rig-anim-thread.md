# Handoff: Western Heart rig / skeleton / animation thread (2026-12-14)

**PARTIAL:** handoff of unfinished work; open items are listed below.

From the Claude Code thread on branch `claude/project-thread-gtvlkg` (draft PR #1914). Written for the next agent
on this game. Epistemic labels: **fact** = checked in code or data; **hypothesis** = likely, not yet seen in-engine.

## Update 2026-12-14 evening (fact unless marked)
- **Hit reactions:** every T7-pack move that can hit (3,072 of 3,072) plays its own decoded T7 reaction on the
  defender, in all 12 situations (front, crouch, counter, both sides, back, block, each with a crouch twin).
  Pack: `game/assets/anim/t7/hit-reactions/` (423 clips). Tools: `tools/anim/t7_hit_reactions.py`,
  `t7_hit_reaction_bake.py`, `t7_hit_reaction_pack.py`. A move whose T3 reaction row is missing now falls through
  to its T7 reaction too. Whole roster: real reactions went from 19% to 29% of all moves (audit table:
  `docs/anim/MOVESET-COVERAGE-2026-12-14.md`). The other 71% are moves played from T3, T8 or own clips with no
  decoded reaction; they still get the generic hit. **Inferred:** which side counts as "left".
- **Cape Jones / Cyborg X:** one fighter (`cyborgx`), CAPE JONES main name, CYBORG X alias and select-screen name.
- **Star:** Christie identity with Xiaoyu's 59 T7 moves.

## For Muse: canon check of `moveset-library/ASSIGNMENTS.md` (fact, from CANON.md and ROSTER-BASE.json)
ASSIGNMENTS.md says Dural goes to Vain Abel, Bannon and Star, and Jeffry goes to Burger. The canon says otherwise:

| Fighter | Canon move base (source) | ASSIGNMENTS.md says |
|---|---|---|
| ZEN | Dural, VF5 (CANON.md, 2026-10-24 decision) | not listed |
| VAIN ABEL | Bass Armstrong (CANON-SIZING; Marq 2026-12-14 "Vain Abel's Bass clips") | Dural |
| BANNON | Jeffry McWild, VF5 (CANON.md owner-locked) | Dural |
| STAR | Christie Monteiro, Tekken (Marq 2026-12-14 correction: "Christy goes to Star"; Xiaoyu is SAKU RA's) | Dural |
| BURGER | Bob (CANON.md owner-locked, ROSTER-BASE) | Jeffry |

So: `vf-dural.json` is Zen's list, `vf-jeffry.json` is Bannon's, `doa-bass.json` is Vain Abel's, and Christie's
list fits Star's identity only (her moves are Xiaoyu's). Burger keeps Bob.

## For Muse: per-fighter gaps (base characters only)
- **ZEN (Dural, VF5):** 324 moves, no animation bank bound, so no clip plays. Clips: release `vf5-dural-xps-v1`.
- **VAIN ABEL (Bass, DOA):** 75 moves, no bank. 606 numbered DOA6 clips exist (release
  `doa6-gtainside-ifp-20261122`, `doa6-Bass.json`, GTA ped skeleton), but no clip-number-to-move mapping exists.
  The new named list does not give one either: someone has to watch the clips and tag them.
- **BANNON (Jeffry, VF5):** 42 moves, no bank, no clips in the repo.
- **DIO (Akuma, T7):** 34 of 137 moves have T7 clips; the rest have none.
- **POND (Raven, T7) / RYUSAN (Lucky Chloe, T7):** T7 clips for 110 / 131 moves; the rest play generic clips.
- **BURGER (Bob):** now plays Bob's real T7 moves (115, from `bobmot.bin`, pack `t7/bob-graph/moves.pack.json`), each
  with its own T7 reaction. Open: his model's props (cleaver, crate) are skin-weighted across arm bones and stretch
  into large panels in every move, old T3 moves included (proof `docs/proof/2026-12-14/burger-bob-t7/`).
- **MADELYN:** no moveset file; her model's bones don't map.

## What PR #1914 fixes (fact: tests pass, no in-engine render yet)
1. 26 roster fighters (Bannon and 25 Brutal Fist `bf-*`) loaded no moves: their `game/assets/movesets/index.json`
   entries sat outside `fighters{}`, and `movesets.js` refuses ids not in it. Rebuild with
   `python3 tools/moveset-merge/merge_sources.py --index-only`; `test/moveset-index-sync.test.mjs` guards it.
2. Block guard snapped back to standing every 0.25 to 1 s: every bank's block clip is a one-way rise and was
   looped. Now LoopOnce + hold (`T3_CLIP_DEFS.block.hold`, `Fighter._playT3`); `test/block-guard-hold.test.mjs`.
3. Numbered Mixamo prefixes (`mixamorig1:Hips`) now map; the t7-160 rig's chest is Spine2, not the left pectoral.

PR #1914 CI: `instruction-gate` is red until in-engine screenshots/video are attached (the owner wants them with
every change). `game-unit-tests` is red on `t7-generic-banks` (yukihyo / demonio have T7 stances but no
`t7_aki` / `t7_jin` generic bank). That failure is not from this PR: it is red on PR #1912 too.

## Still open
- **hypothesis:** Kazuya `t3_neutral`: Hips turns 89.9 deg at frame 63 and RightUpLeg 90.2 deg at frame 55 and
  they don't come back; a decode error is likely. Needs an in-engine look before fixing.
- **hypothesis:** many TTT2 banks' `t3_jump_back` turn the Neck exactly 90.0 deg for frames 30 to 34. That
  exact 90 points to a decode artifact.
- **fact:** 81% of all moves have no `t3row`, so the defender plays the generic hit, not a real reaction. This is
  the largest moveset gap. Full per-fighter table: `docs/anim/MOVESET-COVERAGE-2026-12-14.md`
  (re-run with `node tools/anim/moveset_coverage_audit.mjs`).
- **fact:** zen, dio, ryuji, vainabel and bannon have no animation bank bound, so all their moves play no clip;
  pond and ryusan play only generic clips. madelyn has no moveset file, and none of her model's bones map.
- In-engine proof: the sandbox had no browser. `tools/proof-harness/fight.mjs` needs Chromium
  (`CHROMIUM_PATH`, `PLAYWRIGHT_MODULE`). Running a downloaded browser was waiting on the owner's yes.

## Work sitting outside main (fact, with one caveat)
GitHub compare of all 1769 branches (checkpoint/backup branches skipped)
against main on 2026-12-14: 212 branches have commits that are not in main; 39 of them
have an open PR and 173 have none. About 11 branches could not be compared (diff too large).
Caveat: a branch whose work was squash-merged still shows as ahead, so this is a list of **candidates** to check,
not proof that the work is missing from main.

Animation / rig / moveset related (73), newest first:

| Branch | Commits not in main | Last commit | PR | Last commit message |
|---|---|---|---|---|
| `claude/project-thread-gtvlkg` | 3 | 2026-12-14 | #1914 | fix(anim): block guard rises once and holds instead of snapping back every cycle |
| `docs/all-models-animation-landing-20261212` | 1 | 2026-12-12 | #1910 | docs(anim): land all-models inventory, batch plan, handoffs and local records |
| `feat/t7-strike-fbik-20261209` | 1 | 2026-12-10 | no PR | tool(pantera STEP7): pose probe runs the parity stance setup (BT / FC / WS / SS) before stance moves |
| `muse/land-ttt2-pc` | 1 | 2026-12-06 | #1897 | Land TTT2-PC port tools/ + re/ into tools/open-source/ttt2-pc/ |
| `muse/land-devilwithin-coop` | 1 | 2026-12-06 | #1895 | Land devilwithin-coop + tekken5-t3-merge sources |
| `claude/amazing-keller-p8644u` | 6 | 2026-12-06 | #1893 | rig_repair separate/armpit: keep embedded textures and interleaved vertex data intact |
| `godwithin/wiring-20261126` | 91 | 2026-11-30 | #1861 | HEARTMIND THROW-LOCK (2026-11-30, push 13): paired throws with no break data in the file are now bre |
| `t7-throw-fix/lane-e-wireup-20261121` | 1 | 2026-11-23 | #1851 | Lane E: T7 throw fix — receivers rebuilt, pair wired, shown |
| `lane-c-t7-default-off-20261120` | 2 | 2026-11-20 | no PR | Lane C (T7-fix 2026-11-20): test the T7-default-off gate; T3 is the live default again |
| `pantera-throwfix/orientation-20261119` | 1 | 2026-11-19 | no PR | Lane B proof: AFTER probe logs + report (2+4 / 1+3) |
| `lane8/verify-group-20261117` | 1 | 2026-11-18 | no PR | Lane 8 verify-group: stage fill3 tools/drivers/bake-reports + headface extra proofs/movesets/scripts |
| `wave2-batch-b2-rigs` | 4 | 2026-11-17 | no PR | Restore untracked wave2 rig: scimitar-a1-rigged.glb (md5 46b6c60324d5d671c165721b101d7629) (preserve |
| `fill3-ttt2-joins-v2` | 1 | 2026-11-07 | no PR | Fill 3 (TTT2): joins for the remaining 63 motbin blocks + bank-1 tables for 65/66 characters |
| `smutbase6-tobi-rebuild-20261104` | 1 | 2026-11-05 | no PR | Tobi fidelity rebuild: her own 254-bone Mirko rig + all shape keys from mirkoIK.blend (SmutBase 6 fi |
| `megami-jun-bank-scale-fix-20261104` | 1 | 2026-11-05 | no PR | Megami Jun bank: fix crumpled/tiny playback - re-bake 4 folded clips (owner flag 2026-11-04) |
| `smutbase-t7-banks-pond-ryusan-20261103` | 2 | 2026-11-04 | no PR | test(t7-stance): wire pond/ryusan canon bases; raven CLIPS row; luckychloe STANCE_EXEMPT (dance idle |
| `roster-pass-verdicts-20261104` | 2 | 2026-11-04 | no PR | ci: re-trigger checks (speed-quality runner stuck in checkout >90 min on previous run) |
| `ttt2-join-round4` | 1 | 2026-11-04 | no PR | TTT2 join CRACKED: motbins in data006, anim_ref=(bank<<14)/index, banks fingerprint-validated + Roge |
| `ttt2-banks-20261104` | 3 | 2026-11-04 | no PR | TTT2 banks: roger grab baked (Thrmv_B1_00), attack-anim jun-gap surfaces completed |
| `ttt2-mota-decode-docs-20261104` | 1 | 2026-11-04 | no PR | TTT2 MOTA: per-clip decode spec (0xC8 proven), type census, join hunts (exhaustive negative) |
| `ttt2-decode64-xex-20261104` | 1 | 2026-11-04 | no PR | TTT2 0x64 motion format cracked from Default.xex: decoder + spec + join round 3 |
| `jun-gap-close-20261104` | 1 | 2026-11-04 | no PR | Jun bank gap close: Unknown bank-1 table pinpointed (@198828228), Jun's basics baked (5/6 slots), KN |
| `roster-pathfix-slot3-bucket-correction` | 1 | 2026-11-04 | no PR | Correct Mariposa Slot 3 bucket status in ROSTER-PATHFIX handoff (bucket 200 exact, loads live) |
| `smutbase6-ryusan-textures-part2-20261103` | 3 | 2026-11-03 | no PR | ci: re-trigger checks (empty commit; prior speed-quality run wedged on checkout for 1h) |
| `smutbase6-final-three-paperwork-20261103` | 1 | 2026-11-03 | no PR | SmutBase Six final three remainders: Roger bank GAP + play-verification + Megami outfit GAP (handoff |
| `claude/cs-phase1-template-create` | 6 | 2026-11-01 | no PR | Merge remote-tracking branch 'origin/main' into claude/cs-phase1-template-create |
| `grok/matrix-rerun-20261029b` | 45 | 2026-10-29 | no PR | moveset sweep rerun: partial results (lane 2 pass 1 batch 6) |
| `grok/matrix-rerun` | 11 | 2026-10-29 | no PR | gitleaks: narrow allowlist for t7/t8 dashed move ids in moveset-sweep JSON |
| `grok/studio-core-pose` | 4 | 2026-10-28 | no PR | wip: pause checkpoint 2026-10-28 (owner pause) |
| `feat/ttt2-teardown-100` | 1 | 2026-10-26 | no PR | TTT2 lzx-decode: raise chunk-table cap 10k->40k, add data007 chunk start 2812 |
| `feature/pantera-voice-wiring-20261024` | 1 | 2026-10-25 | no PR | Wire Pantera voice bank (King clips, T2 set preferred) into audio engine + fight grunt triggers |
| `feature/reconcile-1039-1048-20261024` | 1 | 2026-10-25 | #1073 | Reconcile mega-batch + motbin wiring: one correct moveset per fighter (supersedes #1039) |
| `fix/combat-playability-20261023` | 1 | 2026-10-24 | no PR | fix: combat playability — clean moveset keys, improve hit detection |
| `fix/pantera-anim-rows-20261023` | 1 | 2026-10-24 | no PR | fix(pantera): correct anim_t3 rows - jab was pointing to throw animation |
| `moveset/batch10-special-pull` | 9 | 2026-10-24 | no PR | batch10: drop WORKLOG.md + index.json from PR; log to docs/decisions/ |
| `rb-1017` | 1 | 2026-10-24 | no PR | Zui MIX per canon: label Steve T7 base + Lei drunken + WH originals; stance default DRU; editor mix- |
| `feat/t7-mainmenu-20261023` | 1 | 2026-10-24 | no PR | T7 main menu rebuild (2026-10-23): measured from T7 Steam files |
| `qa/combat-autonomous-20261023` | 1 | 2026-10-24 | no PR | Combat QA: autonomous testing harness + victim animation fix |
| `moveset/batch2-pull` | 16 | 2026-10-24 | #970 | batch2: final sync index.json |
| `teardown/doa4-phase13-animecm-closeout` | 136 | 2026-10-23 | no PR | Merge pull request #574 from mhvnsnt/teardown/doa4-phase14-anm-decode |
| `teardown/doa4-phase12-anm-handlers` | 137 | 2026-10-23 | no PR | Merge pull request #569 from mhvnsnt/teardown/doa4-phase13-animecm-closeout |
| `ur-phase5-names-polish` | 1 | 2026-10-23 | no PR | Merge pull request #548 from mhvnsnt/ur-phase6-bank-completion |
| `feat/doa4-phase7-keystream-anim-wiring-20261021` | 142 | 2026-10-23 | no PR | Merge pull request #470 from mhvnsnt/teardown/doa4-phase8-id-anm |
| `feat/doa4-phase6-batch-skinned-tx2d-20261021` | 143 | 2026-10-23 | no PR | Merge pull request #466 from mhvnsnt/feat/doa4-phase7-keystream-anim-wiring-20261021 |
| `tpose-urgent/parvati` | 2 | 2026-10-23 | no PR | Merge branch 'main' into tpose-urgent/parvati |
| `tpose-urgent/mirko-fixed` | 2 | 2026-10-23 | no PR | Merge branch 'main' into tpose-urgent/mirko-fixed |
| `worker-lars-showlock-b-20261023` | 3 | 2026-10-23 | no PR | Lars pull: record SHOW-ANIMATION LOCK tagging in merge provenance |
| `w-t7-select-rebuild` | 7 | 2026-10-23 | #826 | ui-sources gate: cite the T7 select teardown source |
| `feat/pantera-leopardking-king-skeleton-20261021` | 1 | 2026-10-22 | no PR | fix(pantera): Leopard King A4 re-rigged on King's canonical skeleton |
| `worker27/lighting-rig-20261022` | 7 | 2026-10-22 | no PR | Worker 27: rebase onto main@ca9655e2 (worker 30 refactor) — re-apply lighting rig surgically |
| `worker24/ttt2-team-battle` | 1 | 2026-10-22 | no PR | Worker 24: TTT2 team battle in versus (submenu + tag mechanics) |
| `tpose-urgent/mirko` | 1 | 2026-10-22 | no PR | T-pose urgent batch: Mirko render |
| `w47/moveset-library-restore3` | 1 | 2026-10-22 | no PR | Restore moveset library files dropped by #679 merge (worker 47) |
| `w47/moveset-library-restore2` | 1 | 2026-10-22 | no PR | Restore moveset library files dropped by #679 merge (worker 47) |
| `w47/moveset-library-restore` | 1 | 2026-10-22 | no PR | Restore moveset library files dropped by #679 merge (worker 47) |
| `docs/birodo-fengwei-canon-fix-20261022` | 1 | 2026-10-22 | no PR | Canon: Birodo moveset = Feng Wei + expanded character notes (owner correction) |
| `w68/cornerstone-moveset` | 1 | 2026-10-22 | #714 | worker68: CORNERSTONE moveset — Yamazaki 3D KOF + Rock + Toguro, library banks |
| `w59-doa4-kof-movesets` | 2 | 2026-10-22 | #706 | w59: record INTEGRATION LAW as standing directive; document compliance for DOA4/KOF work |
| `feat/anim-bank-wiring-20261020` | 2 | 2026-10-21 | no PR | merge: keep both sides - lane bank bindings (9b669ca) + WIP checkpoint (56d1be8), store-off 2026-10- |
| `archive/lane3-movesets-local-20261021` | 1 | 2026-10-21 | no PR | archive: preserve wh-lane3-movesets local-only work (_lane3/) before disk-sweep clear |
| `archive/wh-lane3-movesets-local-20261021` | 1 | 2026-10-21 | no PR | archive: preserve uncommitted _lane3 work + modified file from wh-lane3-movesets workdir (disk clean |
| `archive/anim-bank-work-untracked-20261021` | 3 | 2026-10-21 | no PR | archive: preserve anim-bank lane untracked work files (.bake scripts/logs + 2 harness pages) before  |
| `feat/cs-proof-kevin-diff-20261020` | 1 | 2026-10-21 | no PR | Lane PR body draft (mirrored to origin) |
| `feat/moveset-union-merge-20261020` | 1 | 2026-10-21 | no PR | Harness proof: pantera vs docfrank fight on merged movesets (state log + frame) |
| `r2/creation-suite` | 3 | 2026-10-18 | no PR | Lane H: fix T3 anim base path (assets/ not game/assets/) |
| `3d-pipeline-doc` | 1 | 2026-10-16 | no PR | research: 3D pipeline 2026 - image-to-3D ranking, SourceIO vs BST, XPS-io 4.x fork, Cycles T-pose sp |
| `soul-body-replace-t3` | 3 | 2026-10-15 | no PR | soul-body: CANON.md Nine Souls body note + docs/souls/SOUL-BODY-REPLACEMENT.md mapping |
| `feat/jin-demonio-20261014` | 1 | 2026-10-15 | no PR | feat: Demonio now uses real T3 Jin Kazama model (was Steve Fox) |
| `docs/tpose-render-handoff` | 1 | 2026-10-15 | no PR | docs: add non-destructive T-pose render handoff |
| `t7t8-reference` | 2 | 2026-10-15 | no PR | Resolve conflict: keep main's evolved heights_check.md (PR #120 updates), preserve PR #127's new ref |
| `render/tpose-roster` | 1 | 2026-10-15 | no PR | Guard T-pose renders against models without supported rigs |
| `research/rig-autofix-survey` | 1 | 2026-10-15 | #182 | research: rig auto-fix survey (teardown rules + OSS tooling ranked) |
| `grok/muse-fan-assets-handoff` | 1 | 2026-10-14 | no PR | docs: Muse handoff for public collection (fan assets, frame data, refs, T7/T8 stub) |

## Tekken 7: what the repo already plans, and what needs the owner's PC (fact, from the repo)
- Western Heart runs in its own engine (three.js in the browser). It does not load inside the Tekken 7 executable.
  `CHIMERA-BUILD.md` describes it as built on Tekken 7 data extracted and decoded into `game/assets/`
  (T7 C8 banks under `game/assets/anim/t3/t7_*`, T7 stances under `game/assets/anim/t7/`).
- The extraction pipeline already exists: `tools/t7-extract/` (doc `docs/research/T7-EXTRACTION-PIPELINE-2026-10-23.md`).
  Stages `check`, `unpack` and `convert` run without the game. Stages `movesets` (TKMovesets2) and `anims`
  (motbinExport / TKMovesets2 + Blender) **need Tekken 7 running on the owner's PC**.
- Known blockers from earlier runs: the King extraction came out LZ4-compressed and the repo reader refuses it, so
  re-export with `--compression none` (`docs/decode/T7-EXTRACTION-NONE.md`). The yukihyo / demonio T7 generic banks
  (`t7_aki`, `t7_jin`) don't exist yet, which is the CI failure above. Those are next for the PC run.
- A runtime mod that loads into each player's own Tekken 7 at start-up would be a different build from this repo,
  and it would need Tekken 7 on a PC to build and test. Nothing in this repo does that today.


## 2026-12-18 update (Claude, PR #1914)
- **Proof renders are textured and gated.** `node tools/anim/clay_render.mjs --fighter <id> --clips 'stance|heavy' --out DIR --views front,side`
  prints `[gate] texture ...` and `[gate] legs ...` lines; red-bordered frames fail; never post one. `--clay` gives the old flat look.
- **Leg gate, whole roster:** `node tools/anim/leg_gate.mjs --all --clips 'stance|walkFwd|light|heavy' --json out.json`.
  Before/after files: `docs/proof/2026-12-18/textured-gates/roster-leg-gate-*.{txt,json}`.
- **Knee hinge roll** in `retargetT3Clips` (t3anims.js, `sourceKneeHinges`): switch off with
  `globalThis.__WH_RETARGET_LAYERS = { kneeHinge: false }` to compare. Ankle remap exists but is off (`ankleHinge: true` to try).
- **Probes:** `tools/anim/probes/t3_hinge_axes.mjs <fighter>` (bank knee/ankle hinge axes), `src_vs_target_ankle.mjs`.
- **Open:** kick-frame ankles 50-77°; Charger, Diablo, Doc Frank shin twist (model rigs); Rave/Diablo facing; Thor and Torch
  renders look wrong (scale/framing or model, check by eye); 26 models the Node checker cannot load (bf-* textures, madelyn,
  mariposa-monarch leg bones); Burger props, Bass clips, T3/T8 reactions still to do.

### 2026-12-18: unit tests green (pre-existing main failures fixed on this branch)
- `bf-maime` had no select portrait on main (test/portraits.test.mjs). Card made with `tools/anim/clay_render.mjs` (textured, jin bank stance) + `tools/portraits/node_portrait.py` (upper-body crop, alpha from the fixed background). Manifest entry says it is not a capture.mjs capture. **Re-run `node tools/portraits/capture.mjs bf-maime` when a browser is available.** The card shows a stretched shirt on his crossed arms; the same skin-weight look shows in his stance renders.
- `test/t7-stance.test.mjs` and `test/t7-generic-banks.test.mjs` never got the 2026-12-04 roster wiring (Yukihyo on Armor King `aki`, Demonio on Jin `jin`, 741e13540). WIRED now lists both; `aki`/`jin` stances are TKMovesets2 native-pose bakes, exempt from the 0xC8 applier record like `mrx`.
- **Open gap:** no generic own-slot banks `t7_aki` / `t7_jin` yet, so Yukihyo and Demonio layer none (the test asserts they stay unset until baked). Bake them, check by eye, add to `OWN_SLOT_BANKS`, and drop the exemption line in `test/t7-generic-banks.test.mjs`.
- **Open, stale code map:** `tools/anim/t7_codes.json` still lists Star under `xia` (Xiaoyu); she plays `t7/edd/moves.star.pack.json` since c3a941d11, so she belongs under `edd`. The one-line fix (d3f6f4c4c, reverted in 648a42afc) trips `t7-roster-check` / king-within-1e-5, which already fails on main: `game/assets/anim/t7/king/` gained files (bt.inventory.json, throws/…) after `tools/anim/t7-roster-kingcheck.json` was written. Re-run `t7_roster_batch.sh --codes kin` + `t7_roster_compare.py` (needs the private T7 data), then re-apply d3f6f4c4c.
