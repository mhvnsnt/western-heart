# Arena remaining 5 + roster dynamic gate — 2026-12-21 (board items 5 + 7)

Base: main `917a028` (PR #1956). Branch: `lane-arena5-roster-gate-20261221`.
Proof: `proof/arena5-roster-gate-20261221/` (living-room + beach-prop
renders, eye-checked). In-game capture and the dynamic gate `--all` run
are still owed — exact approval blocker below, no percentages faked.

## Arena: 44/49 → 49/49 real-asset wired

| stage | real asset landed | source |
|---|---|---|
| shrine | `game/assets/stages/eastern-mind/shrine/pano.png` (82,519 B, sha256 `b88f13ae…`) | Held Eastern Mind teardown bitmap `E_RM1_b000_580x326.png` (shrine room), same pano route as the other canon lands |
| tong-nou | `game/assets/stages/eastern-mind/tong-nou/pano.png` (89,355 B, sha256 `bb2eb48e…`) | Held prologue bitmap `D_ROCK_b000_580x326.png` (mountain-head island) on a wide pano shell (`panoRadius: 85`) behind the giant head, never occluding it |
| cape-jones-arena | `game/assets/stages/cape-house/living-room.glb` (1,572,980 B, sha256 `4e69e985…`) | Blender 4.0.2 GLB export of held `mhvnsnt/cape-jones:3d-assets/living_room.blend` (+ linked recliner library). Character body/cape/rig, cameras, lights, ceiling, exterior shell/trees excluded (Cape body alone was 1,757,946 tris / 123 MB export; room set is 1.6 MB). Recliner stays empty. Export script: `proof/arena5-roster-gate-20261221/export_room.py`. Builder scales the measured 7.2×3.1×8.7 m bbox to a 16-wide set, back wall z=-11 |
| cape-jones-halloween-beach | 5 prop GLBs in `game/assets/stages/cape-beach/` (lifeguard tower 332,684 B, stocked surfboard rack 306,120 B, beach umbrella 52,048 B, sand castle 230,704 B, longboard 67,032 B; sizes exact vs pack manifest) | 3dassets.dev "Beach Surf and Paddle Kit", CC0 1.0 Universal, direct CDN GLBs (assets 39429/39463/39456/39443/39414). Pack is AI-generated CC0 geometry — named plainly for owner verdict; Halloween layer (hooded figures, floating eyes, jack-o-lanterns, bats, locked dark-purple sky) unchanged on top. Procedural boards/castle hide when props load; per-prop failures are fail-loud |
| sunra | `glb: 'assets/stages/sunra/mars-sky.glb'` named on the def | Mars sky GLB (4,974,016 B, owner's Tripo pull decimated) + NASA-derived planet textures + T3 shell were already held and wired in the builder; the def carried no asset field, so preload and the 44/49 denominator missed it. Now counted and preloaded |

Arena denominator now: 49 unique, duplicates 0, fail-loud 11/11,
real-asset **49/49**, UR textures 6/6, NM darkness fixed, crowd sprites
on ring arenas. Not called 100% until the in-game capture below lands
and the owner eye-checks it.

## Roster: gate tool ready, `--all` run owed (approval blocker)

- Selectable 84/84, rigged+stance-proven 82/84 (unchanged).
- Bannon: king bank bound, bones 58; stance capture still owed.
- Madelyn: bones 170, stance unproven until the owner names her base.
  Exact blocker, not a code gap.
- Dynamic cleanliness: `tools/anim/roster_dynamic_gate.mjs --all` still
  not run — no clean % claimed.
- CI route built and staged: `tools/ci/roster-dynamic-gate.yml` (gate
  `--all` with sparse model expansion via `tools/anim/ci_sparse_models.mjs`,
  bannon clay stance capture, arena-assets regeneration, in-game capture
  of the 5 stages via `tools/proof-harness/arena5_capture.mjs`; each job
  commits its JSON/proof back to the lane branch). Installing it to
  `.github/workflows/` needs the owner's approval tap on the GitHub
  connector write (the `gh` token has no `workflow` scope; the approval
  card timed out 2026-12-21). Alternative: owner plain yes to run the
  checkout locally. Either approval unblocks gate + bannon stance +
  in-game capture in one run.

## Byou / demonio bucket (re-measured 2026-12-21)

- byou `roster/byou/attires/attire1/model.glb`: repo 25,878,588 B,
  Worker (bucket) **404** — bucket copy still missing.
- demonio `roster/demonio/attires/attire1/model.glb`: repo 28,717,952 B,
  bucket **28,793,068 B** — stale by +75,116 B, still served remote-first.
- Credentials route check: GitHub Actions secrets hold only
  `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `GEMINI_API_KEY`
  (names only) — no Backblaze B2 key, so the exact bucket re-upload
  cannot run from CI or this lane. Named exact: upload repo bytes to
  `roster/byou/attires/attire1/model.glb` and
  `roster/demonio/attires/attire1/model.glb` in `western-heart-assets`
  once a B2 credential route exists.

## Ranked next

1. Owner approval tap (workflow install) or plain yes (local checkout):
   run gate `--all`, fix named fails, bannon stance, in-game capture 5/5.
2. Owner names Madelyn's base → stance proof 84/84 path.
3. B2 credential route → byou + demonio bucket exact uploads.
4. Owner eye verdict: beach CC0 props (AI-generated pack) + living-room set.
