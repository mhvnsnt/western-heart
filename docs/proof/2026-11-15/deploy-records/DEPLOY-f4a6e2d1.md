# Deploy record — main f4a6e2d1 → live (King Tyrant ships)

- **Main:** f4a6e2d101c25c3195f0ac64e9571fdd3e927ef5 (PR #1744 merged)
- **Live branch:** gh-pages-m1-20261029
- **Previous live tip:** 63c23d953fc83e0040a46b010662d178ebe88397 (verified still tip before push; no race)
- **New live tip:** 6ebc4797628d64b33e177dd7e50f149ba141c33a
- **Tool:** tools/deploy/deploy_api.py (API route, REPUBLISH.md §2), dry run then --push
- **Delta:** 29 updated, 47 added, 0 removed; gone-from-main 0 (add/update-only, nothing removed, no force-push)
- **Bundled models shipped:** game/assets/models/king-tyrant.glb (26,682,804 B), roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb (7,434,348 B)
- **Bundled models SKIPPED (over cap, as instructed — cap NOT raised):** Yukihyo attire 2 (33,196,144 B, short 9,360,023 B), Yukihyo attire 3 (32,049,712 B, short 8,213,591 B)
- **Totals:** live was 1,015,351,416 B / 2,462 files → now 1,049,905,705 B / 2,509 files; headroom 23,836,119 B under the 1 GiB cap (1,073,741,824 B)
- **Module graph:** 161/161 resolved, 0 hard missing, same 3 warnings as Nov 8/10 runs
- **Also shipped in this delta (other lanes' work):** T7 ganryu + paul banks (t7_ganryu / t7_paul, 34 files), t7/ganryu + t7/paul skeleton/stance JSONs, game/js/collision.js, hair-strands.js, region-normals.js, t7-graph-driver.js, t7-graph-input.js (+ their .test.mjs files)

## Live verification (direct curl, 2026-11-15 ~20:54 UTC)

- Pages build for 6ebc4797: **built**, error null, updated 2026-11-15T20:53:41Z
- Served deploy-manifest.json: commit f4a6e2d1, files 2509, bytes 1049905705, built 2026-11-15T20:51:37Z
- https://mhvnsnt.github.io/western-heart/game/assets/models/king-tyrant.glb — **HTTP 200**, Content-Type model/gltf-binary, Content-Length 26,682,804; first 12 bytes `67 6c 54 46 02 00 00 00 b4 25 97 01` = glTF v2, length 26,682,804 (was 404 before)
- https://mhvnsnt.github.io/western-heart/roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb — **HTTP 200**, full 7,434,348 B downloaded; first 12 bytes `67 6c 54 46 02 00 00 00 6c 70 71 00` = glTF v2, length 7,434,348

## Notes

- Dry-run dangling commit d684aff8; push commit 6ebc4797 (manifest built timestamp differs — expected).
- The fix clone pull took ~10 min (4862 commits behind, partial-clone fetch); the clone is a sparse checkout (1% of files) — the deploy tool was extracted from its object store (blob 0215640b) and runs API-only, no clone needed.
- Dry-run materialize took ~40 min (1,932 code files, one gh api call each); the push run reused the scratch dir (1,932 skipped) and finished in ~35 s.
- Logs: ~/workspace/western-heart-deploy/dryrun-f4a6e2d1.log, push-f4a6e2d1.log; scratch: ~/workspace/western-heart-deploy/scratch-f4a6e2d1 (296 MB, assembled code files — safe to delete after the next deploy reuses nothing from it; the push run already re-verified from it).
- Nothing merged, cap unchanged, main untouched.
