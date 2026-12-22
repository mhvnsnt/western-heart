# Byou / demonio bucket route — 2026-12-22 (lane 4)

Base: staging built on main `816a7769` (PR #1969), rebased cleanly onto main `decefbd4` (PR #1970, lane 3) for landing — lane 3 AGENT_COMMS/BOARD rows preserved, 0 deletions. Owner yes Dec 22 10:23 CST: land by PR (approval tap may re-ask owner). Owner direction Dec 22 recorded in
`AGENT_COMMS.md` / `BOARD.md` this lane: thumbs-up on the Pantera vs
Tobi smooth-proof direction; rigs to the Pantera standard; no
shortcuts/guessing; 60 Hz eye-check gate; pull all games legitimate,
decoded, honest held material only. Documented verbatim as given.

## Bucket references found in repo

- Remote base: private Backblaze B2 bucket `western-heart-assets`,
  served through Cloudflare Worker
  `https://western-heart-assets.mhvnsnt.workers.dev`
  (`game/js/asset-config.js`, live since 2026-10-31, CORS `*`).
- Loader order (`resolveAssetCandidates`): bundled models local-first;
  `OVER_CAP_REMOTE_FIRST` models Worker-first on the pages.dev full
  build (Cloudflare Pages 25 MiB per-file cap); otherwise Worker,
  local, jsDelivr (403 over 20 MB).
- Prior measurements: `docs/ARENA5-ROSTER-GATE-20261221.md`,
  `docs/ARENA-ROSTER-FINISH-20261221.md`, board item 7.

## Re-measured live 2026-12-22 (this lane)

| file | repo bytes | Worker (bucket) | pages.dev | GH Pages shell |
|---|---|---|---|---|
| `roster/byou/attires/attire1/model.glb` | 25,878,588 | **404** (missing) | 200 exact | 404 (not bundled) |
| `roster/demonio/attires/attire1/model.glb` | 28,717,952 | 206, 28,793,068 (**stale +75,116**) | 404 (over 25 MiB cap) | 200 exact, CORS `*` |

So before this lane: byou failed to load on the GH Pages shell
(Worker 404, local 404, jsDelivr 403 over 20 MB) and demonio loaded
the stale bucket bytes on pages.dev (remote-first over cap).

Exact-byte downloads verified this lane:
- byou from pages.dev: 25,878,588 B, sha256
  `dc5147e9ef5d25e8d890e85ea0efc5c730da3cc20b56dc1a907ea7296b1435a6`,
  GLB parses: 1 skin / 79 joints, 4 animations
  (Battle_Idle, Idle, Skill_01, Skill_03).
- demonio from GH Pages shell: 28,717,952 B, sha256
  `b1696d29454a720d2767e5f4fce6fae73798a49f54e8f32d38a74aeb143b3f33`,
  GLB parses: 1 skin / 73 joints, no embedded animations (game anim
  bank drives him, as before). Selectable 84/84 stands
  (`test/arena-roster-gate.test.mjs`, board item 7).

## Upload route determination (credential-free)

No credential-free bucket upload route exists today:
- No Backblaze B2 connector; Cloudflare connector not connected.
- GitHub Actions secrets hold only `CLOUDFLARE_ACCOUNT_ID`,
  `CLOUDFLARE_API_TOKEN`, `GEMINI_API_KEY` (names only, per
  `docs/ARENA5-ROSTER-GATE-20261221.md`) — no B2 key, so CI cannot
  re-upload either.
- No credential values were read, stored, or written anywhere.

Exact bucket uploads still owed once a B2 credential route exists
(owner-approved saved login / Actions secret, names only in repo):
`roster/byou/attires/attire1/model.glb` (25,878,588 B, sha256 above)
and `roster/demonio/attires/attire1/model.glb` (28,717,952 B, sha256
above) into `western-heart-assets`, then verify Worker 200 at exact
sizes and remove the exact-hosted map below.

## Workaround landed (repo-hosted exact bytes, loader update)

`EXACT_REPO_HOSTED` in `game/js/asset-config.js`: byou tries its
exact pages.dev copy first, demonio tries its exact GH Pages shell
copy first, on any host that does not already serve that exact copy
locally. Bucket/local/jsDelivr fallbacks all stay behind it. No
re-encode, no chunking, no quality change — the same repo bytes.
Guarded by `test/asset-config-exact-hosted.test.mjs`.

## Not claimed

In-game 60 Hz eye-check frames of byou/demonio: attempted under the
owner's Dec 22 10:23 CST yes (headless Chrome, local overlay serving
this lane's asset-config + exact GLBs over the 816a7769 checkout,
`__startFight('byou','demonio')`, 3 runs). Fight did not reach
intro/fight state in this session (title screen reached and
eye-checked; `__startFight` availability inconsistent under CPU
contention, p1/p2 never populated) — so no in-game byou/demonio
frames are claimed. The 60 Hz in-game capture stays owed under the
owner's Dec 22 gate, named, not faked. Selectable + rigged +
animated is proven at file/test/board level above.

## Madeline/Madelyn note (owner Dec 22 10:24 CST)

Owner: Madeline/Madelyn likely test rig not roster fighter.
Reclassification verification pending lane 1 evidence; the
'Madelyn base owner must name' blocker is not kept as an owner
blocker if lane 1 evidence removes it. Documented verbatim, no
deletion; board item 7 carries the same note.
