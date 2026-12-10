# WORKSHOP — the control room for Western Heart

**Repo:** `mhvnsnt/western-heart` (PUBLIC) · **Purpose of this file:** the front door and control room. Every job in this repo starts here. · **Set up:** 2026-12-04

---

## 1. What this game is

WESTERN HEART — the boss's Chimera-built fighting game. Its own mission (`MISSION.md`, owner-declared 2026-10-13): *"a lost multiverse bastard child. Familiar enough to pick up, to love. Strange enough to never put down. And to be a mystery."* In plain words: Tekken with an Eastern Mind / Tong-Nou soul, built by reverse-engineering six games and recombining their systems (`CHIMERA-BUILD.md`): Tekken 7 is the primary modern base, Tekken 3 is the legacy/retro mode, Eastern Mind provides the world and soul, WWF No Mercy provides wrestling systems and customization, WWE WrestleMania XIX provides modes and arena traversal, and Urban Reign provides street-brawl systems. It is a Roster-100 fighting game with real movesets decoded from real game files, custom characters, portrait-first screens, and a live build the boss playtests from his phone.

State of the repo at this writing (verified 2026-12-04):

- Default branch `main`, head commit `4b9215822ceb03f095085dad93a77e623ca4d6c4` (2026-12-04, merge of PR #1884, T7 roster data 3/5).
- **Owner focus (set 2026-11-27, in `HANDOFF.md`):** perfecting character MODELS and ANIMATIONS from the already-extracted game data, then in-game stills and promo clips. Pantera (King T7 parity) first.
- **40 open PRs** per the repo's own PR Status Board (issue #1545, generated 2026-12-04 19:59 UTC): 1 ready to merge, 18 failing, 19 conflicted, 1 blocked, 7 drafts. That backlog is the real state of the game; see `BOARD.md` and `WORK_QUEUE.md`.
- There is **no root README.md** and **no root `package.json`** (the only package files found are `game/netplay/signaling/package.json` and `packages/creation-suite/package.json`). This file is the front door until a README lands.
- `HANDOFF.md` is dated 2026-11-23 and names an old main tip (`32ec401`) — it is stale against the current head. Refreshing it is a queue item.
- This repo is **PUBLIC**. Nothing private goes in any file here, ever: no credentials, no personal data, and no private-build assets (`.gitignore` already keeps `game/assets/private/` out).

## 2. Where everything lives

| Thing | Place |
|---|---|
| Pickup doc (read first, stale — see above) | `HANDOFF.md` |
| Agent law (binding) | `AGENTS.md` — Anti-Clobber Laws, Integration Law, Merge-It-Yourself Law, No Fast-and-Lazy Law, Instruction Gate |
| Mission | `MISSION.md` |
| Canon (roster, souls, kits) | `CANON.md`, `ROSTER.md`, `RENAME-MAP.md`, `docs/canon-archive/` |
| Chimera design | `CHIMERA-BUILD.md`, `CHIMERA-ARCHITECTURE.md`, `DESIGN.md`, `GAME-DEV-BRIEFING.md` |
| Asset pipeline law | `ASSET-PIPELINE.md` — read before touching any model, rig, or animation |
| Build log (current to 2026-12-04) | `BUILD-LOG.md` |
| Game code | `game/` (JS, data, assets, netplay), tests in `test/` and `game/tests/` |
| Tools | `tools/` — `anim/`, `rig-guard/`, `assets/`, `moveset-merge/`, `promo-capture/`, `proof-harness/` |
| Creation suite package | `packages/creation-suite/` |
| Live build | github.io shell + `western-heart.pages.dev` — auto-synced on push to `main` |
| CI | `.github/workflows/` (20+ workflows) — see `PIPELINES.md` |
| Secret-scan config | `.gitleaks.toml` |
| Asset manifest (partial) | `TERABOX-MANIFEST.md` — see `INDUSTRY_STANDARD.md` row 9 |
| Existing task board | `docs/team/TASKBOARD.md` — this set's `BOARD.md` is the root claim board; the two must not contradict |
| This workshop set | `WORKSHOP.md`, `BOARD.md`, `WORK_QUEUE.md`, `PIPELINES.md`, `TOOLCHAIN.md`, `AGENT_WORKFLOW.md`, `INDUSTRY_STANDARD.md` |

## 3. Reading order for any new job

1. `HANDOFF.md` — what is done, what is stuck, what the goal is (check its date; it lags `main`).
2. `AGENTS.md` — the law. The Anti-Clobber Laws at the top are binding on every commit and merge.
3. `ASSET-PIPELINE.md` — before any model, rig, or animation work. Prove with renders you looked at.
4. This file, then `BOARD.md` (claim your work), `WORK_QUEUE.md` (what is next), `PIPELINES.md` and `TOOLCHAIN.md`.
5. `CHIMERA-BUILD.md` / `CANON.md` for the lane you are touching, before you touch it.

## 4. The boss's rules (apply to every job here)

- **The boss is the boss.** Direct, plain words, work and results first. Report what landed, with proof — never claim "done" without evidence you actually checked.
- **Stabilization before new features.** 19 conflicted and 18 failing PRs get triaged before anything new gets built. The queue in `WORK_QUEUE.md` is ordered that way on purpose.
- **Branch → PR → merge, always.** Never push work-in-progress to `main`. Merge it yourself when it is clean, green, and deletion-free — the boss does not merge by hand (Merge-It-Yourself Law, `AGENTS.md`). A red, conflicting, or lossy PR stays open with a comment naming the blocker.
- **Deletions are named, never silent.** The Anti-Clobber Laws exist because on 2026-10-17 a single commit deleted 54,456 files. Read the deletion list before every commit and every merge.
- **Credentials never get committed.** Run gitleaks before every push (`.gitleaks.toml` is in the repo). Secret names may be written; values may not. This repo is public — treat every file as published the moment it lands.
- **Real source only, pull-in-first.** Every part comes from the actual extracted source files and tools, wired up fully. No hand-tooled lookalikes, no guessed data (see the No-Guessing law in `AGENTS.md`).
- **Proof on screen.** Done means PLAYED, not pushed: tests run, a real fight started with the proof harness, and frames actually looked at (No Fast-and-Lazy Law).

## 5. How a job starts and ends

**Start:** read in the order above → check `BOARD.md` for active claims → add your claim row → take the top unblocked item from `WORK_QUEUE.md` (or the job the boss named) → cut a feature branch.

**End:** checks green (see `PIPELINES.md`) → PR opened with proof attached → merged only when it merges cleanly, CI is green, and the deletion list is empty → claim row on `BOARD.md` closed with the state you left behind → `HANDOFF.md` and `BUILD-LOG.md` updated in the same PR if the state of the game changed → work logged in `WORKLOG.md`.

If any step cannot be done, say which one, why, and what would unblock it. A named blocker with a next step is a result; silence is not.
