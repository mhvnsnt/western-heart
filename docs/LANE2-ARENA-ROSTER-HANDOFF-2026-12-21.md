# Lane 2 (arena + roster) handoff — 2026-12-21

Base: main `1bbcf16`. Owner order: "Do all of them" (board items 5+7).
Tekken-base law noted: default match = Tekken KO/rounds/health; pin/submission
only as selectable match rules/types on top; grapple-type classification default.
No WH system deleted in this lane (dedupe removes a duplicate registration only;
OBJ files and the def.obj builder path stay). Tekken material rule noted: held
decoded material first, modding-community decrypted/decoded sources for gaps,
never raw retail files. Order of work noted: Tekken 7 material first, then
lanes in motion, other-game pulls after — the No Mercy crowd sprites below are
held decoded material already in repo, sequenced as landed proof, not a new pull.

## Done (measured)

1. **Fail-loud** (`game/js/stages.js`): 11/11 `console.warn` silent fallbacks
   removed (0 remain). Every builder asset failure now routes to
   `stageAssetError`: `console.error` `[WH][STAGE-ASSET-ERROR]`, on-screen red
   banner naming stage/kind/exact path, record on `window.__whStageAssetErrors`
   + `wh-stage-asset-error` event. Helix procedural blockout fallback deleted;
   T3 atlas failure keeps the real shell (vertex colors) with loud error, no
   tint cover; pano async load error now caught (was uncaught); unknown
   builder throws instead of silently building the shrine.
2. **No Mercy dedupe**: 66 registered stages → **49 unique** (17 No Mercy
   arenas once each, GLB tier canonical; OBJ tier registration retired, files
   kept). `STAGE_TIERS` no longer lists the duplicate `WRESTLING` tier.
   Verified by importing the registry: 49 total / 49 unique ids.
3. **Crowd**: held No Mercy ROM crowd sprites (2-frame rows from
   `teardown/wwf-no-mercy/textures/rom-corrected/misc/`, 28 files copied
   verbatim to `game/assets/stages/nomercy/crowd/`) wired as three animated
   sprite rows around the bowl on ring arenas (`def.ropes`, 11/17 No Mercy
   arenas; backstage rooms have no crowd by design). Missing sprite = fail-loud.
4. **Demonio attire1 404**: root cause measured — 28,793,068 B model over the
   Cloudflare Pages 25 MiB cap, bundled-list local-first candidate 404s before
   the Worker 200. `OVER_CAP_REMOTE_FIRST` in `game/js/asset-config.js`:
   remote-first on the full-site host only (26 measured Pages-404/Worker-200
   attire-1 models incl. demonio-a1, zen, king-tyrant, yukihyo a2/a3).
   Demonio first candidate now 200.
5. **Byou + Zen selectable**: byou portrait re-captured from his own Tripo
   lizard-spirit body (manifest `model: byou`, 79 bones, tekken-bank stance;
   was steve-fox) — the exact return condition in select-screen.js. Zen's
   portrait already matched attire-1 (`zen-attire1`, stance) and model loads
   (Worker 200, 29,237,496 B); no blocker was recorded. Both removed from
   `SELECT_HIDDEN`. Select proof: 84 cards + random, byou and zen present.
6. **Whole-roster gate (static, measured)**: 84/84 roster entries selectable;
   84/84 attire-1 model keys resolve and are reachable on live candidate
   hosts; 84/84 GLB headers parse with skin + ≥49 joints (range 49–521).
   23/84 had a first-candidate Pages 404 before fix 4 (all loaded via Worker).
   Dynamic crush/twist/handcuff/holes + facing==velocity per-fighter in-match
   measurement was NOT run for all 84 (headless swiftshader); do not claim it.

## Not done / exact missing material

- **Urban Reign textures 0/6 still**: stage textures are not decoded/held as
  images anywhere in repo (only UR character textures are). The export decoded
  135 textures for stage003 alone and discarded them; per-face texture
  assignment is not in the shipped OBJs. Missing exactly: (a) the Redux Editor
  `editor/meshes.py` + roster-lib `toolnative` decoder (not in repo, was on a
  local disk not present here), or (b) re-exported stage assets with texture
  atlas + face groups from `teardown/urban-reign/ppks/stages/stage{003,004,028,029,030,031}.ppk`
  (PPKs held). Builder is atlas-ready (`def.map`, fail-loud if set+missing).
- **Byou bucket copy**: `roster/byou/attires/attire1/model.glb` (25,878,588 B)
  is Pages-200 / Worker-404 — upload to the asset bucket so non-CF hosts load
  him without the Pages copy. Zen/demonio bucket copies verified 200.
- **Dynamic cleanliness gate**: needs in-match sampling per fighter (lane
  follow-up); static gate numbers above are the measured floor.

## Proof

- `proof/03b-char-select.png` — 84-card select grid (byou/zen in).
- `game/assets/portraits/byou.png` — re-captured portrait, viewed.
- `test/stage-fail-loud.test.mjs` — 5/5 pass.
- Registry import check: 49 stages / 49 unique / 17 No Mercy entries.
- Fail-loud unit check: simulated GLB 404 on helix-palace records
  `[WH][STAGE-ASSET-ERROR] stage=helix-palace kind=glb path=assets/stages/pink-narwhal/pink-narwhal.glb`.
