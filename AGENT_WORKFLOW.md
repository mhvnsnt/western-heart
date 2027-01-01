# AGENT WORKFLOW — how agents work in Western Heart

**Repo:** `mhvnsnt/western-heart` (PUBLIC) · **Purpose of this file:** the working method for any agent doing a job in this repo. It pulls this repo's own laws together in one place — it does not replace them. The binding texts are `AGENTS.md`, `HANDOFF.md`, `ASSET-PIPELINE.md`, and `docs/NO-DATA-LOSS-RULES.md`. · **Set up:** 2026-12-04

---

## 1. Before you touch anything

1. Read `HANDOFF.md` first — it is the pickup doc. Check its date against `main`'s head; it lagged eleven days behind at this writing (see `WORK_QUEUE.md` item #2), so verify its claims against `BUILD-LOG.md` and the PR Status Board (issue #1545).
2. Read `AGENTS.md` — in particular the Anti-Clobber Laws, the Integration Law, the Merge-It-Yourself Law, the No Fast-and-Lazy Law, and the Instruction Gate (data-source priority: Tekken 5/6/7/8/TTT2 first, Tekken 3 only as a logged last resort).
3. Read `WORKSHOP.md` and claim your work on `BOARD.md` — one row, before your first edit.
4. Take the job from `WORK_QUEUE.md` (top unblocked item) or the job the boss named. Resume from the stated next step — never restart, never re-derive finished work.
5. For model/rig/animation work, also read `ASSET-PIPELINE.md` and `docs/RULES_NO_GUESSING.md` **before** writing code. Most expensive mistakes in this repo come from skipping those.
6. Respect the standing lane ownership in `HANDOFF.md` (models/animations/promo: MoneyManBusch's lane, Pantera first). Do not collide with another lane's files.

## 2. The shape of every job

**Feature branch + PR for everything.** Never push work-in-progress to `main`. The repo's own rule (`HANDOFF.md` §4): "Branch → PR → merge, always. Never push to main directly. Add-only, zero-conflict PRs, no force pushes."

1. **Branch** from current `main`. Name it for the job (the repo's convention is visible in recent history: `feat/…`, `fix/…`, `ci/…`, dated).
2. **Build in small, finished steps.** Land work in the repo as it completes — nothing left only in temp or wipeable storage (the no-temp-storage law). Checkpoint as you go; the repo is the save.
3. **Run the gates for your lane** (see `PIPELINES.md` §3): `node --test game/tests/*.test.mjs`, the proof harness fight test with frames actually viewed, the material/rig guards when your work touches models, and gitleaks before push.
4. **Open the PR** with: what changed, what already-existing source/tool you pulled in (pull-in-first — never hand-build what extracted data or an existing kit already provides), the gate results, and proof for anything visual or playable (frames/stills you actually looked at, filed under `docs/proof/` as recent Pantera work does).
5. **Merge it yourself when — and only when — all of these are true:** GitHub says MERGEABLE, CI green (including `clobber-guard`, `deletion-guard`, `guard`, `instruction-gate`), the deletion list is empty, gitleaks clean, and the proof is attached. Never merge a draft or a PR the boss explicitly held. A red, conflicting, or lossy PR stays open with a comment naming the blocker.
6. **After merge:** verify the live build updated (deploy manifest check, as `BUILD-LOG.md` records), close your `BOARD.md` claim with the state you left, update `HANDOFF.md` in the same PR if the state of the game changed, add a `BUILD-LOG.md` entry, and log the work in `WORKLOG.md`.

## 3. Secrets and safety checks before every push

- **Run gitleaks before every push.** `.gitleaks.toml` is committed. No secrets, no personal info, ever — and remember this repo is **public**: anything committed is published.
- **Credentials never get committed.** An agent never writes a secret value into a file, a doc, a PR, or a chat report. Names of secrets may be written; values may not.
- **Private-build assets stay out.** `game/assets/private/` is git-ignored on purpose (third-party game assets for private builds). Never force-add anything from it.
- **Deletion check before every commit and every merge.** Read `git status` and the diff stat. Every deleted file must be one your task meant to delete. A deletion you cannot explain is a hard stop: do not commit, do not push, report what you found. (Anti-Clobber Laws, `AGENTS.md` — written after the 2026-10-17 wipe of 54,456 files in PR #221. The guard workflows enforce the same rule on PRs.)

## 4. Tree and history discipline

- **Own the tree.** Never `git add -A` or `git commit -a` in a working tree you did not fully populate yourself. Before committing, verify the tree is complete against the branch you started from.
- **No sparse-commit.** Never commit or push from a sparse or partial checkout; CI uses sparse checkouts to *test*, never to *write*.
- **No history rewriting.** No force-push, no rebase/amend of pushed work, no branch or asset deletion without a backup and the boss's approval (`docs/NO-DATA-LOSS-RULES.md`). Merges are merge commits.
- **Conflicts: keep both sides.** Resolve by keeping and integrating both sides' work — nothing lost, nothing clobbered. If keeping both sides is impossible, stop and name the conflict — do not pick a winner silently.
- **Canon is the boss's, checked before writing.** A canon rule exists only in his exact words. When his words conflict with recorded canon, check canon first and flag the mismatch in the moment — never propagate a slip, never invent a base character or guess a missing name (the Kevin rule, `HANDOFF.md` §4).

## 5. How to report to the boss

- **Plain, simple words.** Lead with what he can see: what changed in the game, what to open, what happens next. Keep code and file talk to the minority, and translate it when it is needed.
- **Proof, not process.** "Done" means there is evidence: a PR link, gate output, frames or stills actually viewed. No faked progress; UNKNOWN is never PASS.
- **Failures first and honestly.** If something is blocked, name the exact blocker, the exact error, and the one step that unblocks it. A blocker named early is useful; a blocker hidden behind a cheerful summary is not.
- **Log your workflow.** What you did, the tools and settings, and the file paths — in `WORKLOG.md`, `BUILD-LOG.md`, and your PR. The next agent resumes from your log, not from zero.
- **The boss's interests first:** his money, his time, and no advertising of unfinished games. Do exactly what was asked; when a request is ambiguous, ask instead of quietly swapping in a cheaper or placeholder approach — and if you do take a shortcut, say so in the open.


---

## RIGHT FIRST TIME — THE LAW (boss order, 2026-12-05)

`RIGHT_FIRST_TIME.md` in this folder is standing law over all work here: sources arrive perfect (damage is our pipeline's fault, never the source's), full-system checklist before starting and before presenting, nothing half-finished presented as done, no excuses — and pull proven tools/systems first (commercial-grade, open source, community reverse-engineered). Hand-tooling is allowed only when the boss asks for innovation, when the thing genuinely does not exist yet, or as glue between proven systems. Where a proven tool exists, a homemade substitute is a rule violation.


## Enforcement pack (boss's order, 2026-12-05)

The full pack lives in `law/` in this folder: the law itself
(`law/RIGHT_FIRST_TIME.md`), the mandatory handoff structure
(`law/HANDOFF_TEMPLATE.md`), the deliverables verifier
(`law/verify_deliverables.py`), and the CI workflow
(`law/enforcement.yml`, ready to copy into `.github/workflows/`).
Rules for every job in this project: handoffs follow
`law/HANDOFF_TEMPLATE.md`; deliverables must pass
`law/verify_deliverables.py` before they are presented as done.
