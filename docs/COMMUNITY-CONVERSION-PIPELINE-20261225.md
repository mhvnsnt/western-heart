# Western Heart — community already-converted pipeline (2026-12-25)

— Muse Cape

## Direct answer

Yes, mostly — and this is the fast route. The modding communities have
already built the hard extraction/decoding tools and, for many games, the
converted data/packages. What does **not** exist is one legal, complete,
already-converted roster pack for every retail game that can simply be
dropped in. The optimized pipeline is:

```text
owned readable install / provenance-recorded community export
  -> maintained community extractor/decoder
  -> canonical mesh/material/skeleton/clip/moveset graph
  -> bone-role map + FightingEngine retarget_bridge
  -> exact input/name/graph join (states/cancels/reactions/throws/targeting)
  -> Western Heart identity reskin
  -> FightingEngine character/stage bundle + validators
  -> headless every-input proof + owner eye verdict
```

No hand-tooling. No generic fallback move. Missing source bytes stay
`UNMAPPED` and named; they are never silently replaced by a wrong move.
That exact failure caused Pantera's wrong moves: 19 `UNMAPPED` slots fell
back generically; 11 were fixed by exact-name join to held Tekken 7 King
clips, 8 remain explicit pending Tekken 8 clip bytes.

## How FightingEngine helps (correction to the short answer)

FightingEngine is not a retail-game extractor, and it does not magically
know Tekken/SF6/etc. file formats. But the held 0.1.0 copy **does** ship
conversion machinery that must be used before anything is hand-built:

- `Tools/Blender/fightingengine_rig-0.11.1.zip` — Blender rig/import add-on
- `Runtime/bin/retarget_bridge.exe` + `inspect_retarget.exe` — retarget
  motions between skeletons and inspect the mapping
- `prepare_blender_character_pack.pyc`, `glb_asset.pyc`,
  `godot_bone_mapping.pyc`, `bone_roles.pyc`, reference-pose tools
- `motion_catalog.pyc` / `motion_library.pyc` — motion binding/library
- `collect_stage.pyc` / `stage_bundle.pyc` — arena packaging
- `check_game_roster.exe`, `check_stage_bundle.exe`,
  `check_match_playback.exe`, `headless_match.exe` — automated proof

Registry: `docs/FIGHTINGENGINE-TOOLS-REGISTRY.md`; file manifest:
`game/data/mugen3d/fightingengine-0.1.0-file-manifest.json` (4,149 files).
Honest limit: the extracted FightingEngine copy was not present in this
workspace at audit time and the build is Windows-first, so the Pantera
in-engine pilot is still owed. The tools are registered/held per manifest,
not yet proven end-to-end here.

## Denominator: 13 conversion routes

Machine registry + gate: `game/js/community-conversion-pipeline.js`,
`game/tests/community-conversion-pipeline.test.mjs`.

| Availability | Count | Meaning |
|---|---:|---|
| held | 5 | bytes/data already in Western Heart custody |
| downloadable | 3 | community/CC0 package can be pulled now |
| tool-only | 5 | converter exists; source bytes still required |
| **total** | **13** | |

Automation: **8/9 stages automatic** once source bytes exist. The one
non-automatic stage is source bytes themselves: a readable owned PC
install or a provenance-recorded community export. Everything after that —
extract/decode, canonicalize, bone-role map, retarget, moveset join, arena
bundle, identity reskin, proof gate — is a batch pipeline, not per-move
hand work.

### Held / downloadable now

- **Tekken 7/TTT2/T3** — graph 51/51 codes + large clip banks held; exact
  joins close most wrong-move fallbacks.
- **DOA5/6** — DOA6 bank 12,816 clips held; blocker is number→move map.
- **Urban Reign** — 944 motions held, 529 inputs wired at last board;
  blocker is name proof for 461.
- **AKI No Mercy/VPW2** — decoded grapple/clip banks + converter held.
- **Def Jam FFNY** — 10,734 files/style rows held; `.orl/.ord` motion
  decode is the blocker.
- **KayKit/Quaternius/CMU CC0** — downloadable ship-safe generic motion;
  never labelled as a named retail moveset.
- **Mixamo** — downloadable auto-rig/clips, packed-only shipping rule.
- **Community arenas** — case-by-case downloadable extracts exist (e.g.
  Xenoverse/SDBH Time Chamber FBX, BT3 complete extract); the newest-game
  stage (Sparking! ZERO Map006) has no standalone extract found.

### Tool-only: converter solved, bytes owed

- **Tekken 8** — frame data 43/43 chars / 6,676 moves held; meshes, clips,
  rigs, arenas, facial, voice bytes **0**. Community route: FModel
  pak/utoc/ucas + AES JSON, umodel T8 glTF all-weights, TKMovesets2
  moveset extract/import/edit, Polaris TKDataModLoader/Editor for
  `tkdata.bin`. Unlock: readable owned PC install or provenance-recorded
  community clip/rig export.
- **Street Fighter 6** — REE.PAK.Tool/RETool + file list, RE Mesh Editor /
  RE Asset Library in Blender, REFramework MMDK. Unlock: owned PC extract
  (Blanka/Charger/Kronos clips).
- **KOF XV** — Unreal FModel/umodel route. Unlock: owned PC extract
  (Iori/Deathfang).
- **VF5 R.E.V.O.** — Dragon Engine `.par` route, data-first. Unlock: owned
  PC install + clip decoder proof (Jeffry/Bannon).
- **Naruto Storm** — Unreal/community mod route. Unlock: owned PC extract
  (Kakashi/Koreshi).

## Why this is faster than the old estimate

The slow path was treating every fighter/move as a bespoke audit. The
community route batches by **source game**, not by move: one extractor run
produces the whole skeleton/clip/graph set; one bone-role map retargets
the whole bank; one exact-name/input join wires states, cancels,
reactions, throws and targeting; one headless pass proves every input.
Human time concentrates on the two things automation cannot invent:
source-byte access and owner eye verdicts.

## Rights / shipping rule

Retail rips are internal reference with provenance. Shippable output is
Western Heart identity, clean-room systems/frame logic, and licensed/CC0
material. FightingEngine editor/player/tools/installer are never
redistributed; only own reskins/templates/sample scripts ship.

## Next execution order

1. Pantera pilot through `retarget_bridge` + character pack + headless
   proof (proves the FightingEngine half end-to-end).
2. Batch held banks first: T7 exact joins, DOA number→move map, Urban
   Reign name proof, AKI retarget, Def Jam motion decode.
3. Owned-PC extract days for T8/SF6/KOF XV/VF5/Storm as installs land;
   each unlocks a whole route at once.
4. Arena bundles through `collect_stage`/`stage_bundle` + stage checker.

— Muse Cape
