## Owner instruction (verbatim quote)

Jay, 2026-11-15: "You can raise the cap man. Or use a second house. I don't really care whatever is easiest."

## Method the owner specified

Use whichever is easiest: raise the cap, or use a second house.

## Method actually used

Use whichever is easiest: raise the cap, or use a second house.

## Deviations (none / list, each with owner approval link)

None.

## Proof (paths to files, frames, test output)

The route picked is the second house, and it needs nothing new: the loader already falls through Worker first, local second, jsDelivr last, and jsDelivr serves any file under 20 MB straight from main. This PR packs the only 4 fighter models that had NO working source anywhere, so they join the jsDelivr-served set. No cap change, no new host, no credential, no paid tier.

Why not raise the cap: GitHub Pages publishes sites no larger than 1 GB, per GitHub's own limits doc (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). That is a hard platform limit, not our tool's number. Fitting all 32 Worker models (970 MB) plus the live shell (~1,050 MB after PR 1744) would need about 2 GB, so a higher cap in our deploy tool alone would produce a site GitHub refuses to publish. Compression-to-shell is also dead on the numbers: the 32 Worker models would have to shrink to 2.5 percent of their size to fit the 23.8 MB headroom left after PR 1744, and the best measured pack (King Tyrant, Draco plus WebP textures) only reaches 27 percent.

What was measured for the 4 broken files (Worker 404, jsDelivr 403 over 20 MB, not on the shell; all 4 downloads verified byte-identical to main by git blob SHA):

- menajerii default, 39,136,632 B to 13,659,760 B (65 percent cut, JPEG q93)
- gashadokuro default, 38,740,632 B to 18,600,856 B (52 percent cut, JPEG q85; q93 only reached 23.2 MB because its 4K color JPEG barely shrinks on re-encode, 6,556,496 B to 6,427,173 B)
- cain-elias default, 27,643,320 B to 16,373,968 B (41 percent cut, JPEG q93)
- King Tyrant attire 1, 25,398,208 B to 15,083,972 B (41 percent cut, JPEG q93)

Packing used the repo's own tools/deploy/fit_cdn_budget.py (PNG at or over 0.5 MB to JPEG q93, gltfpack -cc -kn -km -ke), decoding meshopt inputs first with tools/anim/gltf_codec.mjs. Geometry-only compression was measured first and is not the lever here: King Tyrant default Draco 26,108,816 B and meshopt 26,227,704 B from 26,682,804 B (about 2 percent); textures are the lever.

Verification, all measured:

- All 4 packed files pass gltf-transform validate with no errors, and keep their skins (JOINTS_0 and WEIGHTS_0 on every primitive).
- Blender 5.2 Cycles renders of original vs packed, viewed side by side, are identical for all 4 fighters (the proof frames are in this PR). Worst normal-angle error from the JPEG re-encode is 1.66 degrees mean and 7.79 degrees p99 (gashadokuro at q85); the other three are 1.23 degrees mean / 5.56 degrees p99 or better.
- The model-key-guard failure list goes from 335 entries on clean main to 321 with this change: the 4 changed keys now resolve, and the 321 left are pre-existing sparse-checkout gaps (every other fighter's file is absent from a sparse tree, the same on main). No key was added or removed and no roster model field changed, so the ownership chain is untouched.
- Originals are untouched; the new files sit beside them under a -cdn suffix, the same convention as the earlier thor and gyou packs.

Files in this PR:

- `roster/vixen/attires/attire1/model-rigged-noplane-cdn.glb`
- `roster/kuma/attires/attire1/source/gashadokuro-a1-rigged-cdn.glb`
- `roster/cain-elias/attires/attire1/model-rigged-cdn.glb`
- `roster/king-tyrant/attires/attire1/model-rigged-cdn.glb`
- `game/js/assets.js`
- `WORKLOG.md`
- `docs/proof/2026-11-15/cap-cdn-pack/menajerii-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/menajerii-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/gashadokuro-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/gashadokuro-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/cain-elias-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/cain-elias-packed.png`
- `docs/proof/2026-11-15/cap-cdn-pack/king-tyrant-attire1-original.png`
- `docs/proof/2026-11-15/cap-cdn-pack/king-tyrant-attire1-packed.png`

Packed-file SHA-256 checksums:

- `fd037c8c839c72c91f79d69c59b42e5b047922331217608a8a99df1381abb3d2`
- `d6a4866e38c4f0afdd1d80c016ff4013084970ab3c5fac7a159e2ace0c94ce56`
- `f669e371e1d073a5a76ea2c6415cc95c97aae8e4d353960c34b8779ec307a5d0`
- `b4dfcfee81fa9f16be957269d4ce7ae511db2ac1d6102460eb967740df311c40`

Base commit this branch builds on:

- `f4a6e2d101c25c3195f0ac64e9571fdd3e927ef5`

What still would not be on the shell after this change: the shell stays as PR 1744 leaves it (King Tyrant default plus Pantera snow-leopard ship on the next deploy; the 32 Worker models stay off the shell by design). The 38-entry R2 manifest gap also stands (files added since the October manifest, including all 26 Brutal Fist fighters): the bucket still does not serve them, and they load via jsDelivr or the shell instead. The manifest regen plus bucket upload is a separate follow-up and needs the owner's B2 write key. Live-fight proof for the 4 packed models is owed after merge plus deploy, since they only become loadable from jsDelivr once this lands on main.

Follow-up commit (same branch): the first CI run failed material-gate on menajerii only — the packed file carries the same 2 untextured clear eye shells (EyeMoisture-2 / Cornea-2, transmission 1, clearcoat 1, transparent by design) as the original, verified material-for-material, and the gate's owner outfit-rule exemption was keyed to the original URL only. The fix extends that exemption to the -cdn URL (tools/assets/material_gate.mjs, 2 entries, no other change). The other 3 packed models pass the gate as-is.

## Self-check: I verified the result against the literal instruction

- [x] The owner's instruction was "raise the cap or use a second house, whichever is easiest." The Pages 1 GB hard limit kills raise-the-cap, and the second house (jsDelivr, already wired) needed only the 4 broken models packed under its 20 MB file limit, so that is the easiest route that actually works, and this PR is exactly that change: 4 packed models plus the 5-line MODEL_URLS repoint, with proof.
