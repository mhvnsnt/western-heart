> Before touching any model, rig, or animation: read ASSET-PIPELINE.md. Prove with renders you looked at.

# CLAUDE.md — read this first (Claude Code loads it automatically)

> **PIPELINE LAW (2026-11-05):** `docs/PIPELINE-LAW.md` — OpenKumite v0.1.2 + FE public rules, WWE-style moveset templates, first-play camera/debris, Pantera = exact King T7. FE embargo until 2026-12-25. Do not touch Muse #1096 / `tools/auto_rig` unless Muse asks. Claim work on #866 with MoneyManBusch: prefix.


Also read and follow `AGENTS.md` (all crew laws apply to you).

> **Two newest owner laws (2026-11-29, in full in `AGENTS.md` + `docs/WORKING-LAWS.md`):** STUDY-REAL-GAMES-FIRST — study the real games before building anything, experience it like a human; REAL-LIKENESS — art shows actual likenesses of our fighters from the real models, never random AI people.

## Never strand work on your local disk (owner rule, 2026-10-23)
Your session can hit its usage limit at any moment. Work that is only on your disk is
work the owner and the other agents (Muse, Grok/MoneyManBusch, Repo Co Dev) cannot use.

1. **Push early and often.** Commit and push every finished piece immediately — one rig,
   one fix, one doc. Never batch 16 things and push at the end.
2. **Commit the tool, not just the output.** Any script you use to generate or modify
   assets (rigging, limb isolation, retargeting, extraction) goes under `tools/`
   (e.g. `tools/auto_rig/`) in the same PR, so any agent can re-run it.
3. **Open the PR as soon as the first commit exists**, with the full PR template. Keep
   pushing to it.
4. **Merge rules:** merge only if it merges cleanly, every check is verified green via
   the Actions runs API (unreadable / 403 / timeout = fail), `--diff-filter=D` is empty,
   and nothing is frozen. No batch merges. Merge commits only; never force-push, rebase,
   amend pushed commits, or delete branches.
5. **On resume, before anything else:** push whatever is left over (the SessionStart hook
   already tries), then reconcile with other agents' branches via agent-ops `CLAIMS.md`
   and `TAG-TEAM.md`. If someone rebuilt your unpushed work meanwhile, keep both and
   compare; don't overwrite theirs.

## Autosave safety net (`.claude/settings.json` → `tools/agent/autosave.sh`)
Hooks run the autosave on `Stop` (end of every turn), `StopFailure` (turn killed by
rate/usage limit or API error), `PreCompact`, `SessionEnd`, and after `Write`/`Edit`
(debounced to once per 10 min). It:
- does nothing if the tree is clean; never runs mid-merge/rebase or in a sparse checkout;
- if you are on `main`/`gh-pages`, moves the work to a new `claude/autosave-<date>` branch;
- `git add -A` (respects `.gitignore`), **unstages every deletion**, skips files >100 MB
  unless LFS-tracked;
- runs `gitleaks protect --staged` (regex fallback if gitleaks is missing) and aborts on findings;
- commits `wip(autosave): <timestamp> [event]` as mhvnsnt and does a plain `git push` (never force);
- always exits 0 so it can't block you. Log: `.git/autosave.log`. Off switch: `AUTOSAVE_DISABLE=1`.

The autosave is a net, not the plan: still commit with real messages and open the PR yourself.

## Checkpoints: survive container restarts (`tools/agent/checkpoint.sh` + `restore.sh`)
A container restart resets the working tree to the last pushed commit AND wipes the session scratchpad
(2026-10-25: six lanes of uncommitted agent work were lost that way). The same hooks also run
`tools/agent/checkpoint.sh` (every 5 min while editing, every turn end, before compaction, at session end). It
pushes a backup commit to `<branch>-checkpoints` with the uncommitted repo work (`repo/wip.patch` +
`repo/untracked/`, even while HEAD is detached), the session scratchpad (files under 20 MB), and a manifest of
the big re-downloadable tools. It never touches the working tree or index, never force-pushes, and is
gitleaks-scanned. That ref is a backup: never merge or PR it. `tools/agent/restore.sh` runs at SessionStart: it
writes missing scratchpad files back, re-applies the uncommitted work only onto a clean tree at the same base
(never clobbers), and re-downloads Blender / the T3 research clone / node tools in the background. Off switch:
`CHECKPOINT_DISABLE=1`; logs `.git/checkpoint.log`, `.git/restore-*.log`.


## Complete Wiring Law (owner 2026-10-23)

Read `docs/rules/COMPLETE-WIRING-LAW.md` and `docs/tech/SYSTEMS-COVERAGE.md`. Push every system or ~30 min; backup branch before long jobs.


## Main protection law (2026-10-23, after PR #498)
main is branch-protected with required checks (pr-safety-guard, clobber-guard, deletion-guard, no-deletion-guard, instruction-gate), admins included. Never merge with pending or red checks, never resolve merges in a sparse checkout, never self-apply `owner-approved-deletion` / `owner-approved-stale`. Full rules: `docs/rules/MAIN-PROTECTION.md`.
## Handoff playbook (2026-10-23)
All agents (Claude Code, Muse, others): follow [docs/handoff/HOW-TO-WORK-LIKE-GROK.md](docs/handoff/HOW-TO-WORK-LIKE-GROK.md) and the lane table in [docs/handoff/HANDOFF-2026-10-23.md](docs/handoff/HANDOFF-2026-10-23.md).

Pull-in-first law (owner, Nov 27 2026): see AGENTS.md — never hand-tool or build from scratch what already exists; pull in complete existing work first.
