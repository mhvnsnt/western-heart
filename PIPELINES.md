# PIPELINES — how Western Heart is checked, built, and shipped

**Repo:** `mhvnsnt/western-heart` (PUBLIC) · **Purpose of this file:** every automated pipeline in the repo, what it actually does, and what a job must pass before it merges. Written from the workflow files as they exist on `main` at head `4b921582` (2026-12-04). · **Set up:** 2026-12-04

---

## 1. The workflow set (`.github/workflows/`)

20+ workflows were listed in the 2026-12-04 inventory. The ones verified by name:

| Workflow | What it is for |
|---|---|
| `clobber-guard.yml` | **Required check.** Blocks PRs that would clobber/delete work (Anti-Clobber Laws) |
| `deletion-guard.yml` | **Required check.** Blocks unexplained deletions |
| `no-deletion-guard.yml` | Second deletion guard layer |
| `merge-tree-guard.yml` | Guards the merge result tree, not just the branch |
| `pr-safety-guard.yml` | General PR safety checks |
| `instruction-gate.yml` | **Required check.** Enforces the Instruction Gate (data-source priority law in `AGENTS.md`) |
| `game-checks.yml` | The game test pipeline — rig guard, unit tests, phone tap test, material gate (see §2) |
| `coverage-guard.yml` | Coverage guard for wired content |
| `canon-names.yml` | Canon naming checks (`CANON.md` / `RENAME-MAP.md` discipline) |
| `asset-pipeline.yml` | Asset pipeline checks (`ASSET-PIPELINE.md`) |
| `gltfpack-budget.yml` | GLB size/budget gate for packed models |
| `t7-roster-check.yml` | Tekken 7 roster data checks |
| `t7-fighter-parity.yml` | Fighter parity against the T7 source data (read-only; wires nothing) |
| `lane-c-t7-extract-king.yml` | Lane C extraction job for King (Pantera's source) |
| `pr-status-board.yml` | Regenerates the PR Status Board (issue #1545) |
| `reassemble-library-index.yml` | Rebuilds the library index |
| `deploy-ghpages-shell.yml` | Deploys the github.io shell (live build) |
| `deploy-cloudflare-pages.yml` | Deploys to `western-heart.pages.dev` (live build) |
| `build-itch-zip.yml` | Builds the itch.io zip package |

Required checks on `main`, per the PR Status Board: **`clobber-guard`, `deletion-guard`, `guard`, `instruction-gate`**.

## 2. The game test pipeline (`game-checks.yml`, read in full 2026-12-04)

Four jobs, all on pull requests to `main`:

1. **rig-guard** — fails a PR that removes ANY model key from `MODEL_URLS` in `game/js/assets.js` (a removed key deletes a wired model). Runs the guard's own unit tests first (`tools/rig-guard`), then compares head against the fork point.
2. **game-unit-tests** — runs every `test/*.test.mjs` with Node on a sparse checkout.
3. **menu-touch-e2e** — Playwright phone tap test (touch, 390×844): every menu item tappable even if a boot module fails, and menu → select → stage → fight must complete. Screenshots uploaded as an artifact either way.
4. **material-gate** — every `MODEL_URLS` model must pass `game/js/material-resolve.js` (no missing, placeholder, or exporter-default materials) or be listed in the generated quarantine `game/js/material-status.js`, which keeps it out of select + fight.

## 3. Local gates an agent runs before opening a PR

From the No Fast-and-Lazy Law in `AGENTS.md` — done means PLAYED, not pushed:

1. Sync to latest `main`; surgical edits only; read your own diff **and deletion list**.
2. `node --test game/tests/*.test.mjs` — the game test suite.
3. Start a real fight: `tools/proof-harness/fight.mjs` must reach `"round":"fight"` with no `[pageerror]`. Look at the frames.
4. For model/animation work: the `ASSET-PIPELINE.md` proof rules — renders you actually looked at.
5. Run gitleaks before every push (`.gitleaks.toml` is committed; `AGENTS.md` makes the scan a standing rule).
6. Put the proof you viewed in the PR.

## 4. How a release / live update happens

- **Live build:** every push to `main` updates the live, testable, and deployable builds automatically (Live-Build Sync law, `HANDOFF.md`): the github.io shell via `deploy-ghpages-shell.yml` and `western-heart.pages.dev` via `deploy-cloudflare-pages.yml`. `BUILD-LOG.md` records deploy-manifest verification after merges (e.g. the 2026-12-04 Pantera throws merge verified against `western-heart.pages.dev/deploy-manifest.json`).
- **itch.io:** `build-itch-zip.yml` builds the downloadable zip.
- **Tagged releases exist but are ad hoc** — `HANDOFF.md` names two from 2026-11-22 (`doa6-gtainside-ifp-20261122`, `vf5-dural-xps-v1`). There is no single versioned release pipeline for the game itself; see `INDUSTRY_STANDARD.md` row 7.

## 5. The merge gate (all must be true)

1. GitHub says the PR is **MERGEABLE** (no conflicts).
2. **CI green** — including the four required checks in §1.
3. **Deletion list empty** (or every deletion named, intended, and allowed by the guards).
4. **Gitleaks clean.**
5. **Proof attached** for anything visual or playable (§3).

All five true → merge it yourself (Merge-It-Yourself Law). Any one false → the PR stays open with a comment naming the blocker. Never merge blind, never merge a draft, never merge a PR the boss explicitly held.
