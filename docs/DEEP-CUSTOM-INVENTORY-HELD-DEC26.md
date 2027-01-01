# Western Heart deep customization — inventory already in hand (Dec 26, 2026)

Read-only plain-text inventory (docs/JSON/JS text viewed, no code/tests/git run
in any clone). Counts below are as recorded in the named files; percentages
carry their denominators. — Muse Fringe

## 1. Tekken moves / clips wired

- **Tekken graph bases: 50/50 = 100%** distinct T7 source characters gated
  (denominator 50 overlay fighters; 51 codes incl. lee-graph variant).
  Source: `wh-lane1-dec26/repo/docs/TEKKEN7-UNWIRED15-BAKE-2026-12-22.md`.
- **Wired 36/50 (72%) → 50/50 (100%)** Dec 26: 15 alt/template banks,
  **1,378 moves, 889 clips, 0 skipped**, shards verified on main.
  Source: `wh-deepcustom-dec26/repo/AGENT_COMMS.md` line 60
  (doc `docs/TEKKEN-FE-SF6-T8-LANE5-DEC26-2026.md`, tests 15/15 recorded).
- **T7 unwired-15 bake: 15/15 characters baked and gated (100%)** —
  **33,071 graph moves**, reachable unique clips 9,274,
  **baked 9,272/9,274 = 99.98%** (745,766 frames at 60 Hz), throw pairs
  106 (105 with contacts, 1 release), throw clips 465. Two clips
  quarantined by name (kzm `rotsm_534`, knm `motbin_429`), never hand-tooled.
  All-wave graph clips: 22,863 + 9,272 = **32,135 baked**.
  WH fighter assignment for the 15 was owner-owed at bake time; the Dec 26
  50/50 wiring above is as template/alt banks, not invented WH assignment.
  Staging: `wh-unwired15-bake-dec22/`, `wh-tekken50-dec23/`.

## 2. Frame data (held, in repo/pack)

- **Tekken 8: 43/43 characters (100%), 6,676 moves** (wavu CC0), plus
  Generic movelist 48 moves; refreshed snapshot 44 files / 6,729 moves
  verified in staging. 8 T8 clip-maps held.
- **Street Fighter 6: 32 characters / 2,442 moves** landed
  `game/assets/anim/sf6/frame-data/` (33 files in the pack copy counted
  here, incl. index/notice), Blanka 85 moves, **475 Blanka animation
  names** (`blanka-animation-names.json`, 5LP = ATK_5LP = hex 0600),
  Charger spec with hex IDs (`CHARGER-SF6-SPEC.json`).
- **17 tools pinned** (`tools/sf6-t8/TOOLS-REGISTRY.json`); staging clones
  in hand under `western-heart-sf6-t8-dec24/pull/` (MMDK, RE-Mesh-Editor,
  sf6-mod-viewer, TekkenMovesetExtractor, sf6-sensei, tekkendocs).
  Pack: `western-heart-sf6-t8-dec24/pack/docs/SF6-TEKKEN8-LEGIT-PULL-2026-12-24.md`.
- T8 systems registry: 43 characters (28 reskin hosts, 15 template banks),
  22 stages, 49 system items (`wh-t8-everything-dec23/docs/TEKKEN8-EVERYTHING-2026-12-23.md`).

## 3. FightMan shelf (Moveset Creator)

- **429/429 selectable (100% of the measured package)**: 11 attacks,
  75 states, 68 reactions, 154 commands, 121 animations/poses/motions.
  Shelved: `playable:false`, `rosterSelectable:false`; FightMan as host
  rejected, entries attach to a Western Heart character.
- Registry (names/paths/SHA-256 only, no sample binaries):
  `wh-fightman-shelf-dec25/staging/game/data/mugen3d/fightman-shelf-moveset-creator-registry.json`
  (same registry in `wh-lane2-dec26/staging/`), code
  `game/js/fightman-shelf-moveset-creator.js`, doc
  `docs/FIGHTMAN-SHELF-MOVESET-CREATOR-2026-12-25.md`.

## 4. Hit effects / auras (actual + was-unused, selectable)

