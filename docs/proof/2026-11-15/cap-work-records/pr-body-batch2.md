## Owner instruction (verbatim quote)

"whichever one is the best option"

## Method the owner specified

Use whichever one is the best option.

## Method actually used

Use whichever one is the best option.

## Deviations (none / list, each with owner approval link)

None

## Proof (paths to files, frames, test output)

Jay asked (2026-11-15) for a way around the GitHub caps as the game keeps getting bigger, and picked whichever option is best. The pick is KEEP PACKING MODELS SMALL: free, proven by PR #1745, no new accounts, no migration, no cap change. Raising the cap is dead — GitHub Pages publishes sites no larger than 1 GB (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) — and Cloudflare Pages free still caps files at 25 MiB, which bites the biggest models, and would mean rebuilding the deploy pipeline. A second repo house stays the backup for when the shell itself fills.

This batch packs 5 more models under the 19,500,000 B jsDelivr budget (jsDelivr serves any file under 20 MB straight from main; the loader already falls through Worker → local → jsDelivr). Yukihyo attires 2+3 first — they were the ONLY models with no working source anywhere (skip in every deploy over the 1 GiB shell cap, jsDelivr 403 over 20 MB, not on the shell); then the next-largest Worker-dependent models, biggest-first. All 5 originals verified byte-identical to main by git blob SHA before packing, and are untouched in this PR.

- `roster/yukihyo/attires/attire2/source/yukihyo-a2-bobcat-pride-rigged-cdn.glb` — Yukihyo attire 2, 33,196,144 → 17,430,768 B (-47.5%, JPEG q85). Original blob deac50e24633612140168cbb8669d1c357b20b5b.
- `roster/yukihyo/attires/attire3/source/yukihyo-a3-tiger-king-rigged-cdn.glb` — Yukihyo attire 3, 32,049,712 → 17,184,168 B (-46.4%, JPEG q85). Original blob 28df1f1428497f0a8a2303c7a12cdd132bb263a3.
- `roster/dxmmii/attires/attire1/model-rigged-cdn.glb` — DXMMII, 43,394,464 → 17,741,924 B (-59.1%, JPEG q85). Original blob 3eea24c5e99aae591bab9db9cecefd2aa1833c19.
- `roster/parvati/attires/attire1/model-rigged-cdn.glb` — Megami, 42,298,953 → 17,528,996 B (-58.6%, JPEG q85, PNG ≥0.5 MB). Original blob d6fd234211b1fbe4713f7ee568dca771727888bf.
- `game/assets/models/cyborg-x-cdn.glb` — Cyborg-X, 41,346,180 → 8,343,724 B (-79.8%, JPEG q85, PNG ≥0.5 MB). Original blob fa96e1e61d0092c766c79c67fd59456b45e214c3.

Method: the repo's own `tools/deploy/fit_cdn_budget.py` (PNG ≥0.5 MB → JPEG q85, gltfpack -cc -kn -km -ke), decoding meshopt inputs first with `tools/anim/gltf_codec.mjs`. Batch 1 used q93 except gashadokuro (q85); this batch needed q85 throughout. Megami needed the PNG ≥0.5 MB threshold: the script's 1.0 MB default left 7,643,099 B of PNG in the pack (21,432,628 B total, over budget); the 0.5 MB threshold is the same one batch 1's PR records.

- `game/js/assets.js` — MODEL_URLS repoint, 6 keys: yukihyo-attire2, yukihyo-attire3, dxmmii-tripo, megami, megami-attire1, cyborg-x → the new -cdn files beside the untouched originals.
- `WORKLOG.md` — batch 2 entry appended after the batch 1 entry.
- `tools/assets/material_gate.mjs` — Megami's -cdn URL added to the owner outfit-rule exemption (same untextured classes as her original URL: EyeMoisture-3/-4, Cornea-2 clear shells; Torso-6 inner shell — verified material-for-material against the original; all 24_/25_ outfit materials stay textured, so the exemption's void condition does not trigger). The other 4 need no gate change (fully textured, material profiles identical original-vs-packed).

Validation (gltf-transform, skins kept, JOINTS_0/WEIGHTS_0): yukihyo-a2 1/1 primitives skinned, yukihyo-a3 1/1, dxmmii 1/1, cyborg-x 52/52, megami 26/30 — the same 4 rigid prims (headgear + hair strands) as her original, which has the identical 4. Megami's pack also fixes 7 source validation errors (clearcoatRoughnessFactor 1.45 out of range on 7 materials — gltfpack clamps them; the original fails gltf-transform validation, the pack reports no errors found). Worst normal-angle error from the JPEG re-encode: 2.17 degrees mean / 10.00 degrees p99 (megami q85 — the batch's worst; the other three with normal maps are 0.80 degrees mean / 6.44 degrees p99 or better; cyborg-x has no normal maps).

Blender 5.2 Cycles renders of original vs packed, viewed side by side — identical for all 5 (proof PNGs in this PR):
- `docs/proof/2026-11-15/cap-cdn-pack/yukihyo-a2-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/yukihyo-a2-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/yukihyo-a3-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/yukihyo-a3-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/dxmmii-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/dxmmii-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/megami-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/megami-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/cyborg-x-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/cyborg-x-packed.png`

Still broken after this PR (owed, not claimed): the remaining 26 Worker-dependent default models over 20 MB still load only from the Worker bucket; the next batch packs the biggest of those the same way. Live-fight proof for the 5 packed models is owed after merge + deploy (they only become loadable from jsDelivr once this lands on main). Yukihyo attires 2+3 become loadable for the first time anywhere. No cap change, no new host, no deletions in this PR.

## Self-check: I verified the result against the literal instruction

- [x] I verified the result against the literal instruction: Jay said use whichever option is best — the best option is keep packing models small (free, proven, no new accounts, no migration), and this PR packs the next 5 biggest models that had no working jsDelivr source under the 20 MB limit, with the originals untouched and the repoint + proof to match.
