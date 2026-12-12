# Deploy record — main 528aeea8 → live (#1745 repoint ships)

- **Main:** 528aeea82db8c882eb10305e7f2b6c00659b6657 (PR #1745 merged by Jay)
- **Live branch:** gh-pages-m1-20261029
- **Previous live tip:** 6ebc4797628d64b33e177dd7e50f149ba141c33a (verified still tip before push; no race)
- **New live tip:** 02609c2ae00f51d964c9267f451960d3da10bc4d
- **Tool:** tools/deploy/deploy_api.py (API route, REPUBLISH.md §2), dry run then --push
- **Delta:** 1 updated (game/js/assets.js), 0 added, 0 removed; gone-from-main 0 (add/update-only, nothing removed, no force-push)
- **Bundled models SKIPPED (over cap, as instructed — cap NOT raised):** Yukihyo attire 2 (33,196,144 B, short 9,360,045 B), Yukihyo attire 3 (32,049,712 B, short 8,213,613 B)
- **Totals:** live was 1,049,905,705 B / 2,509 files → now 1,049,905,723 B / 2,509 files; headroom 23,836,101 B under the 1 GiB cap (1,073,741,824 B)
- **Module graph:** 161/161 resolved, 0 hard missing, same 3 warnings as Nov 8/10/15 runs
- **What shipped:** the #1745 MODEL_URLS repoint in game/js/assets.js — menajerii, gashadokuro, cain-elias and King Tyrant attire 1 now point at the packed -cdn files served from jsDelivr (under the 20 MB limit). The 4 -cdn GLBs themselves are NOT in the shell (they load from jsDelivr off main, by design); they were not added by the delta.

## Recovery notes (restart of the interrupted deploy)

- The previous deploy agent died in a runtime restart mid dry-run. Verified: it pushed nothing (exec log 0 bytes, no checkpoint); live stayed on f4a6e2d1.
- This run's FIRST dry-run attempt failed after ~7 min on disk quota (EDQUOT) mid-materialize — quota flaps; home writes were OK, then zero, then OK again. Its log was 0 bytes (buffered output never flushed), but it had already written delta.json: upd=[game/js/assets.js], add=[], new_total 1,049,905,725.
- Recovery: the dead agent's scratch survived in /tmp/deploy-528aeea8 with all 1,932 assembled files complete (incl. the new assets.js, 106,164 B). Rerunning the dry-run against that scratch skipped all 1,932 fetches and finished in 28 s. Quota was back up for the rerun.
- Dry-run dangling commit e04ebb035c11f2cec6f442f30e5cfd6702d59126; push commit 02609c2a (manifest built timestamp differs — expected).
- Logs: ~/workspace/western-heart-deploy/dryrun-528aeea8.log, push-528aeea8.log; scratch: /tmp/deploy-528aeea8 (ephemeral — do not rely on it surviving a restart) + ~/workspace/western-heart-deploy/scratch-528aeea8 (partial, 55 MB from the failed first attempt; safe to delete).
- Nothing merged, cap unchanged, main untouched.

## Live verification (direct curl, 2026-11-15 ~22:36 UTC)

- Pages build for 02609c2a: **built**, error null, updated 2026-11-15T22:36:43Z
- Served deploy-manifest.json: commit 528aeea8, files 2509, bytes 1049905723, built 2026-11-15T22:34:22Z
- Live game/js/assets.js (106,164 B) contains the -cdn repoint: king-tyrant-attire1 (L138), cain-elias (L228), menajerii + menajerii-attire1 (L539–540), gashadokuro (L567)
- https://mhvnsnt.github.io/western-heart/game/assets/models/king-tyrant.glb — **HTTP 200**, 26,682,804 B
- https://mhvnsnt.github.io/western-heart/roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb — **HTTP 200**, 7,434,348 B
- https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/king-tyrant/attires/attire1/model-rigged-cdn.glb — **HTTP 200**, 15,083,972 B
- https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/cain-elias/attires/attire1/model-rigged-cdn.glb — **HTTP 200**, 16,373,968 B
- https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/kuma/attires/attire1/source/gashadokuro-a1-rigged-cdn.glb — **HTTP 200**, 18,600,856 B
- https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/vixen/attires/attire1/model-rigged-noplane-cdn.glb — **HTTP 200**, 13,659,760 B

## Still owed (not this deploy)

- Live-fight proof for the 4 packed models (phone-size video) — they only became loadable via the repoint with this deploy.
- Yukihyo attires 2+3 still don't fit the shell (see SKIP lines above) — unchanged from the f4a6e2d1 deploy.
