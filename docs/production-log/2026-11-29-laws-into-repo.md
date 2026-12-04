# 2026-11-29 — Laws into the repo (STUDY-REAL-GAMES-FIRST + REAL-LIKENESS)

Owner order 2026-11-29 ~11:22 CST: get the two new laws into the documents,
the workflows, the agent MDs, the handoff documents — into everything in the
repo that can actually do work.

## What landed (this lane)

- Root `AGENTS.md`: both laws appended in full.
- Root `CLAUDE.md`: one-line pointer to the laws (it already points at
  `AGENTS.md` for the operating manual — no second full copy).
- Root `HANDOFF.md`: section 8, short entry naming both laws, where they
  live, what the guards check.
- `docs/WORKING-LAWS.md` (new): the single index of owner laws in the repo
  — both laws in full + pointers to the law docs already here
  (`PIPELINE-LAW.md`, `MODEL-NO-GATE-LAWS.md`, `NO-DATA-LOSS-RULES.md`,
  `OBSOLETE-ORIGINALS-RULE.md`, `PER-CHARACTER-ISOLATION.md`).
- `docs/ART-PROVENANCE.md` (new): the provenance manifest the art guard
  checks. Starts empty on purpose — the 7 staged menu-art drafts have no
  rows yet because the hero is being redone from the real GLBs.
- `docs/REPO-MECHANISMS.md` (new): plain-language inventory of everything
  in the repo that actually does work — 21 workflows (19 existing + 2 new),
  handoff, tests, manifests, production log, PR template, branch protection
  (main protected with 4 required checks; `godwithin/wiring-20261126` NOT
  protected — owner decision, not this lane's call), release automation.
  Also records what does NOT exist: no CODEOWNERS, no issue templates.
- `.github/workflows/law-push-guard.yml` (new): FAILS any push/PR whose
  scripts pass a commit SHA as `base_tree` — the exact bug that gutted this
  branch on 2026-11-29. Three patterns: direct commit-SHA assignment,
  `$HEAD` fed into `base_tree`, `base_tree` from `sys.argv`.
- `.github/workflows/law-art-provenance.yml` (new): on PR, WARNS (does not
  fail — yet) when a new/changed image under `game/assets/` has no entry
  in `docs/ART-PROVENANCE.md` naming its source roster GLB/model. Scoped
  to files changed in the PR only; never trips on old art.

## Verification (live-tested vs syntax-only)

- Both workflows: YAML parses (`yaml.safe_load`).
- `law-push-guard` patterns: live-tested locally against known-buggy
  scripts (the 2026-11-29 idioms — all three patterns fire) and known-good
  scripts (tree-sha resolved inside the script, `commit["tree"]["sha"]` —
  no pattern fires). Comment-only mentions of `$HEAD` do not trip it.
- `law-art-provenance`: syntax-only — it cannot run meaningfully without a
  real pull request, and no Actions runner exists on this box. Its first
  real run is the next PR that touches `game/assets/`. Warn-only by design.
- `law-push-guard` was NOT run against the full branch checkout (the repo
  cannot be git-cloned on this box). Its first real run is the next push/PR.
  If it flags a script already in the repo, that script carries the bug and
  must be fixed, not exempted.

## Method note (for the next lane that pushes)

The direct `-f content=@file` blob upload makes an EMPTY blob, and `-f`
array syntax (`tree[0][path]=...`) 422s. Use the stdin-JSON pattern:
`printf '%s' "$JSON" | gh api ... --input -`. And `base_tree` is always a
TREE sha from the fresh tip — re-check the tip immediately before pushing,
because other lanes push concurrently.
