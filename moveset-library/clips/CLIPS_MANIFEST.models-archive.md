# Clips manifest — Models Resource / VG Resource + archive.org lane

Date: 2026-12-14. Characters: Dural + Jeffry McWild (Virtua Fighter), Bass Armstrong + Christie (Dead or Alive).
Files staged by this lane are prefixed `IA_` in `dural/ jeffry/ bass/ christie/` (other lanes share those folders; their files are not listed here).
No pirated game dumps/ROMs downloaded. No payment/account walls passed.

## Headline (honest)

- **Extracted 3D game animation clips found in this lane: ZERO for all four characters.**
  No FBX/DAE/SMD/VMD/BVH animation files, and no extracted VF/DOA motion data, exist in the Models Resource assets or archive.org community packs checked below.
- **Actual animation clips found: 1 pack, fan-made 2D** — Jeffry MUGEN character (210 actions in `Animation.air` + `Sprite.sff`). Fan-made, NOT extracted, NOT 3D.
- Everything else downloaded is **rigged/posed model only** (XPS mesh+rig, or raw model parts) — useful as a rig/body to animate onto, contains no clips.
- Models Resource downloads are **Cloudflare-blocked to curl (HTTP 403 challenge on every URL tried)**; asset pages were read via search/fetch, file lists/sizes below are from those pages, but the zips themselves were NOT downloaded in this lane. A live-browser lane can pull them (asset IDs listed).

## Downloaded files (archive.org)

Total this lane: **15 files, 378.27 MB** (dural 146.59 / jeffry 4.89 / bass 33.92 / christie 192.87 MB).
Files over 35 MB are flagged ⚠️>35MB and were not split.

### Dural
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| `dural/IA_vf5fs_dural.zip` ⚠️>35MB | VF5 Final Showdown Dural XPS model, 1 rigged mesh (`generic_item.mesh`/`.mesh.ascii`/`xps.xps`, **106 bones** verified in ascii header) + 60 PNG textures incl. glass/gold/metal/oil/stone variants | ZIP (xps, mesh, mesh.ascii, png) | https://archive.org/details/vf5fs_dural | 72.33 MB | Model with rig — NO animation clips |
| `dural/IA_vf5fs_dural.7z` ⚠️>35MB | Same-named VF5FS Dural XPS pack, 7z version (contents not listable here — no 7z tool on VM; magic bytes verified 7z) | 7z | https://archive.org/details/vf5fs_dural.7z | 74.26 MB | Model with rig (presumed duplicate/variant of above) — NO animation clips claimed |

### Jeffry McWild
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| `jeffry/IA_Jeffry_MUGEN_CVS-POTS_NexusGaming.zip` | MUGEN character "Jeffry (CVS/POTS)" by Nexus Gaming: `Animation.air` (**210 [Begin Action] entries**, verified), `Sprite.sff`, `Command.cmd`, 5×`.cns`, `Sound.snd`, 12 palettes, movelist (Rough Rage, Power Bomb Buster, Sky Trip, Crazy Rear Rush…) | ZIP (air, sff, cns, cmd, snd, act) | https://archive.org/details/jeffrycvspots | 4.89 MB | **Fan-made 2D animation clips** (sprite/MUGEN) — NOT extracted, NOT 3D |

No Jeffry 3D model/rig and no Jeffry 3D clips on archive.org (searches: `"Jeffry McWild"`, `title:(Jeffry)`, VF+XPS/MMD/Blender — only CG-portrait videos/manuals, game dumps [excluded], and the MUGEN pack above).

### Bass Armstrong
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| `bass/IA_Dead_or_Alive_2_Blender_Models.zip` | "Dead or Alive 2: Blender & Texture Packers" pack, all characters; Bass = `BAS00`–`BAS03` folders (302 entries of 5,843), raw `.bin` model parts (2,611) + PNG textures (3,072). No .blend/.fbx/.dae inside despite the name | ZIP (bin, png) | https://archive.org/details/dead-or-alive-2-blender-models | 33.92 MB | Extracted model parts — NO rig file, NO animation clips |