- **9 selectable effects**: 4 actual in-match `.efkefc` (ToonHit, Light,
  Blow1, Cure1 = Soul Urge aura default) + 4 was-unused `.efkefc` now
  selectable (Arrow1, ToonWater, AlphaBlendTexture01, Curve01) + nebula
  dust kind. **85 fx files total** in `game/assets/fx/effekseer/`
  (8 `.efkefc` + Parts/Texture library, aura library parts labeled
  `playable:false`).
- Slots (Tekken 8 Character Customization > Effects): Hit Effect
  (11 options incl. actual/none), Aura (10), Trail (5), K.O. Effect (8);
  same picker in Character Creation and Moveset Creation, persisted
  per character `wh_hit_effects_actual_v1`. Procedural PR #2162 stays
  UNUSED_DO_NOT_USE — no invented effects.
- Files: `wh-hiteffects-selectable-dec25/staging/` and
  `wh-lane2-dec26/staging/` (`game/data/customization/hit-effects-selectable-registry.json`,
  `game/js/hit-effects-actual.js`, `game/js/creation-effects-picker.js`,
  `docs/HIT-EFFECTS-AURAS-SELECTABLE-2026-12-25.md`,
  `docs/LANE2-PICKER-HOST-CI-2026-12-26.md`); audit
  `wh-hiteffects-actual-dec25/HIT-EFFECTS-ACTUAL-AUDIT-2026-12-25.md`.
- **Tekken 8 effect assets held: 0** (see held-0 list).

## 5. Creation suite files (WH docs)

In `wh-lane1-dec26/repo/docs/` (full WH clone; `wh-deepcustom-dec26/repo/`
is root-only sparse, 32 entries, no docs/game tree):

- **6 `CREATION-*` docs**: CREATION-FLOW-MAP, CREATION-SUITE-PIPELINE,
  CREATION-SUITE-TOOL-WIRING-MAP, CREATION-SUITE-UI-SCHEMA-2026-10-21,
  CREATION-SUITE-UI-V2-2026-10-21, CREATION-SUITE-UNIFICATION-MAP.
- `docs/creation-suite/` 7 entries (DESIGN, GNM-HEAD, OWNER-DIRECTIVE,
  PARAMETRIC-BODY, T8-LAYOUT-RESEARCH + proof media),
  `docs/creation/` 2, `docs/customization/` 2, `docs/movesets/` 70+ docs.
- 3 creation-suite tests: face-textures, rig-adapter, templates
  (`test/creation-suite-*.test.mjs`).
- Catalog measured in CREATION-SUITE-UI-SCHEMA §6 (2026-10-21):
  indexed across teardown sources **25,784**; merged runtime catalog
  **7,791/25,784 = 30.2%**; mapped onto Tekken spine
  **5,574/7,791 = 71.5%**; UNMAPPED 2,217 (2,209 Def Jam unknown-family
  + 8 WMXIX palette); **equippable today 2,869/7,791 = 36.8%**
  (ready-mesh + ready-texture); preview-only 1,201; blocked 3,721.
  Sources: No Mercy 682 parts (303 mesh GLBs + 379 texture), WMXIX 1,477
  decoded textures + 992 `.ymg` geometry-blocked, Def Jam 2,624 CAW parts
  as POINTS pools (preview, not wearable meshes), T6 item names 9,440
  records (meshes 0), native WH libraries.
- Customization registries in staging: hit-effects selectable registry
  and FightMan registry (above); T8 everything/pull registries named in
  `wh-t8-everything-dec23` doc (`game/assets/anim/t8/T8-EVERYTHING-REGISTRY.json`,
  `T8-PULL-REGISTRY.json` — paths as recorded there).

## 6. Bannon / XXXSL customization taxonomy (adjacent, in hand)

- **WWE 2K26 move bank (Bannon): 7,098/14,999 records bound = 47.3%**
  (4,426/8,168 motions at the same recorded point);
  `bannon-moves-dec20b/AGENT_COMMS.md`. Earlier floor 342/14,999 (2.28%)
  in `bannon-anim15k-dec16/ANIM15K_LANE_2026-12-16.md` is superseded.
