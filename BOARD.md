# BOARD — who is working on what in Western Heart right now

**Repo:** `mhvnsnt/western-heart` (PUBLIC) · **Purpose of this file:** the claim board. It stops two agents from working the same files at the same time without knowing it. · **Set up:** 2026-12-04

---

**Read this file before you touch game code, models, rigs, or the animation pipeline.** This repo has already lived the failure this board prevents: on 2026-10-17, commit `cd3bf38` (PR #221) deleted 54,456 files against 105 additions and nobody read the deletion list before merging (the full story is the Anti-Clobber Laws at the top of `AGENTS.md`). Today the same risk wears a different face: **40 open PRs, 19 of them conflicted** (PR Status Board, issue #1545, 2026-12-04). Claims and triage ownership are how that stops growing.

Note: `docs/team/TASKBOARD.md` already exists in this repo. This root `BOARD.md` is the claim board for agent work; if the two ever disagree, stop and reconcile them in a PR — do not run two competing boards.

## The rules

1. **Look before you start.** Read the Active Claims table below, then read the recent commits on the area you are about to touch and check the open PR list (the PR Status Board in issue #1545 is generated for exactly this). If someone is mid-work in your area, do not start a second, conflicting edit — coordinate in your claim line or pick a different area.
2. **Claim before you edit.** Add one row to Active Claims: today's date, your agent/session name, the exact files or area, and one plain sentence on what you are doing. One claim per work item.
3. **Branch → PR → merge.** All work lands through a feature branch and a PR (see `AGENT_WORKFLOW.md`). Never push work-in-progress to `main`.
4. **Close your claim when you stop**, finished or not, and say the state you left behind (checks green/red, PR number, what is still open). A stale claim older than a day with no commits is free for the next agent to take over — note the takeover in the row.
5. **Deletions are named, never silent.** Before every commit and every merge, read the deletion list. Every deleted file must be one your task meant to delete. The `deletion-guard`, `clobber-guard`, and `no-deletion-guard` workflows enforce this on PRs; the Anti-Clobber Laws in `AGENTS.md` are the full text.
6. **No sparse or partial checkouts for commits.** A commit made from a tree that cannot see the whole repo silently deletes what it cannot see. Verify your tree matches the branch before you commit. If the trees do not match, stop.
7. **Do not touch another lane's work.** Never delete or overwrite work another agent left in progress. If it blocks you, say so on this board and in your report.

## Active claims

| Date | Agent | Files / area | Doing what | State left behind |
| --- | --- | --- | --- | --- |
| 2026-12-04 | Muse (boss's session) | Docs only: `WORKSHOP.md`, `BOARD.md`, `WORK_QUEUE.md`, `PIPELINES.md`, `TOOLCHAIN.md`, `AGENT_WORKFLOW.md`, `INDUSTRY_STANDARD.md` (new files, repo root) | Setting up the workshop/studio document set for this repo, matched to its real state | Game files untouched by this change; no deletions |
| 2026-12-21 | Muse wrestling-systems lane (owner item 4) | `game/js/wrestling-systems.js` (new), `game/js/game.js`, `game/js/announcer.js`, `game/data/voices/announcer.json`, `test/wrestling-systems.test.mjs`, `test/announcer-pack.test.mjs`, `docs/WRESTLING-SYSTEMS-20261221.md`, `proof/wrestling-systems-20261221.*` | Pin 1-2-3/kick-out, submission/tap-out (ChronoGrapple called from the fight at last), rope break, paired grapple entry, announcer to-record slots; opt-in wrestling rules | See PR; proof video + event log in `proof/` |
| 2026-12-21 | Muse lane A (playable match + menus/modes) | `game/js/announcer.js`, `game/js/game.js`, `game/js/main.js`, `game/js/menus.js`, `game/js/modes.js`, `game/data/voices/announcer.json`, `test/match-flow-menus.test.mjs`, `proof/` | One playable match proof video + menus/modes gaps: announcer to-record trigger slots, double-announcer removal, arcade CONTINUE?/GAME OVER, FINAL ROUND banner | Done: proof video `proof/playable-match-20261221.mp4` + `.md`; tests green; no deletions |
| 2026-12-21 | Muse arena+roster lane A (owner yes 12:48) | `game/js/assets.js`, `game/js/attires.js`, `game/js/stages.js`, `test/arena-roster-gate.test.mjs`, `docs/ARENA-ROSTER-100-20261221.md`, `proof/arena-roster-20261221/` | Rig/unrigged gate + UR lit shell + board row 5 (items 5+7) | PR #1949; gate 5/5, 0 deletions |
| 2026-12-21 | Muse arena+roster finish wave | UR atlas 6/6, NM darkness, roster gate tool, proof | Items 5+7 denominators in docs/ARENA-ROSTER-FINISH-20261221.md |
| 2026-12-21 | Muse arena5+roster-gate lane (items 5+7) | `game/js/stages.js`, `test/arena-roster-gate.test.mjs`, `.github/workflows/roster-dynamic-gate.yml`, `tools/anim/ci_sparse_models.mjs`, `tools/proof-harness/arena5_capture.mjs`, `game/assets/stages/{eastern-mind/shrine,eastern-mind/tong-nou,cape-house,cape-beach}/`, `proof/arena5-roster-gate-20261221/`, board/comms/docs | Remaining 5 stages real assets + dynamic gate --all via CI + bannon stance + in-game capture | Arena 49/49 wired + assets landed on branch; gate/capture owed on owner approval tap (workflow install) — see docs/ARENA5-ROSTER-GATE-20261221.md |
| 2026-12-12 | Muse all-models animation lane | Docs/data landing now; Batch 1 claim: `game/js/fighter.js`, `game/js/t3anims.js`, `game/assets/movesets/index.json`, `game/assets/anim/ur-charNNN/` | Inventory + batch plan landed; Batch 1 is 25 bf-* donor-bound + Bannon bank fix | Code/proof execution blocked on Jay explicit approval to process quarantined checkout content; no game code changed in docs PR |

| 2026-12-22 | Muse lane 3 unwired-15 + Tekken 8 pull | `game/assets/movesets/t7/UNWIRED15-GRAPH-REGISTRY.json`, `game/assets/anim/t8/T8-PULL-REGISTRY.json`, `docs/t7t8-reference/frame-data-t8-full/{miary_zo,roger_jr}.json`, `tools/anim/t7_unwired15_registry_gate.py`, `docs/TEKKEN7-UNWIRED15-TEKKEN8-PULL-2026-12-22.md`, `AGENT_COMMS.md`, progress board item 3 | Graph-source registry for 15 + T8 frame-data 43/43 + extraction pipeline; no assignment invented | Done PR #1970 merged decefbd4; bake lane follow-up Dec 22 owner yes 10:23 CST, see AGENT_COMMS unwired-15 bake row; 0 deletions |

| 2026-12-22 | Muse lane 2 wall-break + menu-touch (owner yes 10:23 CST) | `game/js/{fight-camera-math,scene,game,stagebreaks,main,menu-flow-t7}.js`, `test/wall-break-occlusion.test.mjs`, `test/e2e/menu-touch.e2e.mjs`, smooth proof re-capture, board items 2/5/6, `AGENT_COMMS.md` | Wall-break debris occlusion fix + menu-touch flow/rematch timeouts fix, tests green, smooth proof past the break | Done: PR #1975 merged main 0f9687d9 + follow-up PR #1977 (occlusion fade, proof, board/comms); menu-touch PASS, smooth proof past breach; 0 deletions |

| 2026-12-30 | Muse Fringe (jiggle/secondary lane A) | `game/js/{jiggle,springbones,integration}.js`, `game/data/jiggle-chain-inventory-20261230.json`, `tools/jiggle/chain-inventory.mjs`, `test/jiggle-secondary-wire.test.mjs`, `docs/jiggle-secondary/`, `proof/jiggle-secondary-dec30/`, board/comms | Wire jiggle/secondary everywhere (single-driver, squeeze, tail/accessory tokens, 84-model inventory) on PR #2259 stack | See PR; clean 20/84 unmoved, T8 bytes 0/7, owner eye owed |
| 2027-01-02 | Muse Fringe lane A legacy Tekken | `game/js/{t7-throw-clips,t3anims,fighter,t8-universal-transfer,movesets}.js`, 26 moveset JSONs + index, `game/data/t8-universal-transfer.json`, `test/legacy-tekken-throw-pairs.test.mjs`, `test/e2e/legacy-tekken-proof.e2e.mjs`, docs/comms | Wire held wire.json-proven T7 throw/receiver pairs (26 fighters) + legacy exact join into runtime; no buy | See PR (unmerged, coordinator merges); proof marker out after eye-check |

## Standing ownership (from `HANDOFF.md`, until triage says otherwise)

| Area | Owner / state | Note |
| --- | --- | --- |
| Western Heart models / animations / promo clips | MoneyManBusch (Grok Bot), per `HANDOFF.md` owner focus 2026-11-27 | Pantera first (King T7 parity), then the 2–3 strongest fighters. The separate Pantera attire-wiring lane keeps running; do not collide with it |
| Open PR backlog (40 PRs) | **Unclaimed — needs a triage owner** | 19 conflicted, 18 failing, 1 blocked, 7 drafts, only 1 ready (#1878 at last board generation). First queue item; see `WORK_QUEUE.md` |
| Pantera paired-throw range decision | **Owner's call — not a lane decision** | `HANDOFF.md` §6: the fix that trusts the grab changes throw selection for every fighter. Do not decide this in a lane |

## Recently closed

| Date | What happened |
| --- | --- |
| 2026-12-04 | PRs #1880 (T7 roster batch tooling), #1882 (T7 roster data 1/5), #1883 (2/5), #1884 (3/5) merged — roster data landed, explicitly "not wired" |
| 2026-12-04 | Pantera King T7 throws wired and proven on the live build (parity 78/78 PASS) — see `BUILD-LOG.md` |
| 2026-11-23 | `HANDOFF.md` last refreshed (main tip then `32ec401`) — now stale, refresh is queue item #2 |
