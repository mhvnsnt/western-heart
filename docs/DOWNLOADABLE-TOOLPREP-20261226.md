# Downloadable route + tool-prep for the 10 tool-only routes (2026-12-26)

Context: PR #2189 denominator (18 routes: 7 held-partial, 1 downloadable,
10 tool-only-owned-PC, 0 complete legal converted packs) and PR #2188
(Tekken 8 universal fix). This lane executes the 1 downloadable route and
preps extractors/decoders for all 10 tool-only routes. Generic fallback is
banned: nothing here is labelled as a named retail moveset, and no
downloadable clip is assigned to a named fighter.

Registry: `game/data/downloadable-toolprep-20261226.json` ·
Gate: `game/js/downloadable-toolprep-20261226.js` ·
Test: `game/tests/downloadable-toolprep-20261226.test.mjs` ·
Fetch: `tools/downloadable-toolprep-20261226/fetch-cc0.mjs`

Note on names in game files: the canon-names gate bans source-game names in
`game/**` code/data, so three routes use coded ids there
(`wrestling-2k26`, `rgg-lad-judgment`, `kt-stance2`). Full names are in this
doc only. That same gate is why PR #2189 is red on canon-names.

## Downloadable route — pulled, with provenance/license

| Source | License (honest label) | Pulled / vendored | Bytes held in repo |
|---|---|---|---|
| KayKit Adventurers (Kay Lousberg) | CC0-1.0, LICENSE.txt vendored | sword_1handed glTF+bin+texture; Knight.glb (1 skin, **76 animations**, parsed) fetch-on-demand, pinned commit `672074b7…`, sha256 verified by fetch script | 31,399 vendored; Knight.glb 3,659,532 fetch-on-demand |
| Quaternius Ultimate Animated Character Pack | CC0-1.0 per pack page | `BaseCharacter.fbx` vendored from the 48,430,012-byte archive (sha256 `0295062c…`, matches published provenance); full zip fetch-on-demand | 1,488,428 vendored |
| CMU Graphics Lab Mocap | **Not CC0** — free for all uses, copy/modify/redistribute OK, include in sold products OK, **no direct resale even converted**; notice mocap.cs.cmu.edu / NSF EIA-0196217 | `143_23.bvh` vendored (815 frames @ 120 fps); boxing `13_17.bvh` fetch-on-demand | 621,290 vendored |
| Mixamo | Adobe royalty-free, **packed-only, not CC0** — raw files must not be redistributed as packs/templates/free raw; no ML training | **Nothing downloaded or committed.** Unlock: Adobe ID → FBX → pack into game build only. Fetch script refuses `mixamo`. | **0 raw bytes** |

Vendored total: **6 files, 2,141,117 bytes**, each size+sha256 checked by
the test. Ship-safe generic motion/rig fill only; `retailLabel:false`,
`assignedNamedMoveset:null` enforced by the gate.

## Tool-prep — 10 routes, all bytes held 0, unlock = readable owned PC install

No keys are recorded anywhere in this lane (the gate scans for long-hex /
AES-key patterns). Where a tool prompts for a key on the owned install, the
instruction is stop — the key is never written into this repo. No pirated
packs; every route starts from the owner's own readable PC install.

| # | Route | Engine | Prepped tools (version pinned 2026-12-26) | Command shape |
|---|---|---|---|---|
| 1 | Street Fighter 6 | RE Engine | REE.PAK.Tool Latest 2026-04-15; ree-pak-gui v0.7.1; RE Mesh Editor V0.66 (support ended); REE Content Editor v0.8.2; MMDK v1.0.8 | REE.Unpacker + Projects folder / ree-pak-gui export glTF/FBX; Blender import .mesh+.mdf2; MMDK dumps moveset dictionary |
| 2 | King of Fighters XV | UE4 | FModel nov-2026; umodel (unpinned) | FModel Add Undetected Game at Content/Paks; `umodel -export -path=… -out=…` |
| 3 | Virtua Fighter 5 R.E.V.O. | Dragon Engine 2.0 | ParManager/ParTool commit `35a5455f…`; yk_gmd_io + GMT loaders (unpinned) | `ParTool.exe list/extract <archive.par> <out> -r`; Blender .gmd/.gmt → FBX/glTF. Proof owed on the R.E.V.O. build itself |
| 4 | Naruto Ultimate Ninja Storm | **NUCC/XFBIN, not Unreal** (corrects PR #2189's UE4 listing — FModel/umodel would not open it) | NSC-Toolbox 2.1.2.1; CriPakTools + XFBIN Blender importer (unpinned) | Extract owned .cpk; NSC-Toolbox param .xfbin; Blender XFBIN import for skeleton/animation |
| 5 | WWE 2K26 | proprietary Cake pipeline | CakeView/CakeHook (Patreon-gated, unpinned); TheLab v0.16.0-beta; Gorilla Model Formatter 1.1.2 free (needs CakeView) | CakeView bake/extract vs owned Steam install. **Blocker:** no free full extractor found; $0 route today is TheLab + manual folders |
| 6 | Dragon Ball Sparking! ZERO | UE5.1 | umodel UE5.1 build (unpinned); FModel nov-2026 (morphs); SZModLib/StageAPI 1.2.6 | `umodel -export -game=ue5.1 -path=…/Content/Paks -out=…`; FModel for face morph targets (umodel drops them) |
| 7 | SoulCalibur VI | UE4.17 | FModel nov-2026; umodel (unpinned) | FModel at Content/Paks, UE4.17; umodel PSK/PSA/TGA |
| 8 | Mortal Kombat 1 / Injustice 2 | custom UE4.27 / UE3-era | umodel_acl_2.1; Gildor IJ2 tools (unpinned) | ACL build, game=Mortal Kombat, morphs off, PSK/TGA; IJ2 via umodel export |
| 9 | Yakuza / Like a Dragon + Judgment | Dragon Engine | ParManager/ParTool commit `35a5455f…`; yk_gmd_io + GMT loaders | `ParTool.exe extract chara/motion/stage .par`; Blender .gmd/.gmt → FBX/glTF |
| 10 | Nioh / Nioh 2 | Katana Engine | Project-G1M v1.8.2 (Noesis plugin); archive unpack step unpinned/proof owed | ProjectG1M.dll in Noesis plugins; open .g1m+.g1t+.g1a, export mesh + skeletal animation |

Full per-tool manifests (source URL, command, inputs, outputs) are in the
registry JSON; the gate fails if any manifest field is missing, if any
tool route claims bytes > 0, if Mixamo raw bytes appear, if CMU is labelled
CC0, or if a key-like value is recorded.

## Proof

- `node game/tests/downloadable-toolprep-20261226.test.mjs` →
  `PASS downloadable=4 toolRoutes=10 vendoredFiles=6 vendoredBytes=2141117 toolBytesHeld=0 mixamoRawBytes=0`
- KayKit Knight.glb parsed locally: 15 meshes, 1 skin, 76 animations.
- Quaternius archive sha256 matches the published provenance hash.
- CMU 143_23.bvh: HIERARCHY header, 815 frames, frame time 0.0083333.

## Honest remainder

- Tool routes: **0 game bytes held on all 10** — every one still needs the
  readable owned PC install named in the registry. Tool-prep is done;
  extraction is not, and is not claimed.
- WWE 2K26 full extraction additionally needs CakeView access (Patreon).
- Mixamo needs an Adobe ID session and stays packed-only forever.
- KayKit Knight.glb and the full Quaternius/CMU payloads are fetch-on-demand
  (hash-pinned), not vendored, to keep multi-MB binaries out of the repo.

Merge green-only, never past red. — Muse Cape