- XXXSL parts taxonomy: `docs/PARTS_TAXONOMY.md` + `docs/PARTS_CATALOGUE.md`
  are referenced as companion specs in
  `xxxsl-create-lane/CUSTOMIZATION_SYSTEM.md` (slot tree; filled from
  `parts_catalogue.json`) — the taxonomy file itself was **not found** in
  the inventoried staging dirs (maxdepth search of ~/workspace found no
  `PARTS_TAXONOMY*` file; `xxxsl-create-lane/repo/` listing empty/sparse).
  Recorded as referenced-not-located here, not claimed held.
- XXXSL held pieces registry: **8 held pieces** swappable with colourway
  slots (`xxxsl-customization-depth/CUSTOMIZATION_DEPTH_REPORT.md`,
  `pieces_registry.json`; same in `xxxsl-customization-systems/`).
  Creator buildout/customization-system docs present
  (`xxxsl-creator-buildout/`, `xxxsl-create-lane/`).

## 7. Held-0 list (exact, as recorded)

- **Tekken 8**: meshes 0 · animation clips 0 · arenas/ring geometry 0 ·
  audio 0 · UI/menu assets 0 · FX/effect assets 0. Held instead: frame
  data 43/43 chars / 6,676 moves, 8 clip-maps, 26 community moveset-data
  assets (GRE `t8-community-pieces-v1`, data only). Xbox Season 2 Ultimate
  owned, encrypted, not readable on this VM; Steam copy not owned.
  Route recorded Dec 24: Steam T8 $23.99 / SF6 $19.99 to Jan 4, no buy
  without owner money word.
- **Street Fighter 6**: clips 0 · mesh 0 · rig 0. Held instead: frame
  data 32 chars / 2,442 moves, 475 Blanka animation names, Charger spec,
  pinned extraction tools. SF6 ownership unknown on every platform.
- **WWE 2K (in WH creation suite)**: zero assets held, design only
  (CREATION-SUITE-UI-SCHEMA §2). Bannon's separate WWE 2K26 move-record
  bank is counted in §6 — records/clips bound there, not WH creation assets.
- **Mortal Kombat**: no MK meshes/clips/code found in the inventoried
  staging dirs or creation-suite docs searched — held 0 in this inventory's
  scope (not a claim about every corner of the workspace).
- **Def Jam: Fight for NY**: wearable meshes 0 — 2,624 CAW parts held as
  POINTS pools only (vertex order unproven, preview-only, 1,201 in the
  merged catalog; 2,209 unknown-family UNMAPPED). No Def Jam clips/code
  claimed; front-end chrome none (data subset only).
- **Tekken 6**: item names 9,440 records held as data; item meshes 0.
- Sweep recorded Dec 24: 0 `.motlist/.motbin/.anmbin/.pak/.ucas/.utoc/
  .mesh/.mdf2/.uasset` and 0 `esf015` files in SF6/T8 lanes or WH main
  (64,763-path tree checked then).

## 8. Percentages summary (with denominators)

| Item | Held/wired | % |
|---|---|---|
| Tekken graph bases gated | 50/50 | 100% |
| Tekken banks wired (Dec 26) | 50/50 (1,378 moves, 889 clips, 0 skipped) | 100% |
| T7 unwired-15 characters baked/gated | 15/15 | 100% |
| T7 unwired-15 clips baked | 9,272/9,274 | 99.98% |
| T8 frame-data characters | 43/43 | 100% |
| SF6 frame data | 32 chars / 2,442 moves (no fuller denominator recorded) | — |
| FightMan selectable | 429/429 | 100% |
| Hit effects selectable of held `.efkefc`+nebula | 9/9 (4 actual + 4 was-unused + 1 nebula) | 100% |
| Creation catalog merged of indexed | 7,791/25,784 | 30.2% |
| Creation catalog mapped to spine | 5,574/7,791 | 71.5% |
| Creation catalog equippable today | 2,869/7,791 | 36.8% |
| Bannon WWE 2K26 move records bound | 7,098/14,999 | 47.3% |
| T8/SF6 meshes, clips, FX | 0 held | 0% |

Owed/not claimed: in-menu picker mount + in-match visual proof of
was-unused effects + owner eye (lane 2 doc); owner WH assignment/eye for
unwired-15 reels; readable owned T8/SF6 PC copies for meshes/clips.

— Muse Fringe
