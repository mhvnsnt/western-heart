# Western Heart — permanent textureless/stale model gate audit
— Muse Fringe, 2026-12-31

Base: `mhvnsnt/western-heart` main `b785d4b7e8a54b42efa81f2e3f373f6078755f1d`
(PR #2268 merged). Owner Dec 31: permanently fix for ALL models, never
again. This lane did not push/merge; coordinator lands one PR from
`patch/files/` (full copies mirroring repo paths) + `patch/diffs/`
(review diffs vs the base above). No old panels re-shown.

Method: `gh api` contents/raw text copies only (no full clone; repo is
~30 GB, disk 67%), material-gate CI artifact for PR #2268 head
(run 52934266704), GLB JSON-chunk streaming for every served
fighter/stage/weapon path (249 unique paths, JSON only, bodies not
downloaded), HEAD-only bucket size probe (see limits). No repo code
was executed; parsers/tests in this folder are this lane's.

## Verdict in one paragraph

PR #2268 fixed Ryusan's default path and nothing else permanently.
The old `isTexturelessCandidate()` accepted the **last** candidate
unconditionally, accepted **partial** strips (one textured eye mesh
saved a stripped body), rejected the 4 correctly-textureless
**donor-resolved** models, and did not exist at all on the
stage/part/weapon loaders. Unchecked bytes were written to the
48 h persistent cache **before** any verdict, stage preload cached
unchecked bucket bytes, and a cached bad candidate was refetched
instead of evicted. 184 fighter keys are remote-first
texture-expected with an unverified bucket copy. The patch replaces
colour-guessing with a generated expectation registry + one verdict
on every candidate on every loader, no last-candidate pass,
all-bad fails loud, cache only after verdict, poisoned cache purged.

## Exact counts (fighters)

| Measure | Count |
|---|---:|
| `MODEL_URLS` literal entries | 230 (duplicate `kronos`, same URL) |
| Served fighter keys (deduped) | **229** |
| Unique fighter paths | **214** |
| Default host (GH Pages shell/dev): local-first keys | **22** (18 paths, `SHELL_BUNDLED_MODELS`) |
| Default host: **remote-bucket-first keys** | **207** |
| Full-site host (western-heart.pages.dev): local-first | 200 |
| Full-site host: remote-first (`OVER_CAP_REMOTE_FIRST`) | **29 keys** (26 listed paths, 2 no longer served) |
| Texture-expected keys (repo file has base-colour-textured prims) | **210** |
| Donor-texture keys (in-file textureless, donor resolves) | 4 |
| Texture/donor total | **214 keys**; non-quarantined 206 keys / 191 paths |
| Vertex-colour-only keys | 9 (Doc Frank ×3 keys, T3-real ×6) |
| No-texture-other keys | 10 (4 donor, 5 quarantined, 1 Rin silhouette) |
| Material-gate overlay | pass 199, quarantined 13, runtime-tinted 10, donor 4, owner-outfit 2, silhouette 1 |
| Fighter paths >20 MiB (jsDelivr fallback 403s) | 79 unique paths |

Candidate order today: bundled `[local, bucket]` (bucket is last —
the hole), non-bundled default `[bucket, local, jsDelivr]`,
full-site `[local, bucket, jsDelivr]`, over-cap full-site
`[bucket, local, jsDelivr]`. Local 404s on the Pages shell for
non-bundled models, so the effective fallback for a rejected bucket
copy is jsDelivr only, and only under 20 MiB.

### At-risk stale-bucket keys: 184 keys / 173 unique paths

Definition: default-host remote-first, texture-expected or
donor-texture, not quarantined. Full list with repo/bucket/manifest
bytes: `audit/at-risk-keys.md` (+ `audit/fighter-rows.csv/.json`).

| Bucket HEAD state (size only, no hash proof) | Keys |
|---|---:|
| Size-divergent vs repo (unverified different copy serving) | 67 |
| Bucket 404 (falls to shell-404 + jsDelivr; >20 MiB = fail) | 8 |
| Unknown — probe incomplete (see limits) | 26 |
| Size-match, still no hash/texture proof | 83 |

Of the 184: 77 keys are >20 MiB (no jsDelivr rescue), 68 keys' paths
are absent from the bucket upload manifest. Proven stale-textureless:
Ryusan (`ryusan`, `ryusan-attire1`; bucket 2,121,260 B vs repo
3,268,096 B, still divergent at audit time — bucket refresh still
owed from PR #2268). Size-divergent is not proof of textureless
(some bucket copies are larger originals vs packed repo files, e.g.
cape-jones 86,192,130 B bucket vs 20,596,200 B repo) — it is proof
the served model is **not the audited repo model**, with no runtime
hash or texture check. That is the permanent hole.

Bucket manifest itself is stale: `tools/deploy/r2-upload-manifest.json`
is pinned to commit `346d22bd` (2026-10-26), 2,242 entries; only
148/214 fighter paths are in it, and 69 fighter keys' manifest bytes
differ from current repo bytes. Nothing at runtime consults it.

Bundled list drift: `SHELL_BUNDLED_MODELS` has 24 paths, only 18 are
served fighter paths. Six bundled files are no longer served
(`game/assets/models/pantera.glb`, cyborg-x attire1 `model-rigged.glb`,
dio `dio-a1-jade-god-rigged.glb`, pantera snow-leopard original,
yukihyo a2/a3 originals) — their refit/-cdn successors are **not**
bundled, so they load remote-first while the shell ships the old
files. Coordinator: refresh bundled list or accept remote-first with
the gate; do not hand-add without Pages-cap math.

Dynamic overrides the material gate does not audit:
`ATTIRE_CUSTOMIZATIONS` serves `baek-master-white` from
`roster/baek/attires/master-white/model-kevin-diff.glb`
(texture-expected, 35/35 textured prims) while the gate audits the
static URL. Private builds override `burger` to a private T7 rig.
Both are in the expectation registry / named here; private path
cannot be audited from the public repo.

## Every resolution path audited

1. **Fighters/select/fight** (`assets.js` `_loadOne`): cache → network
   per candidate, retry once, `_ingest` material gate. Select cards
   are portraits + readiness JSON; select preview/prefetch and fight
   load use this same path. Holes: last-candidate pass, partial
   strip, donor rejection, cache-before-verdict, cached-bad refetch
   of same candidate, `authoredFlat()` pale pass in `_ingest`
   (Ryusan's exact failure), retry of a deterministic textureless
   result. Patch fixes all; donor ingest now proves maps resolved.
2. **Stages/arenas** (`stages.js` via `loadGlbCandidates`): 27 GLB
   paths (5 literals incl. Mars sky, 17 No Mercy, 5 cape-beach).
   Classes: texture 3, vertex-colour 17 (No Mercy), authored-flat 6
   (cape-beach ×5 + living-room), private authored-flat 1 (Mishima
   Dojo, private-only untextured rip). **No texture check existed**;
   `preloadStage` cached the first (remote-first) candidate's bytes
   unchecked; stage OBJ cached before parse. Fail-loud banner
   (`stageAssetError`) already exists and now also fires on texture
   rejection. Pink-narwhal/liminal carry missing/placeholder prims
   alongside textured prims — expectation records that; candidate
   must keep its textured prims.
3. **Customization parts** (`customization-consumer.js` via
   `loadGlbCandidates`): 1,669 catalog entries / **1,636 unique
   GLB/GLTF paths** (registry 51, defjam 1,201, no-mercy 303,
   tekken5 80, tekken7 34, tekken6 0, wmxix 0 with a `glb` field),
   remote-first by default, **no texture check**, fail-silent per
   part (warn + skip). 1,515/1,636 paths are in the stale manifest.
   Patch: gated candidates, labelled `status.failed` + console.error,
   never attach white. Registry seed does not yet cover parts —
   see landing sequence (strict CI fails until regenerated).
4. **Weapons** (`weapons-inferno-field.js`): 7 props, all
   texture-expected, direct `loader.loadAsync(base + file)` — no
   candidates, no gate, no cache; caller caught and warned. Patch:
   `loadGlbCandidates` + labelled error surface in `game.js`.
5. **Cache**: Cache API `wh-assets-v1`, 48 h freshness, keyed by
   candidate URL (bucket/local/jsDelivr are separate entries — a
   poisoned bucket entry does not block a good local entry, but
   remote-first order hits it first every session). Patch: v2 name
   orphans v1, `_open` deletes v1, write only after verdict, evict
   on reject. Service worker (`game/sw.js`) caches shell HTML/CSS
   only, explicitly never GLBs; network-first, offline fallback —
   no model risk, old shell caches are not deleted on activate
   (noted, out of scope).
6. **Other GLB touches**: xray dataset meshes (geometry only,
   material replaced, fail-silent proxy — texture irrelevant);
   t3anims/roster stance JSON (not models); creation-parts-private
   (catalog filter only). No other `GLTFLoader` model path in
   `game/js` (219 files scanned).

Authored-flat legitimacy is real and must not break: living-room
(104 flat prims), cape-beach props, Rin silhouette, runtime-tinted
templates (9 paths/10 keys; they also carry 4 textured prims each —
losing all of them is a strip and now rejects), Doc Frank/T3/No
Mercy vertex colour, donor models. All pass **only** via explicit
registry kind. All-white `COLOR_0` does not count as colour.

## Patch delivered (`patch/files/`, mirroring repo paths)

- `game/js/texture-gate.js` (new): pure verdict module.
  Kinds: texture (min textured = ceil(authored/2), partial-strip
  guard), vertex-color (non-white COLOR_0), authored-flat,
  authored-silhouette, runtime-tinted, donor-texture, quarantined,
  unknown (textureless rejected, textured loads + registry gap named).
  `TextureGateError` all-candidates-failed, non-retryable.
- `game/js/model-texture-expectations.js` (new, generated seed):
  249 entries — texture 189, vertex-color 26, quarantined 13,
  runtime-tinted 9, authored-flat 7, donor-texture 4,
  authored-silhouette 1. Fighter/stage/weapon/override complete;
  parts pending regeneration (below).
- `game/js/asset-config.js`: `loadGlbCandidates` gated +
  `looksLikeModel` + divergent-copy warning; bundled candidates gain
  jsDelivr final candidate; `candidateKind()` export.
- `game/js/assets.js`: verdict on cache+network, evict poisoned
  cache, cache only after accept, no retry on texture gate, donor
  ingest proof, `isTexturelessCandidate` demoted to stats helper.
- `game/js/asset-cache.js`: v2 + legacy purge + `deleteCachedBuffer`.
- `game/js/stages.js`: preload never caches unchecked GLB bytes;
  OBJ parse before cache. (Builders inherit the gate via
  `loadGlbCandidates` + existing fail-loud banner.)
- `game/js/customization-consumer.js`: labelled part failures.
- `game/js/weapons-inferno-field.js` + `game/js/game.js`: gated props.
- `tools/assets/texture_gate.mjs` (new): generates/verifies the
  registry for **all** served surfaces incl. parts (git cat-file,
  sparse-safe); `--strict-manifest` fails on missing/divergent
  bucket manifest entries. Textureless without exemption or
  authored-flat prims generates `quarantined` — never blessed white.
- `test/texture-gate.test.mjs` (new, 7 tests), updated
  `test/ryusan-white-glow.test.mjs`, `test/model-response-guard.test.mjs`.
- `.github/workflows/game-checks.yml`: new `texture-gate` job
  (strict parts) beside material-gate; unit-test job picks the new
  test up automatically via `test/*.test.mjs`.

## Proof (`proof/`)

`proof/run-proof.sh` assembles audit base + patch overlay and runs
the tests standalone. `proof/test-output.txt`: **7/7 texture-gate,
ryusan PASS, 3/3 model-response-guard**. It shows Ryusan stale
bucket rejected → jsDelivr repo copy accepted; all-candidates-bad
throws `TextureGateError`; authored-flat/silhouette/donor/
vertex-colour/runtime-tinted accepted via registry.
`proof/old-vs-new.txt`: old logic ACCEPTS last-candidate stale and
partial strip; new gate REJECTS both, authored-flat still accepts.
`proof/strict-parts-expected-fail.txt`: strict-parts mode fails
1669/1669 part entries missing expectations — the intended CI
failure until the registry is regenerated with parts.

## Landing sequence for coordinator (one PR, in this order)

1. Apply `patch/files/` at main `b785d4b7` (or `patch/diffs/` if
   main moved; re-check contexts).
2. Run `node tools/assets/texture_gate.mjs --write` in a checkout
   that can cat-file part blobs; commit the regenerated registry
   (parts included). Review every generated `quarantined` part:
   textured fix or explicit exemption with note in the tool —
   do not bulk-bless.
3. Refresh the bucket copy of Ryusan (still stale) and regenerate
   `r2-upload-manifest.json`; then enable `--strict-manifest` in
   the workflow job. Until then divergent copies warn, texture
   verdict still protects rendering.
4. Refresh `SHELL_BUNDLED_MODELS` drift (6 unserved) with Pages-cap
   math, or leave remote-first under the gate.
5. In-engine re-proof + owner eye (Ryusan textured, one authored-flat
   stage, one donor fighter, one part) — not done in this lane,
   no panels shown here.

## Limits / blockers, exact

- Bucket HEAD probe: 249 paths → 183×200, 20×404, 45 connection-closed,
  1×429 (`roster/madelyn/attires/attire1/model.glb`). Per rate-limit
  rule the probe stopped and was not retried; 46 paths are
  unknown-state in the counts above. Size ≠ hash: no bucket copy is
  proven byte-identical to repo by this audit.
- Parts expectations not generated here: auditing 1,636 part GLBs
  needs repo blobs (CI `texture_gate.mjs --write` does it); seed
  registry + strict-fail proof delivered instead. Landing without
  step 2 would make textureless parts fail labelled (not white) —
  a visible regression, so step 2 is a merge gate.
- Private models (burger T7 rig, Mishima Dojo GLB, private parts)
  cannot be audited from the public repo; Mishima carries an
  explicit authored-flat exemption, burger inherits its public
  path expectation only in public builds.
- No in-engine proof, no bucket upload, no push/merge in this lane.

— Muse Fringe
