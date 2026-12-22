# Lane E — Arenas + modes finish (2026-12-21)

PARTIAL headline, shortfalls first:
1. **Urban Reign textures still 0/6 in game.** Decoder hunt exhausted and
   decoder built+self-tested (`tools/ur-stage-textures/`), atlas wiring in
   `stages.js`, but the atlas files themselves are NOT built: the 6 stage
   PPKs are held in repo (`teardown/urban-reign/ppks/stages/stage003.ppk`
   5,406,080 B, stage004 4,492,928 B, +028/029/030/031) and are not on this
   disk; the GitHub read connector hit HTTP 429 (hard stop, no retry) after
   listing them. Exact unblock: fetch the 6 PPKs + `stageNNN.vmd.json`
   files, run the tool per stage, join atlas cells to OBJ faces via the
   VMD per-mesh texture index, flip `texturesReady` in the atlas commit.
   No procedural texture substitute was shipped.
2. **No in-match visual proof this lane** (no live browser; local checkout
   execution-risk gate). Proof is census + unit tests + viewed lane-2
   frames. Viewed defect carried from lane-2 proof `06-nm-raw-crowd.png`:
   RAW arena geometry reads as red shards with no clean mat, crowd rows
   float above a dark bowl — arena visual quality is NOT clean yet.
3. **Match-type menu hook is lane B's** — exact hook documented in
   `game/js/match-rules.js` header; data + count-out system landed here.

## Arena census (measured, 49 public stages; +1 private T7 Mishima Dojo gated)
Full per-stage table: `proof/laneE-arenas-20261221/arena-census.json`.
- Tiers: Canon Lands 8, Cape Jones 2, Boss 1, Tekken Retro (T3) 15,
  Urban Reign 6, WWF No Mercy 17 = **49/49 unique ids**.
- Real-asset backed **44/49**: real-pano 6/8 canon (tree/plains/octagonal/
  helix/palace/phantom `pano-wh.png`, helix also Pink Narwhal GLB),
  T3 real OBJ + decoded atlas 15/15, UR real decoded OBJ 6/6,
  No Mercy real AKI GLB 17/17.
- Procedural-only **4/49**: shrine, tong-nou, cape-jones-arena,
  cape-jones-halloween-beach. Partial **1/49**: sunra (GLB sky + planet
  textures, gradient fallback).
- Textures wired: pano 6 + T3 atlas 15 + sunra planets = 22/49;
  vertex-colour only: No Mercy 17 (ROM colours) + UR 6 (textures 0/6);
  generated floor/sky: procedural 4.
- Crowd **11/49**, and 11/11 where held sprites fit: the 11 No Mercy ring
  arenas (`def.ropes`). The 6 backstage arenas (bar, boiler room, hallway,
  locker room, parking lot, lobby) have no crowd in the source game —
  `crowd:false` there is finished, not a gap. Canon/Cape/T3/UR/SunRa have
  no held crowd source that fits; adding No Mercy crowd there would invent
  it. Balcony sprite: only frame 1 held locally, frame 2 missing — not
  wired (would fail-loud every ring match).
- Lighting block (sky/fog/hemi/sun/rim/fill) **49/49**; no sky/lighting/
  colour values changed this lane.
- Fail-loud: 0 `console.warn` in stages.js, `stageAssetError` banner +
  `console.error` naming stage/kind/path (lane 2, kept). New: unclassified
  stage throws at registry build (`STAGE_COMPLETION` table + `stageCensus()`).

## Urban Reign decoder hunt (exhausted)
- Redux Editor (Jasonafex/urban-reign-redux, v0.6 2026-12-20): Windows
  portable exe, complete source not in repo, needs own USA ISO. The editor
  that produced the original export (`editor/meshes.py` + `toolnative`)
  is not in repo and not on this disk.
- QuickBMS PPK script (ResHax/ZenHAX, OAleex 2024-03-12): container
  extract/reimport only; reimport2 breaks structure; no texture decode.
- Noesis: Namco NUDP + TIM2 (Tekken 5 PS2) import; no UR PPK/VMD plugin.
- PCSX2 dumps / TexMaster HD pack (SCES-53688, 641 MB) / Redux HD
  textures: GS-hash replacement textures, no per-face assignment to the
  shipped OBJ — cannot texture these shells correctly.
- Built instead: `tools/ur-stage-textures/extract_ur_textures.py` — scans
  a held PPK for embedded TIM2 pictures, decodes 4/8-bit indexed
  (incl. CSM1 CLUT swizzle) + 16/24/32-bit direct, dedupes by hash, packs
  a shelf atlas + manifest with PPK offsets/UV cells. `--selftest` PASS
  (synthetic TIM2 fixture). Fail-loud exit 2 if a PPK contains no TIM2.

## Modes census (measured from modes.js MODE_LIST + startMode + mainmenu cards)
- Registry 11: arcade, versus, story, training, survival, timeattack,
  treasure, team, qombat, surge, trader. startMode branches 12 (registry
  + fightlab). Main-menu cards 19 (incl. episodes, heartmind, rankbattle,
  gallery, jukebox, replays, options, records) + online + customization
  screens in main.js.
- Tekken core families present **13/13** as code/screens: arcade, versus,
  practice/training, survival, time attack, team battle, treasure battle,
  ranked, online, customization, gallery, jukebox, replays. Not re-proven
  in-match this lane (see shortfall 2).
- Match types finished as data (`game/js/match-rules.js`, 6 types):
  tekken (DEFAULT — KO/rounds/health only), pinfall, submission,
  wrestling, cage (forces nm-cage), falls-anywhere. `rules.js` default
  `matchType:'tekken'`. Pin/submission/count-out can never run in the
  default match: `WrestlingMatch` is only constructed when opted in.
- **Count-out finished** (`wrestling-systems.js` 1.1.0): outside the rope
  line (ringHalf 3.95 on ring arenas) referee counts 1..10 at 1 s,
  re-enter resets, both out = double count-out draw, announcer slot
  `to-record-count-out` (owner voice — the one named voice gap), events
  `countTick`/`countOut`. Backstage/cage: no count-out by rule.
  Gate: `test/laneE-count-out.test.mjs` ALL PASS (incl. float-epsilon
  count timing fix found by the test).
- Exact menu/game hooks for lane B: `match-rules.js` header, steps 1-4
  (versus-setup segRow, modes _beginVersus opts, game.js ringHalf +
  tickCountOut + COUNT OUT banner). No lane-B files edited here.
- Banned-character check: no reference in any staged file (grep clean).

## Files staged
- `game/js/stages.js` — completion table, crowd fit, UR atlas wiring, census export
- `game/js/wrestling-systems.js` — count-out system
- `game/js/match-rules.js` — match-type data + exact lane-B hook
- `game/js/rules.js` — matchType default 'tekken'
- `tools/ur-stage-textures/extract_ur_textures.py` — UR TIM2 decoder/atlas
- `test/laneE-count-out.test.mjs` — count-out + match-type gate
- `proof/laneE-arenas-20261221/` — census JSON + test/tool logs
