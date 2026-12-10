# TOOLCHAIN — the tools Western Heart is built with

**Repo:** `mhvnsnt/western-heart` (PUBLIC) · **Purpose of this file:** what an agent needs installed, what each tool is for, and where the sharp edges are. Written from the repo as verified 2026-12-04. · **Set up:** 2026-12-04

---

## 1. The shape of the build

Western Heart is a **web game**: the game lives in `game/` as plain JavaScript, HTML, and CSS, served as a static site (github.io shell + Cloudflare Pages). There is **no root `package.json` and no root build step** — the two package files in the repo are `game/netplay/signaling/package.json` (the netplay signaling server) and `packages/creation-suite/package.json` (the creation suite). Tests run directly under Node (`.mjs`), and CI uses sparse checkouts of just the folders each job needs.

## 2. Core tools

| Tool | Used for | Notes |
|---|---|---|
| Node.js 20 | Running the game tests and tooling | CI pins `node-version: 20` (`game-checks.yml`, menu-touch job). Tests are plain `node <file>` / `node --test` — no test framework package |
| Python 3 | Rig guard, anim decode/bake tools, roster batch tools | `tools/rig-guard` tests run under `python3 -m unittest`; most `tools/anim/*.py` are Python |
| Playwright 1.64.1 + Chromium | Phone tap end-to-end test | Installed inside CI by the menu-touch job (`test/e2e/`); not a repo dependency |
| Three.js (vendored) | 3D rendering | Vendored in `game/vendor/` (`three.module.js`, addons) — not pulled from npm at build time |
| Jolt (vendored) | Physics | Vendored in `game/vendor/jolt` |
| Yuka (vendored) | Game AI utilities | Vendored in `game/vendor/yuka` |
| TKMovesets2 (community, GPL-3.0) | Native Tekken 7 moveset bake for the roster data wave | Per `BUILD-LOG.md` 2026-12-04: the community standard; the repo already holds all 57 T7 motbins it reads, so the full roster runs offline. Native harness in `tools/anim/tkmovesets2/` |
| UModel (UE Viewer) | Tekken 7 asset extraction | Working on Linux at `tekken7/tools/umodel_linux` (per `CHIMERA-BUILD.md`) |
| gitleaks | Secret scanning before every push | Config committed as `.gitleaks.toml`; the scan itself is a standing agent rule in `AGENTS.md` |
| GitHub Actions | All CI, deploys, and the PR status board | See `PIPELINES.md` |

## 3. Repo-local tools worth knowing

| Tool | What it does |
|---|---|
| `tools/proof-harness/fight.mjs` | Starts a real fight headlessly; a job's proof must reach `"round":"fight"` with no page errors (No Fast-and-Lazy Law) |
| `tools/rig-guard/` | Fails PRs that remove `MODEL_URLS` keys (wired models) |
| `tools/assets/material_gate.mjs` | The material gate: no missing/placeholder materials on any roster model |
| `tools/anim/` | The animation decode/bake lane: T7 graph import/bake, throw-pair export, DOA6 `.ifp` bank tool, chain-throw inventory |
| `tools/moveset-merge/` | Moveset slot fixes (e.g. `t7_throw_slot_fix.py`) |
| `tools/promo-capture/` | Parity harnesses (Pantera vs T7 King) and promo capture — the owner-focus deliverable lane |
| `tools/canon/`, `tools/portraits/` | Canon checks and portrait pipeline (used by CI sparse checkouts) |

## 4. Sharp edges (read before you run anything)

- **Private-build assets never enter the repo.** `.gitignore` excludes `game/assets/private/` — that is where private builds copy third-party game assets. This repo is public; if a file's source is a commercial game file, it does not get committed here in redistributable form. The boss's sale-status rule (`AGENTS.md`) governs what happens if that ever changes — only on his explicit word.
- **No root install.** Do not invent a root `npm install` step. The signaling server and the creation suite install inside their own folders; everything else runs as plain Node/Python.
- **Sparse checkouts are for CI, not for commits.** CI jobs check out sparse subsets to run fast. An agent committing from a sparse tree will silently delete what it cannot see (Anti-Clobber Laws). Always commit from a full tree.
- **Vendored libraries are the version.** `game/vendor/` is what ships. Upgrading Three/Jolt/Yuka is a deliberate PR with proof, never a side effect of another job.
- **The parity bar is numeric.** Pantera's T7 bake is checked against King's source data to within 1e-5 (comparator + report + test, per `BUILD-LOG.md`). "Looks right" is not the standard; the comparator is.
