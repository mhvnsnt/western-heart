# How this repo actually works — a plain-language inventory

Written for Real, no jargon. Every thing in this repo that DOES work — not
just sits there — and whether the repo already had it or this lane added it
on 2026-11-29. If something is missing, it says so plainly instead of
pretending it exists.

## 1. The robots that run on push and pull requests (GitHub Actions)

A workflow is a robot: when something happens (a push, a pull request, an
hour passing), GitHub runs it and it either passes or fails. Each one below
is read from its own file under `.github/workflows/` — name + what triggers
it. What each one checks inside is its own file's business; the one-liner
here is only what the name and trigger say.

- `asset-pipeline.yml` — runs the asset-pipeline checks on pull requests
  that touch assets. (Already here.)
- `build-itch-zip.yml` — builds the itch.io game zip. Run by hand.
  (Already here.)
- `canon-names.yml` — checks names against canon on pull requests.
  (Already here.)
- `clobber-guard.yml` — blocks pull requests that would clobber files on
  main. (Already here.)
- `coverage-guard.yml` — coverage checks on pull requests to main.
  (Already here.)
- `deletion-guard.yml` — blocks deletions on pull requests to main.
  (Already here.)
- `deploy-cloudflare-pages.yml` — puts the site live on Cloudflare Pages
  when main is pushed. (Already here.)
- `deploy-ghpages-shell.yml` — puts the GitHub Pages shell live when main
  is pushed. (Already here.)
- `game-checks.yml` (named "rig-guard") — rig checks on pull requests to
  main. (Already here.)
- `gltfpack-budget.yml` — checks GLB size budgets on pull requests to main.
  (Already here.)
- `instruction-gate.yml` — gates pull requests on instructions (opened,
  edited, synchronized, reopened, labeled, ready for review).
  (Already here.)
- `lane-c-t7-extract-king.yml` — a one-lane workflow for the Tekken 7 King
  extraction. Run by hand or on pull request. (Already here.)
- `merge-tree-guard.yml` — guards the merge tree when main is pushed.
  (Already here.)
- `no-deletion-guard.yml` — blocks deletions on pull requests.
  (Already here.)
- `pr-safety-guard.yml` — safety checks on pull requests to main.
  (Already here.)
- `pr-status-board.yml` — rebuilds the pull-request status board every
  hour, on a timer. (Already here.)
- `reassemble-library-index.yml` — reassembles the library index when its
  branch is pushed. (Already here.)
- `ui-sources.yml` — checks UI sources on pull requests. (Already here.)
- `wh-speed-quality.yml` — speed + quality gates on pull requests.
  (Already here.)
- `law-push-guard.yml` — **ADDED by this lane (2026-11-29).** Fails any
  push or pull request whose shell/Python scripts pass a COMMIT sha as
  `base_tree` to GitHub's create-tree call. That exact bug gutted this
  branch on 2026-11-29 (42 top-level entries down to 4, the whole game
  gone from the tip). `base_tree` must be a TREE sha. Grep-based,
  plain-language failure message.
- `law-art-provenance.yml` — **ADDED by this lane (2026-11-29).** On a
  pull request, lists every new/changed image under `game/assets/` and
  warns (does not fail — yet) when one has no entry in
  `docs/ART-PROVENANCE.md` naming the roster GLB/model it was rendered
  from. Old art with no manifest yet never trips it: only files changed
  in that pull request are checked.

What the robots CANNOT do: they cannot run on this box — they only run on
GitHub's runners when a push or pull request happens. Both new workflows
are syntax-checked (YAML parses) and their checks were tested locally
against known-buggy and known-good scripts (see
`docs/production-log/2026-11-29-laws-into-repo.md`). Their first real run
happens on the next push/pull request after merge.

## 2. The handoff document (HANDOFF.md, repo root)

One file that tells any agent picking up this repo what is going on, what is
done, what is next, and how to pick up without restarting finished work.
Rule inside it: after a merge, read back every payload file from main before
reporting it done — no sampling. (Already here; this lane added section 8.)

## 3. The tests (test/)

Real test files that run and pass or fail — hundreds of `.test.mjs` files
(combat, animation, arenas, canon sizing, jukebox, and more) plus the e2e
tests under `test/e2e/` (the God Within and menu-art flows). The `game-checks`
robot runs them on pull requests. (Already here.)

## 4. The manifests (lists with hashes that prove what is where)

- `portraits-manifest.json` — the portrait list. (Already here.)
- `TERABOX-MANIFEST.md` — what lives on TeraBox. (Already here.)
- `POSE-BLOCKERS.json`, `roster-integrate-MAP.json`, `RENAME-MAP.md` —
  mapping lists the lanes work from. (Already here.)
- `docs/ART-PROVENANCE.md` — **ADDED by this lane (2026-11-29).** One row
  per game image: image path, source roster GLB/model, how it was made.
  Starts empty on purpose: the 7 staged menu-art drafts have no rows yet
  because the hero is being redone from the real GLBs.

## 5. The production log (docs/production-log/)

Dated entries, one file per day/event: what was decided, delivered, or
corrected, and by whose order. This is the repo's memory — if it is not in
the production log, it did not happen as far as the repo knows.
(Already here; this lane added `2026-11-29-laws-into-repo.md`.)

## 6. The pull-request template (.github/pull_request_template.md)

Every new pull request opens with this form already filled in, so the
author states what changed and what was checked. (Already here.)

## 7. Branch protection (main is guarded, the working branch is not)

- `main`: PROTECTED (verified 2026-11-29). Admins are enforced. Four
  status checks must pass before anything lands: clobber-guard,
  deletion-guard, guard, instruction-gate.
- `godwithin/wiring-20261126`: NOT protected (verified 2026-11-29 — the
  API answers "Branch not protected"). That is how the gutting commits
  landed without anything stopping them. Protecting this branch is an
  owner decision — it is not this lane's call to change.
- No `CODEOWNERS` file exists in the repo (checked the root listing
  2026-11-29). No issue templates exist (`.github/` holds only the
  pull-request template, `scripts/`, and `workflows/`).

## 8. Release automation (big files go out as releases, not in git)

Big files (models, videos, game archives) do not go into git — they go out
as release assets, split into pieces under 100 MB with a manifest, hashes,
and verified reassembly. `build-itch-zip.yml` builds the itch.io zip.
(Already here — the mechanism; the lanes run it.)

## 9. Skills and playbooks (NOT in this repo)

Agent skills and playbooks live with the agent (its skill library), not in
this repo. Nothing to add here — but every lane's CHECKPOINT.md in its
workdir is the playbook for that lane's work, and the repo's `AGENTS.md`
is the standing operating manual all of them read.

## 10. The working laws (docs/WORKING-LAWS.md)

**ADDED by this lane (2026-11-29).** The single index of owner laws in
this repo: STUDY-REAL-GAMES-FIRST + REAL-LIKENESS in full, with pointers
to the other law docs already here (`docs/PIPELINE-LAW.md`,
`docs/MODEL-NO-GATE-LAWS.md`, `docs/NO-DATA-LOSS-RULES.md`,
`docs/OBSOLETE-ORIGINALS-RULE.md`, `docs/PER-CHARACTER-ISOLATION.md`)
and to the production-log origin records.
