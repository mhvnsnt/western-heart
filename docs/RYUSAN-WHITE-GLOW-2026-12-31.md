# Ryusan white glow — root cause + fix — 2026-12-31
— Muse Fringe

Owner Dec 31, on the receiver/Ryusan in-engine proof video: "Why is
her texture missing? Why is she broken? Why is she glowing white?"

## Answer, exact
Her texture was missing because the game never loaded her textured
model. The loader tries the remote asset bucket FIRST for
non-bundled models (`game/js/asset-config.js`
resolveAssetCandidates), and the bucket copy of
`roster/mina-ashido/attires/attire1/model-rerig.glb` is a stale
textureless build:

- Bucket: 2,121,260 B, sha256 a2190a4b…, 0 images, 2 materials
  (`body`/`eyes`, flat pale baseColorFactor, no maps, no UVs).
- Repo main: 3,268,096 B, sha256 05b75341…, 7 embedded PNG
  textures, 6 textured materials.

She looked broken/glowing white because the repo model is 100%
texture-dependent for colour: baseColorFactor [1,1,1,1] and
COLOR_0 pure white on every vertex, emissive [0,0,0]. With the
stale textureless copy there is no colour left in the file — flat
pale silhouette, and stage bloom (strength 0.7) + charKey light
turn it into the white glow/halo in every proof frame, idle
included. Pantera normal in the same frames rules out scene
lighting. The capture script fetched the exact repo file into the
sparse CI checkout, but the game loader still preferred the bucket
— that is why the proof shipped white and was labelled "flash
effect, owner eye owed" instead of caught. That label was wrong.

## Fix (this PR)
1. `asset-config.js`: Ryusan's model added to SHELL_BUNDLED_MODELS
   (3.3 MB) — repo copy loads local-first, bucket only as fallback.
2. `assets.js`: `isTexturelessCandidate()` — a candidate GLB whose
   every mesh material has no base-colour map and no vertex colours
   is rejected and the loader falls through to the next candidate
   (cached and network paths). Last candidate always accepted; the
   material gate in `_ingest` remains the verdict. This protects
   every fighter from a stale textureless bucket copy, not just
   Ryusan. Note the material gate alone could not catch it:
   `authoredFlat()` passes pale flat colours as authored.
3. `test/ryusan-white-glow.test.mjs`: bundled + repo-first order +
   textureless predicate regression. PASS locally.

Still owed: bucket copy refresh to the 3,268,096 B repo file
(upload route/credentials), and in-engine re-proof frames showing
Ryusan textured (hosted CI capture) + owner eye. Board numbers do
not move on this doc.

— Muse Fringe