No Bass XPS/XNALara model and no Bass clips on archive.org (`bass AND (xps OR xnalara) AND (doa…)` = 0 results; `"Bass Armstrong"` = only playthrough videos + a DOA2 game dump [excluded]).
Checked and rejected for Bass/Christie: GMod DOA3 packs `doa_modelpack` (22.21 MB), `doa-ragdolls-for-gmod-10-v-1-1` (9.17 MB), `re-scaled-do-a-models` (78.40 MB) — inner `.mdl` lists are Kasumi/Ayane/Hayabusa only, **no Bass, no Christie**, so not downloaded.

### Christie
All model-with-rig (XPS), zero clips. 7z/rar contents not listable on this VM (no 7z/unrar tool); magic bytes verified, labelled by pack/filename convention only.

| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| `christie/IA_DOA5U_Christie_School_by_Zareef.7z` | DOA5U Christie School XPS model (inner file pulled from 1,306 MB mega pack; whole pack NOT downloaded) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 11.64 MB | Model with rig — NO clips |
| `christie/IA_DOA5_LR_Christie_Aquaplus_mashup_by_Zareef.7z` | DOA5LR Christie Aquaplus mashup XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 17.48 MB | Model with rig (mashup costume) — NO clips |
| `christie/IA_DOA5_LR_Christie_Falcom_mashup_by_Zareef.7z` | DOA5LR Christie Falcom mashup XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 16.05 MB | Model with rig (mashup costume) — NO clips |
| `christie/IA_DOA5_LR_Christie_Halloween_2016_by_Zareef.7z` | DOA5LR Christie Halloween 2016 XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 14.11 MB | Model with rig — NO clips |
| `christie/IA_DOA5_LR_Christie_Halloween_2017_by_Zareef.7z` | DOA5LR Christie Halloween 2017 XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 12.09 MB | Model with rig — NO clips |
| `christie/IA_DOA5_LR_Christie_Ninja_by_Zareef.7z` | DOA5LR Christie Ninja XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 14.69 MB | Model with rig — NO clips |
| `christie/IA_DOA5_LR_Christie_Showstoppers_encore_by_Zareef.7z` | DOA5LR Christie Showstoppers Encore XPS model (inner file, mega pack) | 7z | https://archive.org/details/dead-or-alive-5-lr-mega-models-pack | 13.39 MB | Model with rig — NO clips |
| `christie/IA_DOA5Infinite_Christie.rar` | DOA5 Infinite Christie model (inner `Christie.rar` pulled from 124.50 MB pack; whole pack NOT downloaded) | RAR | https://archive.org/details/dead-or-alive-5-infinite-3d-models | 2.86 MB | Model (rig presumed, unverified inside rar) — NO clips claimed |
| `christie/IA_generic-item.mesh_202412.zip` | "christie bikini DOA" XPS: 2 variants (Blood Moon Short, SSR Short), each `xps.xps` + `Generic_Item.mesh.ascii` + PNGs (48 files; item files re-zipped locally, IA has no single-file download for this item) | ZIP (xps, mesh.ascii, png) | https://archive.org/details/generic-item.mesh_202412 | 16.20 MB | Model with rig — NO clips |
| `christie/IA_generic-item.mesh_20260523.zip` ⚠️>35MB | "christie bikini xps": Bikini–Street Clothes, 4 hair variants, each xps+mesh.ascii+PNGs (136 files, re-zipped locally as above) | ZIP (xps, mesh.ascii, png) | https://archive.org/details/generic-item.mesh_20260523 | 36.34 MB | Model with rig — NO clips |
| `christie/IA_generic-item.mesh_20260523_1923.zip` ⚠️>35MB | "bikini peanut christie": Bikini–Peanut, 4 hair variants, each xps+mesh.ascii+PNGs (101 files, re-zipped locally as above) | ZIP (xps, mesh.ascii, png) | https://archive.org/details/generic-item.mesh_20260523_1923 | 38.03 MB | Model with rig — NO clips |

Mega-pack note: `dead-or-alive-5-lr-mega-models-pack` inner listing (192 entries) contains **no Bass** and no animation files; only the 7 Christie .7z above were pulled. `dead-or-alive-5-infinite-3d-models` likewise female-only, 1 Christie.rar.

