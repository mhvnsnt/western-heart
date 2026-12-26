# Western Heart — verify unverified 49 / broken 31 + FightingEngine import — 2026-12-25

— Muse Cape

## Direct answers

**Unverified 49: now structurally verified 49/49. Broken 31: root cause
corrected — they are NOT model-unresolved.** The Dec 24 bake audit parser
missed unquoted `MODEL_URLS` keys in `game/js/assets.js`, so 27 fighters
read as `modelUrl:null`. Fresh parse of main `assets.js` (226 MODEL_URLS) +
`roster-full.js` (84 id/model pairs, Madelyn test rig out = 83 fighters):

| Check (main, 2026-12-25) | Result |
|---|---|
| Model URL resolves | **83/83** (unverified 49/49, broken 31/31, Retsu/Kai 2/2, Rin 1/1) |
| File exists in repo, real size | **83/83** (0.47–33.4 MB) |
| GLB magic + JSON chunk parses | **83/83** |
| Skinned, joints ≥20 | **83/83** (20–521 joints) |
| TEXCOORD_0 + WEIGHTS_0 | **83/83** |
| TANGENT attribute | **0/83** — main models carry no tangents; three.js derivative tangents at runtime. Seam law fix queue: bake MikkTSpace tangents per approved/fixed model (Zui already baked in PR #2141 branch, not main assets) |
| GLB length < file size (1–3 trailing bytes) | 18/83 — loaders ignore; exporter hygiene fix, named per fighter in registry |
| Dynamic clean in-engine | **19/83 prior board, NOT re-proven this lane** |
| Bake allowed | Approved only. Structural pass ≠ owner approval ≠ bake |

Registry: `game/data/verify-clean-all.json` (per-fighter modelKey/url/
repoPath/size/structural/defect). Gate: `game/tests/verify-clean-all.test.mjs`.

**What is still actually wrong with the broken 31** is per-fighter in the
registry `defect` field: deep-refit fixes done but in-engine recapture owed
(Demonio/Diablo/Dio/Michiko/Slice/DocFrank/Charger/Dorowani/Deathfang),
spec-only (Phantom/Rave), owner calls (Scimitar hand verdict, Slice
requantize, Demonio devil trigger), missing clip bytes (Charger/Kronos SF6,
Koreshi Storm, Deathfang Iori), Burger Kusaregedo onto Burger body, Star
Christie 8/20 slots + row rebuild, Megami afro/lashes/CDN. None is a
missing model file.

**Clean all = dynamic in-engine proof, and that step is blocked honestly:**
a fresh clone failed the execution-risk check, so no repo code was run,
rendered, or edited from a checkout this lane (same blocker PR #2161 hit).
Getting 19/83 → 83/83 needs owner plain yes to process/run/render in a
clone, then per-fighter headed in-engine stance/move recapture + owner eye
verdict, fix-first for broken, bake only approved. Structural verification
above is the checked preparation for that wave — every model file is proven
present, skinned, UV/weighted, so recapture failures will be rig/animation
truth, not missing-file noise.

## FightingEngine — what was pulled/wired today (Dec 25), exact

FightingEngine 0.1.0 (Hanmin Cho) pulled today by Fringe, PR #2160 merged:
official `ssencho/FightingEngine-Releases` v0.1.0 installer 181,862,324 B,
SHA-256 matches published, NSIS extracted sandboxed, installer never run,
4,149 files held locally, **no binaries in repo** (license: commercial
games/templates/sample scripts allowed; editor/player/tools/installer NOT
redistributable). Held: 1 character FightMan (+blaze form, 158 states/
158 commands/113 poses/35 rules/11 attacks), 1 stage TrappedUnderIce,
1 screenpack, SDK 27 docs, Blender rig add-on GPL-3.0+. RETKON still held 0.
Wired in repo: `game/js/mugen3d-export.js` (`buildMugen3dPilotPackage`,
`buildFightingEngineRoster`, `buildReskinImportPlan`),
`game/data/mugen3d/fightingengine-0.1.0-registry.json` + 4,149-file
manifest, `tools/ci/mugen3d-export.test.mjs`. In-engine proof owed:
Windows-only build, Linux coming soon, Pantera pilot eye-check pending.

## How characters / movesets / arenas get into FightingEngine

Character package = one folder per fighter (MUGEN convention, confirmed):

```
Characters/<Name>/
  character.json     identity/settings entry
  fighter.json       skeleton-node model (NOT glTF/FBX in 0.1.0 sample)
  character.fedef    combat settings table (root_motion etc.)
  *.festate          states        *.fecmd   commands/inputs
  *.fepose           poses         *.ferules rules
  *.feanim/.femotion animation/motion text data
```

1. **Character:** create `Characters/<Name>/` with the files above. Model
   route is the Blender rig add-on (`fightingengine_rig-0.11.1.zip`,
   GPL-3.0+) exporting the skeleton-node `fighter.json`; there is no
   glTF/FBX import in the 0.1.0 sample, so Western Heart GLBs convert
   through Blender/add-on, they do not drop in as-is.
2. **Moveset:** author/copy `.festate` (states) + `.fecmd` (command
   inputs) + `.fepose`/`.feanim` (poses/motion) + `.ferules`, tune
   `character.fedef`. FightMan is the template base: movement preset,
   68 default reaction states, camera presets Duel/Follow-1P/Follow-2P,
   universal body/push shapes attach roster-wide. Owner rule: imported
   base keeps animations/moves, reskinned to Western Heart identity, or
   attaches to the WH character already carrying that moveset
   (`buildReskinImportPlan` encodes exactly this).
3. **Arena:** stage folder with `stage.json`; scene format
   `scene.json {schema:1, characters, rounds, stage_model, actors,
   combat_packages, arena:{half_x, half_z, floor_height, outline, edges,
   walls, floor_triangles}}` — floor/walls/outline/lighting/music hooks
   confirmed (A5). TrappedUnderIce is the format reference; WH arenas
   reskin/rebuild into that shape, not shipped as-is.
4. **Register:** add to `roster.json`
   `{match:{spawn_distance, rounds:{wins_required, ready_frames,
   time_limit_frames, result_frames, intro_frames}}, fighters:[{name,
   game, character, combat, portrait, portrait_large, forms}], stages:[]}`
   — `buildFightingEngineRoster()` in `game/js/mugen3d-export.js` already
   builds this exact shape from WH fighter entries.
5. **Ship:** File > Export Match Pack. Players need their own
   FightingEngine copy (license); WH match pack carries only own
   reskins/templates/sample scripts, never editor/player/installer.

Western Heart side stays the source of truth: roster/model/moveset/arena
data here, exported to FightingEngine packages; dynamic-clean gate at
Pantera standard + owner eye-check before roster rollout.

— Muse Cape