## Models Resource / VG Resource — checked, NOT downloaded (Cloudflare 403 to curl)

Every asset below lists only model+texture files on its page — **none include animation files**. FBX/DAE assets may contain a skeleton (unverified, download blocked); OBJ assets have no rig. Pull via live browser if wanted.

### Dural
- VF5 Final Showdown (PS3) — asset 316408, 5.12 MB, obj/mtl/png (Dural + Dural Stone) — model, no rig/clips. https://models.spriters-resource.com/playstation_3/virtuafighter5finalshowdown/asset/316408/
  - VF5FS game page has exactly **1 asset** (this Dural) — no Jeffry, no other VF5 fighters. https://models.spriters-resource.com/playstation_3/virtuafighter5finalshowdown/
- Virtua Fighter (Sega 32X) — asset 616994, 23.69 KB, dae/obj/mtl/png — low-poly model. https://models.spriters-resource.com/sega_32x/virtuafighter/asset/616994/
- SEGA Superstars (PS2) — asset 602607, 322.25 KB, gltf/obj/mtl/bin/png — model. https://models.spriters-resource.com/playstation_2/segasuperstars/asset/602607/

### Jeffry McWild
- Virtua Fighter (Sega 32X) — asset 615441, 32.92 KB, dae/obj/mtl/png — low-poly model, the only Jeffry asset found. https://models.spriters-resource.com/sega_32x/virtuafighter/asset/615441/

### Bass Armstrong — all Dead or Alive 4 (Xbox 360), dae/fbx/png, by sutinoer
- Biker — asset 620376, 6.15 MB · Wrestler — 620377, 5.18 MB · Viking — 620378, 5.98 MB · Cowboy — 620383, 9.37 MB
- e.g. https://models.spriters-resource.com/xbox_360/deadoralive4/asset/620376/

### Christie — all Dead or Alive 4 (Xbox 360), dae/fbx/png, by sutinoer
- Biker (cri00) — asset 620323, 9.42 MB · Biker Club (cri01) — 620324, 8.83 MB · BDSM (cri04) — 620325, 10.67 MB · Leather Jacket (cri05) — 620326, 8.65 MB · White Jump Suit (cri06) — 620327, 11.11 MB
- e.g. https://www.models-resource.com/xbox_360/deadoralive4/asset/620325/

No DOA5/DOA6 model assets found on Models Resource (site search returns DOA4 models; DOA5LR/DOA6 appear only on Sounds Resource). No VF5 (non-Final-Showdown) fighter models found.

## archive.org searches run (community packs only; dumps/ROMs excluded)
`"Virtua Fighter" AND (animation OR models OR rip)`, `"Dead or Alive" AND (animation OR models)`, `Dural AND Virtua`, `"Jeffry McWild"`, `"Bass Armstrong"`, Christie+DOA+model, `"Virtua Fighter 5" model`, `"Dead or Alive 5/6" model`, `title:(Dural/Jeffry/Christie/Bass)`, DOA/VF + (xnalara OR xps OR MMD OR blender), DOA/VF + animation, bass+xps, christie+DOA6, dural/jeffry + (mmd OR mugen OR sprite), DOA/VF + mugen.
Animation hits were only: the Jeffry MUGEN pack, gameplay/combo-challenge videos, anime/game dumps (excluded), and strategy guides. `hard-core-characters` (plain DOA2 disc character/stage folders) was skipped as game-file dump, not a community animation pack.

## What's missing
- **All four: extracted 3D animation clips — none in this lane.** VF5/DOA5/DOA6 motion data is not in Models Resource rips (model+textures only) nor in any archive.org community pack found.
- Dural: rigged XPS body secured (106 bones); clips still owed from another lane.
- Jeffry: only fan-made 2D MUGEN clips + a 32X low-poly model listing; no 3D rig/clips in this lane.
- Bass: weakest — only raw DOA2 `.bin` model parts; no rigged Bass model in this lane (DOA4 FBX/DAE on Models Resource is the rigged candidate, browser pull needed).
- Christie: plenty of rigged XPS bodies; clips still owed.
- Models Resource zips (14 assets above, ~85 MB total) still need a live-browser download — Cloudflare blocks curl.
